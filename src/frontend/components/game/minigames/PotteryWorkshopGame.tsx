"use client";
import { useEffect, useRef, useState } from "react";
import {
  evaluatePotteryShapeMatch,
  POTTERY_TARGET_PROFILES,
  type PotteryShapeId,
} from "@/frontend/lib/minigameLogic";

interface PotteryWorkshopGameProps {
  role: "customer" | "employee";
  shapeId: PotteryShapeId;
  itemName: string;
  onComplete: (result: {
    craftedName: string;
    matchPct: number;
    performanceMultiplier: number;
  }) => void;
  onCancel: () => void;
}

const GLAZE_OPTIONS = [
  { id: "bat-trang", label: "Men rạn cổ", color: "#e8dfd1" },
  { id: "jade", label: "Men ngọc bích", color: "#68b0ab" },
  { id: "cobalt", label: "Men xanh lam", color: "#3a5a8c" },
  { id: "noel-red", label: "Men đỏ Noel", color: "#c0392b" },
  { id: "tet-gold", label: "Men vàng Mai Tết", color: "#e6b83e" },
  { id: "blush", label: "Men hồng Đào", color: "#e899a8" },
];

const MOTIF_OPTIONS = [
  { id: "plain", label: "Trơn mộc", symbol: "" },
  { id: "noel", label: "❄️ Bông tuyết Noel", symbol: "❄️" },
  { id: "tet", label: "🌸 Hoa Mai/Đào Tết", symbol: "🌸" },
  { id: "wave", label: "🌊 Sóng gốm", symbol: "〰️" },
];

export function PotteryWorkshopGame({
  role,
  shapeId,
  itemName,
  onComplete,
  onCancel,
}: PotteryWorkshopGameProps) {
  const [step, setStep] = useState<1 | 2 | 3 | 4 | 5>(1);
  // Step 1: Kneading clay
  const [kneadPct, setKneadPct] = useState(0);
  // Step 2: Wheel throwing (5 height rings)
  const [radii, setRadii] = useState<number[]>([0.65, 0.65, 0.65, 0.65, 0.65]);
  // Step 3: Glazing
  const [glaze, setGlaze] = useState(GLAZE_OPTIONS[1]);
  const [motif, setMotif] = useState(MOTIF_OPTIONS[2]);
  // Step 4: Kiln firing
  const [kilnTemp, setKilnTemp] = useState(780);
  const [holdingFire, setHoldingFire] = useState(false);
  const [kilnProgress, setKilnProgress] = useState(0);
  const wheelCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const targetProfile = POTTERY_TARGET_PROFILES[shapeId];
  const matchPct = evaluatePotteryShapeMatch(radii, targetProfile);

  // Draw spinning pottery wheel preview for Steps 2, 3, 5
  useEffect(() => {
    if (step !== 2 && step !== 3 && step !== 5) return;
    const canvas = wheelCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const W = canvas.width;
    const H = canvas.height;
    ctx.clearRect(0, 0, W, H);

    // Background studio
    ctx.fillStyle = "#261d1a";
    ctx.fillRect(0, 0, W, H);

    // Wheel base
    ctx.fillStyle = "#6c757d";
    ctx.beginPath();
    ctx.ellipse(W / 2, H - 24, 105, 14, 0, 0, Math.PI * 2);
    ctx.fill();

    const cx = W / 2;
    const baseY = H - 28;
    const bandH = 30;
    const maxHalfW = 82;

    // Draw target dashed outline in Step 2
    if (step === 2) {
      ctx.save();
      ctx.strokeStyle = "#fde047";
      ctx.setLineDash([5, 4]);
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let i = 0; i < targetProfile.length; i++) {
        const y = baseY - i * bandH;
        const hw = targetProfile[i] * maxHalfW;
        if (i === 0) ctx.moveTo(cx - hw, y);
        else ctx.lineTo(cx - hw, y);
      }
      for (let i = targetProfile.length - 1; i >= 0; i--) {
        const y = baseY - i * bandH;
        const hw = targetProfile[i] * maxHalfW;
        ctx.lineTo(cx + hw, y);
      }
      ctx.closePath();
      ctx.stroke();
      ctx.restore();
    }

    // Draw actual clay/glazed silhouette
    ctx.fillStyle = step === 2 ? "#b67c5a" : glaze.color;
    ctx.strokeStyle = "rgba(0,0,0,0.28)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 0; i < radii.length; i++) {
      const y = baseY - i * bandH;
      const hw = radii[i] * maxHalfW;
      if (i === 0) ctx.moveTo(cx - hw, y);
      else ctx.lineTo(cx - hw, y);
    }
    for (let i = radii.length - 1; i >= 0; i--) {
      const y = baseY - i * bandH;
      const hw = radii[i] * maxHalfW;
      ctx.lineTo(cx + hw, y);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Subtle specular sheen + motif on glazed pottery
    if (step >= 3 && motif.symbol) {
      ctx.font = "22px serif";
      ctx.textAlign = "center";
      ctx.fillText(motif.symbol, cx, baseY - bandH * 1.8);
    }
  }, [glaze.color, motif.symbol, radii, step, targetProfile]);

  // Step 4 kiln simulation
  useEffect(() => {
    if (step !== 4) return;
    const id = window.setInterval(() => {
      setKilnTemp((prev) => {
        const next = Math.max(600, Math.min(1300, prev + (holdingFire ? 26 : -18)));
        if (next >= 950 && next <= 1150) {
          setKilnProgress((p) => {
            const np = Math.min(100, p + 4.5);
            if (np >= 100) setStep(5);
            return np;
          });
        }
        return next;
      });
    }, 100);
    return () => window.clearInterval(id);
  }, [holdingFire, step]);

  const grade = matchPct >= 82 ? "Nghệ nhân" : matchPct >= 62 ? "Khéo tay" : "Mộc mạc";
  const performanceMultiplier = matchPct >= 82 ? 1.35 : matchPct >= 62 ? 1.15 : 1.0;

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
        <strong>🏺 Workshop Gốm: {itemName}</strong>
        <span style={{ fontSize: "0.78rem", opacity: 0.85 }}>Bước {Math.min(step, 4)}/4</span>
      </div>

      {step === 1 && (
        <div style={{ textAlign: "center", padding: "12px 0" }}>
          <p style={{ fontSize: "0.84rem", marginTop: 0 }}>
            <strong>Bước 1 — Nhào đất sét:</strong> Nhấn liên tục vào khối đất sét để khử bọt khí và làm đất dẻo mịn!
          </p>
          <button
            type="button"
            onClick={() => {
              const next = Math.min(100, kneadPct + 20);
              setKneadPct(next);
              if (next >= 100) setStep(2);
            }}
            style={{
              width: 136,
              height: 110,
              borderRadius: "48% 52% 45% 55%",
              background: "radial-gradient(circle at 35% 30%, #c88d68, #8a5639)",
              border: "2px solid rgba(255,255,255,0.25)",
              color: "#fff",
              fontWeight: 700,
              cursor: "pointer",
              transform: `scale(${1 + (kneadPct % 40) * 0.002})`,
            }}
          >
            👐 Nhào đất ({kneadPct}%)
          </button>
        </div>
      )}

      {step === 2 && (
        <div>
          <p style={{ fontSize: "0.82rem", marginTop: 0 }}>
            <strong>Bước 2 — Chuốt bàn xoay:</strong> Kéo các thanh độ rộng sao cho thân gốm khớp với <strong>viền nét đứt màu vàng</strong> (Độ khớp: <strong>{matchPct}%</strong>).
          </p>
          <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
            <canvas
              ref={wheelCanvasRef}
              width={230}
              height={190}
              style={{ borderRadius: 10, border: "1px solid rgba(255,255,255,0.18)" }}
            />
            <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 6 }}>
              {[4, 3, 2, 1, 0].map((idx) => (
                <label key={idx} style={{ fontSize: "0.76rem", display: "flex", alignItems: "center", gap: 6 }}>
                  <span style={{ width: 46 }}>Tầng {idx + 1}</span>
                  <input
                    type="range"
                    min={0.25}
                    max={0.95}
                    step={0.02}
                    value={radii[idx]}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      setRadii((prev) => prev.map((r, i) => (i === idx ? val : r)));
                    }}
                    style={{ flex: 1 }}
                  />
                </label>
              ))}
              <button type="button" className="btn btn-primary" onClick={() => setStep(3)}>
                Sang bước Tráng men →
              </button>
            </div>
          </div>
        </div>
      )}

      {step === 3 && (
        <div>
          <p style={{ fontSize: "0.82rem", marginTop: 0 }}>
            <strong>Bước 3 — Tráng men & Vẽ họa tiết:</strong> Chọn màu men gốm và họa tiết mùa lễ hội.
          </p>
          <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
            <canvas
              ref={wheelCanvasRef}
              width={230}
              height={190}
              style={{ borderRadius: 10, border: "1px solid rgba(255,255,255,0.18)" }}
            />
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: "0.76rem", marginBottom: 4 }}>Màu men:</div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 5, marginBottom: 10 }}>
                {GLAZE_OPTIONS.map((g) => (
                  <button
                    key={g.id}
                    type="button"
                    className="mini-pill"
                    aria-pressed={glaze.id === g.id}
                    onClick={() => setGlaze(g)}
                  >
                    <span
                      style={{
                        display: "inline-block",
                        width: 10,
                        height: 10,
                        borderRadius: "50%",
                        background: g.color,
                        marginRight: 5,
                      }}
                    />
                    {g.label}
                  </button>
                ))}
              </div>
              <div style={{ fontSize: "0.76rem", marginBottom: 4 }}>Họa tiết:</div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 5, marginBottom: 10 }}>
                {MOTIF_OPTIONS.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    className="mini-pill"
                    aria-pressed={motif.id === m.id}
                    onClick={() => setMotif(m)}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
              <button type="button" className="btn btn-primary" onClick={() => setStep(4)}>
                Đưa vào Lò Nung 🔥
              </button>
            </div>
          </div>
        </div>
      )}

      {step === 4 && (
        <div>
          <p style={{ fontSize: "0.82rem", marginTop: 0 }}>
            <strong>Bước 4 — Nung lò gốm:</strong> Nhấn giữ nút <strong>🔥 Đẩy lửa</strong> để giữ nhiệt độ trong vùng vàng chuẩn (<strong>950°C – 1150°C</strong>)!
          </p>
          <div style={{ fontSize: "0.9rem", marginBottom: 6 }}>
            Nhiệt độ lò: <strong style={{ color: kilnTemp >= 950 && kilnTemp <= 1150 ? "#4ade80" : "#fbbf24" }}>{kilnTemp}°C</strong> • Tiến độ chín gốm: <strong>{Math.round(kilnProgress)}%</strong>
          </div>
          <div style={{ height: 10, borderRadius: 999, background: "rgba(255,255,255,0.12)", overflow: "hidden", marginBottom: 10 }}>
            <div style={{ width: `${kilnProgress}%`, height: "100%", background: "#f97316" }} />
          </div>
          <button
            type="button"
            className="btn btn-primary"
            style={{ width: "100%" }}
            onPointerDown={() => setHoldingFire(true)}
            onPointerUp={() => setHoldingFire(false)}
            onPointerLeave={() => setHoldingFire(false)}
          >
            🔥 Nhấn giữ để Đẩy lửa lò nung
          </button>
        </div>
      )}

      {step === 5 && (
        <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
          <canvas
            ref={wheelCanvasRef}
            width={230}
            height={190}
            style={{ borderRadius: 10, border: "2px solid rgba(250, 204, 21, 0.55)" }}
          />
          <div style={{ flex: 1 }}>
            <strong style={{ fontSize: "1rem" }}>🎉 Ra lò thành công — Hạng: {grade}!</strong>
            <p style={{ fontSize: "0.82rem", margin: "6px 0 10px" }}>
              Tác phẩm: <strong>{itemName} ({glaze.label})</strong>
              <br />
              Độ chuẩn dáng: {matchPct}%
              {role === "employee" ? ` • Thưởng tay nghề x${performanceMultiplier}` : " • Sẽ lưu vào Túi đồ của bạn!"}
            </p>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() =>
                onComplete({
                  craftedName: `${itemName} (${glaze.label})`,
                  matchPct,
                  performanceMultiplier,
                })
              }
            >
              {role === "employee" ? "Nhận lương Phụ tá Gốm" : "Cất tác phẩm vào Túi đồ"}
            </button>
          </div>
        </div>
      )}

      {step < 5 && (
        <div style={{ marginTop: 10 }}>
          <button type="button" className="btn btn-secondary" onClick={onCancel}>
            Hủy workshop
          </button>
        </div>
      )}
    </div>
  );
}
