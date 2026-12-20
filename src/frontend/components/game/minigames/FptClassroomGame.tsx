"use client";
import { useState } from "react";

export type FptSubjectId = "coding" | "english" | "business";

interface FptClassroomGameProps {
  open: boolean;
  initialSubject: FptSubjectId;
  skillLevel: number;
  onCompleteClass: (result: { subject: FptSubjectId; score: number; total: number; bonusCoins: number; levelUp: boolean }) => void;
  onClose: () => void;
}

const SUBJECTS: Record<
  FptSubjectId,
  {
    title: string;
    teacher: string;
    questions: Array<{ q: string; options: string[]; correct: number }>;
  }
> = {
  coding: {
    title: "💻 Lớp 101 — Lập Trình & Tư Duy Logic",
    teacher: "Thầy Hùng (CNTT)",
    questions: [
      {
        q: "Trong TypeScript, kiểu dữ liệu nào đảm bảo danh sách cố định không bị sửa nhầm?",
        options: ["as const / readonly", "any", "var"],
        correct: 0,
      },
      {
        q: "Độ phức tạp tìm kiếm nhị phân (Binary Search) trên mảng đã sắp xếp là?",
        options: ["O(n²)", "O(log n)", "O(n)"],
        correct: 1,
      },
      {
        q: "Trong Three.js, định dạng chuẩn gọn nhẹ để nạp model 3D có sẵn texture là gì?",
        options: [".glb (glTF Binary)", ".txt", ".csv"],
        correct: 0,
      },
    ],
  },
  english: {
    title: "🗣️ Lớp 102 — Tiếng Anh Giao Tiếp Thực Chiến",
    teacher: "Cô Linh (Ngoại ngữ)",
    questions: [
      {
        q: "Khi khách nước ngoài vào Quán Ăn Chay, câu chào lịch sự nhất là gì?",
        options: ["Welcome! Would you like to see our plant-based menu?", "Give me money.", "Sit down now."],
        correct: 0,
      },
      {
        q: "Cụm từ 'pottery wheel' trong Workshop Gốm có nghĩa là gì?",
        options: ["Bàn xoay làm gốm", "Lò nướng bánh", "Cọ vẽ tranh"],
        correct: 0,
      },
      {
        q: "Từ nào đồng nghĩa với 'cozy' để miêu tả không khí Giáng Sinh?",
        options: ["Warm and comfortable", "Noisy and crowded", "Cold and empty"],
        correct: 0,
      },
    ],
  },
  business: {
    title: "📈 Lớp 103 — Kinh Doanh & Marketing Thành Phố",
    teacher: "Thầy Quang (Kinh tế)",
    questions: [
      {
        q: "Khung giờ 'Happy Hour' (14:00–17:00) giúp quán nước giải quyết bài toán nào?",
        options: ["Tăng lượng khách vào khung giờ vắng", "Đóng cửa sớm hơn", "Tăng giá bán gấp đôi"],
        correct: 0,
      },
      {
        q: "Kết hợp Photobooth khung Noel–Tết gần Boutique quần áo tạo ra hiệu ứng gì?",
        options: ["Bán chéo (Cross-selling) trải nghiệm", "Giảm chất lượng dịch vụ", "Mất khách"],
        correct: 0,
      },
      {
        q: "Yếu tố quan trọng nhất giúp khách quay lại Workshop làm gốm là gì?",
        options: ["Trải nghiệm tự tay làm & mang sản phẩm riêng về", "Không cho khách chạm vào đất", "Tăng thời gian chờ đợi"],
        correct: 0,
      },
    ],
  },
};

export function FptClassroomGame({
  open,
  initialSubject,
  skillLevel,
  onCompleteClass,
  onClose,
}: FptClassroomGameProps) {
  const [subject, setSubject] = useState<FptSubjectId>(initialSubject);
  const [idx, setIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);

  if (!open) return null;

  const data = SUBJECTS[subject];
  const cur = data.questions[idx];
  const passed = score >= 2;
  const bonusCoins = passed ? 25 + score * 5 : 10;

  const switchSubject = (next: FptSubjectId) => {
    setSubject(next);
    setIdx(0);
    setScore(0);
    setDone(false);
  };

  return (
    <div className="modal-backdrop open" role="dialog" aria-modal="true" aria-label={data.title}>
      <div className="glass-panel modal-shell" style={{ maxWidth: 560 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
          <div>
            <h2 style={{ margin: 0 }}>{data.title}</h2>
            <div style={{ fontSize: "0.78rem", opacity: 0.8 }}>
              Giảng viên: <strong>{data.teacher}</strong> • Kỹ năng hiện tại: <strong>Lv.{skillLevel}</strong> (+{skillLevel * 10}% Lương)
            </div>
          </div>
          <button type="button" className="btn btn-secondary" onClick={onClose}>
            Rời lớp
          </button>
        </div>

        <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 12 }}>
          {(["coding", "english", "business"] as FptSubjectId[]).map((s) => (
            <button
              key={s}
              type="button"
              className="mini-pill"
              aria-pressed={subject === s}
              onClick={() => switchSubject(s)}
            >
              {s === "coding" ? "💻 Lập trình" : s === "english" ? "🗣️ Tiếng Anh" : "📈 Kinh doanh"}
            </button>
          ))}
        </div>

        {!done && cur ? (
          <div>
            <div style={{ fontSize: "0.78rem", opacity: 0.78, marginBottom: 4 }}>
              Bài tập {idx + 1}/{data.questions.length}
            </div>
            <p style={{ fontWeight: 600, margin: "0 0 10px" }}>{cur.q}</p>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {cur.options.map((opt, optIdx) => (
                <button
                  key={opt}
                  type="button"
                  className="btn btn-secondary"
                  style={{ textAlign: "left" }}
                  onClick={() => {
                    if (optIdx === cur.correct) setScore((s) => s + 1);
                    if (idx + 1 >= data.questions.length) setDone(true);
                    else setIdx((i) => i + 1);
                  }}
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div
            style={{
              padding: "12px 14px",
              borderRadius: 12,
              background: passed ? "rgba(34, 197, 94, 0.16)" : "rgba(251, 191, 36, 0.14)",
              border: passed ? "1px solid rgba(34, 197, 94, 0.45)" : "1px solid rgba(251, 191, 36, 0.45)",
            }}
          >
            <strong>{passed ? "🎓 Xuất sắc! Bạn đã hoàn thành tiết học!" : "📚 Hoàn thành tiết học (Cần ≥ 2/3 để lên cấp Kỹ năng)"}</strong>
            <p style={{ fontSize: "0.84rem", margin: "6px 0 10px" }}>
              Điểm số: <strong>{score}/{data.questions.length}</strong> • Học bổng: <strong>+{bonusCoins} Xu</strong>
              {passed && skillLevel < 5 ? " • ⬆️ Tăng +1 cấp Kỹ năng (+10% Lương đi làm!)" : ""}
            </p>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                onCompleteClass({
                  subject,
                  score,
                  total: data.questions.length,
                  bonusCoins,
                  levelUp: passed && skillLevel < 5,
                });
                setIdx(0);
                setScore(0);
                setDone(false);
              }}
            >
              Nhận chứng nhận & Học bổng
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
