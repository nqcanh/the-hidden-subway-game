"use client";
import { useEffect, useRef, useState } from "react";
import {
  evaluateSpaPerformance,
  type PimpleKind,
  type PimpleSpot,
  type SpaScoreSummary,
} from "@/frontend/lib/minigameLogic";

interface AcneSpaGameProps {
  role: "customer" | "employee";
  packageName: string;
  onComplete: (summary: SpaScoreSummary) => void;
  onCancel: () => void;
}

const CANVAS_W = 460;
const CANVAS_H = 260;

function generateSpots(count: number): PimpleSpot[] {
  const kinds: PimpleKind[] = ["blackhead", "blackhead", "whitehead", "blackhead", "deep", "whitehead"];
  const spots: PimpleSpot[] = [];
  for (let i = 0; i < count; i++) {
    const col = i % 4;
    const row = Math.floor(i / 4);
    const kind = kinds[i % kinds.length];
    spots.push({
      id: i + 1,
      x: 82 + col * 96 + ((i * 19) % 26) - 13,
      y: 74 + row * 98 + ((i * 13) % 22) - 11,
      radius: kind === "deep" ? 13 : kind === "whitehead" ? 10 : 8,
      kind,
      progress: 0,
      extracted: false,
    });
  }
  return spots;
}

export function AcneSpaGame({ role, packageName, onComplete, onCancel }: AcneSpaGameProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const spotsRef = useRef<PimpleSpot[]>(generateSpots(8));
  const activeIdRef = useRef<number | null>(null);
  const pressureRef = useRef(0);
  const rednessRef = useRef(0);
  const popFxRef = useRef<Array<{ x: number; y: number; life: number }>>([]);

  const [extractedCount, setExtractedCount] = useState(0);
  const [redness, setRedness] = useState(0);
  const [pressureUi, setPressureUi] = useState(0);
  const [hint, setHint] = useState("Nhấn giữ trực tiếp lên nốt mụn đầu đen / mụn ẩn để đẩy nhân ra nhẹ nhàng!");
  const [doneSummary, setDoneSummary] = useState<SpaScoreSummary | null>(null);

  const totalCount = spotsRef.current.length;

  useEffect(() => {
    let rafId = 0;
    let lastTs = performance.now();

    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;

      const activeId = activeIdRef.current;
      if (activeId !== null) {
        const spot = spotsRef.current.find((s) => s.id === activeId);
        if (spot && !spot.extracted) {
          pressureRef.current = Math.min(100, pressureRef.current + dt * 78);
          const p = pressureRef.current;
          setPressureUi(Math.round(p));

          if (p >= 28 && p <= 90) {
            const speed = spot.kind === "deep" ? 56 : spot.kind === "whitehead" ? 72 : 88;
            spot.progress = Math.min(100, spot.progress + dt * speed);
            if (spot.progress >= 100) {
              spot.extracted = true;
              activeIdRef.current = null;
              pressureRef.current = 0;
              setPressureUi(0);
              popFxRef.current.push({ x: spot.x, y: spot.y, life: 1 });
              const count = spotsRef.current.filter((s) => s.extracted).length;
              setExtractedCount(count);
              setHint(
                spot.kind === "blackhead"
                  ? "✨ Pop! Lấy trọn nhân mụn đầu đen cực sạch!"
                  : spot.kind === "deep"
                    ? "🫧 Tuyệt vời! Nhân mụn ẩn đã ra sạch không sưng!"
                    : "✨ Mụn đầu trắng đã được làm sạch!",
              );
              if (count >= spotsRef.current.length) {
                setDoneSummary(evaluateSpaPerformance(count, spotsRef.current.length, rednessRef.current));
              }
            }
          } else if (p > 90) {
            rednessRef.current = Math.min(100, rednessRef.current + dt * 32);
            setRedness(Math.round(rednessRef.current));
            setHint("⚠️ Nhấn quá mạnh rồi! Thả nhẹ tay ra để tránh làm đỏ da.");
          }
        }
      } else if (pressureRef.current > 0) {
        pressureRef.current = Math.max(0, pressureRef.current - dt * 160);
        setPressureUi(Math.round(pressureRef.current));
      }

      // Draw canvas
      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext("2d");
        if (ctx) {
          // Warm skin tone background
          const grad = ctx.createRadialGradient(230, 130, 20, 230, 130, 260);
          grad.addColorStop(0, "#f9d6bd");
          grad.addColorStop(1, "#e7b292");
          ctx.fillStyle = grad;
          ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

          // Redness tint overlay if user pressed too hard
          if (rednessRef.current > 5) {
            ctx.fillStyle = `rgba(220, 50, 65, ${(rednessRef.current / 100) * 0.28})`;
            ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
          }

          // Subtle nose bridge / cheek contour
          ctx.strokeStyle = "rgba(180, 120, 90, 0.25)";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(230, 135, 105, Math.PI * 0.15, Math.PI * 0.85);
          ctx.stroke();

          // Draw spots
          for (const s of spotsRef.current) {
            if (s.extracted) {
              // Clean pore
              ctx.fillStyle = "rgba(255, 255, 255, 0.45)";
              ctx.beginPath();
              ctx.arc(s.x, s.y, 4, 0, Math.PI * 2);
              ctx.fill();
              continue;
            }

            // Inflamed ring
            ctx.fillStyle =
              s.kind === "deep"
                ? "rgba(225, 95, 95, 0.48)"
                : s.kind === "whitehead"
                  ? "rgba(235, 130, 120, 0.36)"
                  : "rgba(185, 130, 105, 0.25)";
            ctx.beginPath();
            ctx.arc(s.x, s.y, s.radius + 3, 0, Math.PI * 2);
            ctx.fill();

            // Core (rises up as progress increases)
            const lift = (s.progress / 100) * 6;
            ctx.fillStyle =
              s.kind === "blackhead"
                ? "#2d2424"
                : s.kind === "whitehead"
                  ? "#fff7e6"
                  : "#f5c28b";
            ctx.beginPath();
            ctx.arc(s.x, s.y - lift, Math.max(3.5, s.radius * 0.45), 0, Math.PI * 2);
            ctx.fill();

            // Progress ring when extracting
            if (s.progress > 0) {
              ctx.strokeStyle = "#22c55e";
              ctx.lineWidth = 3;
              ctx.beginPath();
              ctx.arc(
                s.x,
                s.y,
                s.radius + 6,
                -Math.PI / 2,
                -Math.PI / 2 + (s.progress / 100) * Math.PI * 2,
              );
              ctx.stroke();
            }
          }

          // Pop sparkle effects
          popFxRef.current = popFxRef.current
            .map((fx) => ({ ...fx, life: fx.life - dt * 2.2 }))
            .filter((fx) => fx.life > 0);
          for (const fx of popFxRef.current) {
            ctx.strokeStyle = `rgba(255, 255, 255, ${fx.life})`;
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(fx.x, fx.y, (1 - fx.life) * 24 + 4, 0, Math.PI * 2);
            ctx.stroke();
          }
        }
      }

      rafId = window.requestAnimationFrame(loop);
    };

    rafId = window.requestAnimationFrame(loop);
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (doneSummary) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * CANVAS_W;
    const y = ((e.clientY - rect.top) / rect.height) * CANVAS_H;

    const hit = spotsRef.current.find(
      (s) => !s.extracted && Math.hypot(s.x - x, s.y - y) <= s.radius + 12,
    );
    if (hit) {
      activeIdRef.current = hit.id;
      pressureRef.current = 20;
    } else {
      rednessRef.current = Math.min(100, rednessRef.current + 6);
      setRedness(Math.round(rednessRef.current));
      setHint("😅 Bấm lệch sang vùng da lành rồi! Hãy nhấn đúng vào chấm mụn.");
    }
  };

  const handlePointerUp = () => {
    activeIdRef.current = null;
  };

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
        <strong>
          🫧 {role === "employee" ? "Ca Kỹ Thuật Viên Spa" : packageName}
        </strong>
        <span style={{ fontSize: "0.82rem" }}>
          Đã lấy: <strong>{extractedCount}/{totalCount}</strong> • Đỏ da: <strong>{redness}%</strong>
        </span>
      </div>

      <canvas
        ref={canvasRef}
        width={CANVAS_W}
        height={CANVAS_H}
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
        onPointerLeave={handlePointerUp}
        style={{
          width: "100%",
          height: "auto",
          borderRadius: 12,
          border: "2px solid rgba(255,255,255,0.22)",
          cursor: "crosshair",
          touchAction: "none",
          display: "block",
        }}
      />

      <div style={{ marginTop: 8 }}>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.75rem", marginBottom: 3 }}>
          <span>Lực nhấn tay (vùng xanh 30%–90% là chuẩn)</span>
          <span>{pressureUi}%</span>
        </div>
        <div style={{ height: 8, borderRadius: 999, background: "rgba(255,255,255,0.12)", overflow: "hidden" }}>
          <div
            style={{
              width: `${pressureUi}%`,
              height: "100%",
              background: pressureUi > 90 ? "#ef4444" : pressureUi >= 28 ? "#22c55e" : "#fbbf24",
              transition: "width 40ms linear",
            }}
          />
        </div>
      </div>

      <p style={{ fontSize: "0.82rem", marginTop: 8, minHeight: 20 }}>{hint}</p>

      {doneSummary ? (
        <div
          style={{
            padding: "10px 12px",
            borderRadius: 10,
            background: "rgba(34, 197, 94, 0.16)",
            border: "1px solid rgba(34, 197, 94, 0.45)",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: 10,
          }}
        >
          <div style={{ fontSize: "0.84rem" }}>
            <strong>🎉 Hoàn tất liệu trình — Hạng: {doneSummary.grade}!</strong>
            <div>
              Sạch da {doneSummary.cleanPct}% • Đỏ da {doneSummary.rednessPct}%
              {role === "employee" ? ` • Thưởng tay nghề x${doneSummary.performanceMultiplier}` : ""}
            </div>
          </div>
          <button type="button" className="btn btn-primary" onClick={() => onComplete(doneSummary)}>
            Hoàn tất
          </button>
        </div>
      ) : (
        <div style={{ display: "flex", justifyContent: "space-between", gap: 8, marginTop: 8 }}>
          <button type="button" className="btn btn-secondary" onClick={onCancel}>
            Quay lại
          </button>
          <button
            type="button"
            className="btn btn-primary"
            disabled={extractedCount === 0}
            onClick={() =>
              onComplete(evaluateSpaPerformance(extractedCount, totalCount, rednessRef.current))
            }
          >
            Kết thúc sớm ({extractedCount}/{totalCount})
          </button>
        </div>
      )}
    </div>
  );
}
