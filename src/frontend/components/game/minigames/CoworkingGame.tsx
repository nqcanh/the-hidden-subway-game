"use client";
import { useState } from "react";

interface CoworkingGameProps {
  skillLevel: number;
  onComplete: (performanceMultiplier: number) => void;
  onCancel: () => void;
}

const WORK_TASKS = [
  {
    badge: "🐛 Fix Bug Production",
    prompt: "Khách báo trang thanh toán bị lỗi vì `price` là chuỗi \"45\" thay vì số. Chọn bản vá đúng:",
    options: [
      { label: "const total = Number(price) * quantity;", ok: true },
      { label: "const total = price + quantity;", ok: false },
      { label: "delete price;", ok: false },
    ],
  },
  {
    badge: "📋 Sắp xếp Deadline Kanban",
    prompt: "Còn 1 tiếng tới sự kiện Giáng Sinh, việc nào phải ưu tiên làm TRƯỚC?",
    options: [
      { label: "Sửa lỗi sập trang đặt vé Triển lãm (P0)", ok: true },
      { label: "Đổi font chữ trang giới thiệu (P3)", ok: false },
      { label: "Dọn dẹp ghi chú năm ngoái (P4)", ok: false },
    ],
  },
  {
    badge: "💬 Phản hồi Khách hàng VIP",
    prompt: "Khách hỏi giờ nhận ưu đãi Happy Hour tại Quán Chay An Nhiên là mấy giờ?",
    options: [
      { label: "14:00 – 17:00 mỗi ngày ạ!", ok: true },
      { label: "02:00 – 03:00 sáng ạ!", ok: false },
      { label: "Không có giờ ưu đãi ạ.", ok: false },
    ],
  },
];

export function CoworkingGame({ skillLevel, onComplete, onCancel }: CoworkingGameProps) {
  const [idx, setIdx] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [done, setDone] = useState(false);

  const cur = WORK_TASKS[idx];
  const perf = correct === 3 ? 1.35 : correct === 2 ? 1.15 : 0.9;
  const skillMult = 1 + skillLevel * 0.1;

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
        <strong>💻 Bàn Làm Việc Co-working</strong>
        <span style={{ fontSize: "0.78rem", color: "#93c5fd" }}>
          🎓 Kỹ năng Lv.{skillLevel} (Lương x{skillMult.toFixed(1)})
        </span>
      </div>

      {!done && cur ? (
        <div>
          <div style={{ fontSize: "0.78rem", opacity: 0.8, marginBottom: 4 }}>
            Task {idx + 1}/{WORK_TASKS.length} • <strong>{cur.badge}</strong>
          </div>
          <p style={{ margin: "0 0 10px", fontWeight: 600 }}>{cur.prompt}</p>
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            {cur.options.map((opt) => (
              <button
                key={opt.label}
                type="button"
                className="btn btn-secondary"
                style={{ textAlign: "left" }}
                onClick={() => {
                  if (opt.ok) setCorrect((c) => c + 1);
                  if (idx + 1 >= WORK_TASKS.length) setDone(true);
                  else setIdx((i) => i + 1);
                }}
              >
                {opt.label}
              </button>
            ))}
          </div>
          <button type="button" className="btn btn-secondary" style={{ marginTop: 10 }} onClick={onCancel}>
            Rời bàn làm việc
          </button>
        </div>
      ) : (
        <div
          style={{
            padding: "12px 14px",
            borderRadius: 10,
            background: "rgba(34, 197, 94, 0.16)",
            border: "1px solid rgba(34, 197, 94, 0.45)",
          }}
        >
          <strong>🎉 Hoàn thành ca làm Co-working!</strong>
          <p style={{ fontSize: "0.84rem", margin: "6px 0 10px" }}>
            Xử lý chuẩn <strong>{correct}/{WORK_TASKS.length}</strong> task • Hiệu suất <strong>x{perf}</strong> • Cộng thưởng Kỹ năng ĐH FPT <strong>x{skillMult.toFixed(1)}</strong>!
          </p>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => onComplete(perf * skillMult)}
          >
            Nhận lương Văn phòng
          </button>
        </div>
      )}
    </div>
  );
}
