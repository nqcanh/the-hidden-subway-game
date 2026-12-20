"use client";
import { useState } from "react";

interface ArtGalleryModalProps {
  role: "customer" | "employee";
  ticketId?: string;
  onCompleteCustomer: () => void;
  onCompleteEmployee: (performanceMultiplier: number) => void;
  onCancel: () => void;
}

interface Artwork {
  id: string;
  room: "tet" | "noel" | "subway";
  title: string;
  artist: string;
  desc: string;
  bg: string;
  accent: string;
  emoji: string;
}

const ARTWORKS: Artwork[] = [
  {
    id: "art-1",
    room: "tet",
    title: "Chợ Hoa Mai Đêm Giao Thừa",
    artist: "Họa sĩ Lâm",
    desc: "Sắc vàng hoa mai và đèn lồng đỏ hòa quyện trên con phố cổ trước thời khắc năm mới.",
    bg: "linear-gradient(135deg, #7f1d1d, #d97706)",
    accent: "#fde047",
    emoji: "🏮🌸",
  },
  {
    id: "art-2",
    room: "tet",
    title: "Đông Hồ — Đàn Gà Đại Cát",
    artist: "Nghệ nhân Dân Gian",
    desc: "Phiên bản đương đại từ tranh khắc gỗ Đông Hồ, cầu chúc sung túc và bình an.",
    bg: "linear-gradient(135deg, #9a3412, #f59e0b)",
    accent: "#fef3c7",
    emoji: "🐓🧧",
  },
  {
    id: "art-3",
    room: "noel",
    title: "Cây Thông Dưới Tuyết Trắng",
    artist: "Mina Trần",
    desc: "Quảng trường thành phố ngập ánh đèn ấm áp giữa đêm tuyết rơi dịu nhẹ tháng 12.",
    bg: "linear-gradient(135deg, #0f172a, #1d4ed8)",
    accent: "#93c5fd",
    emoji: "🎄❄️",
  },
  {
    id: "art-4",
    room: "noel",
    title: "Phố Cà Phê Mùa Đông",
    artist: "Họa sĩ Lâm",
    desc: "Tách matcha kem muối bốc khói bên khung cửa kính mờ sương lạnh Giáng Sinh.",
    bg: "linear-gradient(135deg, #1e293b, #0f766e)",
    accent: "#5eead4",
    emoji: "☕✨",
  },
  {
    id: "art-5",
    room: "subway",
    title: "Chuyến Tàu Xuyên Ký Ức",
    artist: "Ẩn Danh",
    desc: "Đường ray ngầm nối mái ngói Chùa Linh ngàn năm với ánh đèn neon Phố Trung Tâm.",
    bg: "linear-gradient(135deg, #312e81, #7e22ce)",
    accent: "#e9d5ff",
    emoji: "🚇🌌",
  },
];

const GUIDE_QUIZ = [
  {
    q: "Khách hỏi: Bức tranh 'Chợ Hoa Mai Đêm Giao Thừa' thuộc phòng chủ đề nào?",
    options: ["Tết Việt & Đông Hồ", "Đêm Giáng Sinh", "Phố Công Nghệ"],
    correct: 0,
  },
  {
    q: "Khách hỏi: Tranh Đông Hồ truyền thống nổi tiếng với kỹ thuật nào?",
    options: ["In khắc gỗ trên giấy dó", "Sơn dầu trên kính", "Phun sơn tường"],
    correct: 0,
  },
  {
    q: "Khách hỏi: Tuyến tàu ngầm trong bức 'Chuyến Tàu Xuyên Ký Ức' nối 2 nơi nào?",
    options: ["Chùa Linh & Phố Trung Tâm", "Sân bay & Cảng biển", "Rừng rậm & Sa mạc"],
    correct: 0,
  },
];

export function ArtGalleryModal({
  role,
  ticketId,
  onCompleteCustomer,
  onCompleteEmployee,
  onCancel,
}: ArtGalleryModalProps) {
  const visibleArtworks =
    ticketId === "ticket-gallery-tet"
      ? ARTWORKS.filter((a) => a.room === "tet")
      : ticketId === "ticket-gallery-noel"
        ? ARTWORKS.filter((a) => a.room === "noel")
        : ARTWORKS;

  const [artIdx, setArtIdx] = useState(0);
  const [likedIds, setLikedIds] = useState<string[]>([]);
  const [quizIdx, setQuizIdx] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [quizDone, setQuizDone] = useState(false);

  if (role === "employee") {
    const cur = GUIDE_QUIZ[quizIdx];
    const mult = correctCount === 3 ? 1.35 : correctCount === 2 ? 1.15 : 0.95;

    return (
      <div>
        <strong>🖼️ Ca Hướng Dẫn Viên Triển Lãm</strong>
        {!quizDone && cur ? (
          <div style={{ marginTop: 10 }}>
            <div style={{ fontSize: "0.78rem", opacity: 0.78, marginBottom: 4 }}>
              Câu hỏi {quizIdx + 1}/{GUIDE_QUIZ.length}
            </div>
            <p style={{ fontWeight: 600, margin: "0 0 10px" }}>{cur.q}</p>
            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              {cur.options.map((opt, idx) => (
                <button
                  key={opt}
                  type="button"
                  className="btn btn-secondary"
                  style={{ textAlign: "left" }}
                  onClick={() => {
                    if (idx === cur.correct) setCorrectCount((c) => c + 1);
                    if (quizIdx + 1 >= GUIDE_QUIZ.length) setQuizDone(true);
                    else setQuizIdx((i) => i + 1);
                  }}
                >
                  {opt}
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
              🎉 Hoàn thành tour thuyết minh! Trả lời đúng <strong>{correctCount}/{GUIDE_QUIZ.length}</strong> câu (Hệ số thưởng <strong>x{mult}</strong>).
            </p>
            <button type="button" className="btn btn-primary" onClick={() => onCompleteEmployee(mult)}>
              Nhận lương Hướng dẫn viên
            </button>
          </div>
        )}
      </div>
    );
  }

  const art = visibleArtworks[artIdx] ?? visibleArtworks[0];
  const isLiked = likedIds.includes(art.id);

  return (
    <div>
      <div
        style={{
          borderRadius: 14,
          padding: "24px 18px",
          background: art.bg,
          border: `2px solid ${art.accent}`,
          textAlign: "center",
          marginBottom: 10,
        }}
      >
        <div style={{ fontSize: "2.8rem", marginBottom: 6 }}>{art.emoji}</div>
        <h3 style={{ margin: 0, color: art.accent }}>{art.title}</h3>
        <div style={{ fontSize: "0.78rem", opacity: 0.85, marginTop: 2 }}>Tác giả: {art.artist}</div>
        <p style={{ fontSize: "0.86rem", marginTop: 10, marginBottom: 0 }}>{art.desc}</p>
      </div>

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
        <button
          type="button"
          className="btn btn-secondary"
          onClick={() => setArtIdx((i) => (i - 1 + visibleArtworks.length) % visibleArtworks.length)}
        >
          ← Tranh trước
        </button>
        <button
          type="button"
          className={isLiked ? "btn btn-primary" : "btn btn-secondary"}
          onClick={() =>
            setLikedIds((prev) =>
              prev.includes(art.id) ? prev.filter((x) => x !== art.id) : [...prev, art.id],
            )
          }
        >
          {isLiked ? "❤️ Đã yêu thích" : "🤍 Thả tim"} ({artIdx + 1}/{visibleArtworks.length})
        </button>
        <button
          type="button"
          className="btn btn-secondary"
          onClick={() => setArtIdx((i) => (i + 1) % visibleArtworks.length)}
        >
          Tranh sau →
        </button>
      </div>

      <div style={{ display: "flex", justifyContent: "space-between", marginTop: 12 }}>
        <button type="button" className="btn btn-secondary" onClick={onCancel}>
          Quay lại
        </button>
        <button type="button" className="btn btn-primary" onClick={onCompleteCustomer}>
          🎟️ Kết thúc & Lưu Vé Sưu Tầm
        </button>
      </div>
    </div>
  );
}
