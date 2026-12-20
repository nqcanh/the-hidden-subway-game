"use client";
import { useEffect, useRef, useState } from "react";

interface PhotoboothModalProps {
  playerName: string;
  shirtHex: number;
  hairHex: number;
  isFourCut: boolean;
  onFinish: () => void;
  onCancel: () => void;
}

const FRAMES = [
  { id: "noel", label: "🎄 Giáng Sinh Noel", bg: "#7f1d1d", border: "#facc15", footer: "MERRY CHRISTMAS • HIDDEN SUBWAY", stickers: ["🎄", "❄️", "⛄", "🎁"] },
  { id: "tet", label: "🧧 Tết Nguyên Đán", bg: "#991b1b", border: "#fde047", footer: "CHÚC MỪNG NĂM MỚI • XUÂN AN KHANG", stickers: ["🧧", "🌸", "🏮", "✨"] },
  { id: "y2k", label: "✨ Y2K Neon", bg: "#312e81", border: "#f472b6", footer: "DOWNTOWN PHOTOISM 4-CUT", stickers: ["⚡", "💖", "🪩", "⭐"] },
  { id: "minimal", label: "🤍 Minimal Hàn Quốc", bg: "#f8fafc", border: "#334155", footer: "THE HIDDEN SUBWAY STUDIO", stickers: ["☁️", "☕", "🌿", "📷"] },
];

const POSES = [
  { id: "wave", label: "👋 Vẫy tay", emote: "👋", tilt: -0.08 },
  { id: "cheer", label: "🎉 Hoan hô", emote: "🙌", tilt: 0.08 },
  { id: "peace", label: "✌️ Chữ V", emote: "✌️", tilt: -0.04 },
  { id: "heart", label: "🫶 Bắn tim", emote: "🫶", tilt: 0.05 },
];

function hexToCss(hex: number): string {
  return `#${hex.toString(16).padStart(6, "0")}`;
}

export function PhotoboothModal({
  playerName,
  shirtHex,
  hairHex,
  isFourCut,
  onFinish,
  onCancel,
}: PhotoboothModalProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [frame, setFrame] = useState(FRAMES[0]);
  const [poseIdx, setPoseIdx] = useState(0);
  const [captured, setCaptured] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const W = canvas.width;
    const H = canvas.height;
    ctx.fillStyle = frame.bg;
    ctx.fillRect(0, 0, W, H);

    ctx.strokeStyle = frame.border;
    ctx.lineWidth = 6;
    ctx.strokeRect(4, 4, W - 8, H - 8);

    const panels = isFourCut ? 4 : 1;
    const cols = isFourCut ? 2 : 1;
    const rows = isFourCut ? 2 : 1;
    const pad = 16;
    const footerH = 44;
    const cellW = (W - pad * (cols + 1)) / cols;
    const cellH = (H - footerH - pad * (rows + 1)) / rows;

    const shirtCss = hexToCss(shirtHex);
    const hairCss = hexToCss(hairHex);

    for (let i = 0; i < panels; i++) {
      const col = i % cols;
      const row = Math.floor(i / cols);
      const x = pad + col * (cellW + pad);
      const y = pad + row * (cellH + pad);
      const pose = POSES[(poseIdx + i) % POSES.length];

      // Photo panel background
      const grad = ctx.createLinearGradient(x, y, x + cellW, y + cellH);
      grad.addColorStop(0, "#1e293b");
      grad.addColorStop(1, "#334155");
      ctx.fillStyle = grad;
      ctx.fillRect(x, y, cellW, cellH);

      // Cute Chibi portrait inside panel
      const cx = x + cellW / 2;
      const cy = y + cellH * 0.54;
      const scale = isFourCut ? 0.72 : 1.18;

      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(pose.tilt);

      // Body / Shirt
      ctx.fillStyle = shirtCss;
      ctx.beginPath();
      ctx.roundRect(-24 * scale, 16 * scale, 48 * scale, 42 * scale, 14 * scale);
      ctx.fill();

      // Head
      ctx.fillStyle = "#f9d6bd";
      ctx.beginPath();
      ctx.arc(0, -10 * scale, 28 * scale, 0, Math.PI * 2);
      ctx.fill();

      // Hair cap
      ctx.fillStyle = hairCss;
      ctx.beginPath();
      ctx.arc(0, -16 * scale, 29 * scale, Math.PI, 0);
      ctx.fill();

      // Rosy cheeks + eyes + smile
      ctx.fillStyle = "#1e293b";
      ctx.beginPath();
      ctx.arc(-9 * scale, -10 * scale, 3.2 * scale, 0, Math.PI * 2);
      ctx.arc(9 * scale, -10 * scale, 3.2 * scale, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "rgba(244, 114, 182, 0.55)";
      ctx.beginPath();
      ctx.arc(-15 * scale, -3 * scale, 5 * scale, 0, Math.PI * 2);
      ctx.arc(15 * scale, -3 * scale, 5 * scale, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = "#7c2d12";
      ctx.lineWidth = 2 * scale;
      ctx.beginPath();
      ctx.arc(0, -4 * scale, 7 * scale, 0.2, Math.PI - 0.2);
      ctx.stroke();

      // Pose emote & festive sticker
      ctx.font = `${Math.round(22 * scale)}px serif`;
      ctx.textAlign = "center";
      ctx.fillText(pose.emote, 34 * scale, 12 * scale);
      ctx.fillText(frame.stickers[i % frame.stickers.length], -36 * scale, -24 * scale);
      ctx.restore();
    }

    // Footer text
    ctx.fillStyle = frame.id === "minimal" ? "#0f172a" : "#fef08a";
    ctx.font = "bold 12px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(`${frame.footer} — ${playerName}`, W / 2, H - 16);
  }, [frame, hairHex, isFourCut, playerName, poseIdx, shirtHex]);

  const handleDownload = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const link = document.createElement("a");
    link.download = `photobooth-${frame.id}-${Date.now()}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
    setCaptured(true);
  };

  return (
    <div>
      <div style={{ display: "flex", gap: 14, alignItems: "flex-start", flexWrap: "wrap" }}>
        <canvas
          ref={canvasRef}
          width={280}
          height={310}
          style={{
            borderRadius: 12,
            border: "2px solid rgba(255,255,255,0.22)",
            background: "#111",
          }}
        />
        <div style={{ flex: 1, minWidth: 200 }}>
          <div style={{ fontSize: "0.78rem", marginBottom: 4 }}>Chọn khung ảnh:</div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 10 }}>
            {FRAMES.map((f) => (
              <button
                key={f.id}
                type="button"
                className="mini-pill"
                aria-pressed={frame.id === f.id}
                onClick={() => setFrame(f)}
              >
                {f.label}
              </button>
            ))}
          </div>

          <div style={{ fontSize: "0.78rem", marginBottom: 4 }}>Chọn tư thế Chibi:</div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 12 }}>
            {POSES.map((p, idx) => (
              <button
                key={p.id}
                type="button"
                className="mini-pill"
                aria-pressed={poseIdx === idx}
                onClick={() => setPoseIdx(idx)}
              >
                {p.label}
              </button>
            ))}
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            <button type="button" className="btn btn-primary" onClick={handleDownload}>
              📸 Chụp & Tải ảnh `.png` về máy
            </button>
            <button type="button" className="btn btn-secondary" onClick={onFinish}>
              {captured ? "✅ Hoàn tất & Lưu Album" : "Xác nhận thanh toán gói chụp"}
            </button>
            <button type="button" className="btn btn-secondary" onClick={onCancel}>
              Quay lại
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
