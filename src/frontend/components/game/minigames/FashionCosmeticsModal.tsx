"use client";
import { useState } from "react";

interface FashionStylistGameProps {
  onComplete: (performanceMultiplier: number) => void;
  onCancel: () => void;
}

const CLIENT_REQUESTS = [
  {
    client: "Thảo Vy",
    brief: "Mình muốn bộ đồ đi chụp ảnh dưới Cây Thông Noel thật nổi bật!",
    options: [
      { label: "🎄 Áo Len Đỏ Giáng Sinh + Má Hồng", match: true },
      { label: "🧧 Áo Dài Gấm Đón Tết", match: false },
      { label: "☕ Tạp Dề Barista", match: false },
    ],
  },
  {
    client: "Ngọc Hân",
    brief: "Sắp Tết rồi, tư vấn cho mình bộ đi Chợ Hoa Tết thật duyên dáng nhé!",
    options: [
      { label: "🎒 Ba lô Du hành + Mũ Tàu Ngầm", match: false },
      { label: "🧧 Áo Dài Gấm Đón Tết + Son Kem", match: true },
      { label: "🎄 Áo Len Đỏ Giáng Sinh", match: false },
    ],
  },
  {
    client: "Minh Khôi",
    brief: "Mình cần phụ kiện năng động để đi khám phá Ga Tàu Ngầm Ẩn!",
    options: [
      { label: "🎒 Ba lô Du hành + Mũ Tàu Ngầm", match: true },
      { label: "🧧 Áo Dài Gấm Đón Tết", match: false },
      { label: "💄 Set Mỹ Phẩm Má Hồng", match: false },
    ],
  },
];

export function FashionStylistGame({ onComplete, onCancel }: FashionStylistGameProps) {
  const [idx, setIdx] = useState(0);
  const [hits, setHits] = useState(0);
  const [done, setDone] = useState(false);

  const cur = CLIENT_REQUESTS[idx];
  const mult = hits === 3 ? 1.35 : hits === 2 ? 1.15 : 0.95;

  return (
    <div>
      <strong>👗 Ca Stylist Tư Vấn Phối Đồ & Mỹ Phẩm</strong>
      {!done && cur ? (
        <div style={{ marginTop: 10 }}>
          <div style={{ fontSize: "0.78rem", opacity: 0.78, marginBottom: 4 }}>
            Khách {idx + 1}/{CLIENT_REQUESTS.length}: <strong>{cur.client}</strong>
          </div>
          <p style={{ margin: "0 0 10px", fontStyle: "italic" }}>&ldquo;{cur.brief}&rdquo;</p>
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            {cur.options.map((opt) => (
              <button
                key={opt.label}
                type="button"
                className="btn btn-secondary"
                style={{ textAlign: "left" }}
                onClick={() => {
                  if (opt.match) setHits((h) => h + 1);
                  if (idx + 1 >= CLIENT_REQUESTS.length) setDone(true);
                  else setIdx((i) => i + 1);
                }}
              >
                {opt.label}
              </button>
            ))}
          </div>
          <button type="button" className="btn btn-secondary" style={{ marginTop: 10 }} onClick={onCancel}>
            Nghỉ ca
          </button>
        </div>
      ) : (
        <div style={{ marginTop: 10 }}>
          <p>
            ✨ Hoàn tất ca Stylist! Phối chuẩn gu <strong>{hits}/{CLIENT_REQUESTS.length}</strong> khách (Thưởng tay nghề <strong>x{mult}</strong>).
          </p>
          <button type="button" className="btn btn-primary" onClick={() => onComplete(mult)}>
            Nhận lương Stylist
          </button>
        </div>
      )}
    </div>
  );
}
