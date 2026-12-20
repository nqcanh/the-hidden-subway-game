"use client";
import { useEffect, useState } from "react";
import { evaluateBistroPerformance } from "@/frontend/lib/minigameLogic";

interface VeganBistroGameProps {
  onComplete: (result: {
    servedOrders: number;
    accuracyPct: number;
    tipCoins: number;
    performanceMultiplier: number;
  }) => void;
  onCancel: () => void;
}

interface Ingredient {
  id: string;
  label: string;
  icon: string;
}

interface BistroOrder {
  customer: string;
  dishName: string;
  requiredIds: string[];
}

const INGREDIENTS: Ingredient[] = [
  { id: "mushroom", label: "Nấm đông cô", icon: "🍄" },
  { id: "tofu", label: "Đậu hũ non", icon: "🧈" },
  { id: "noodle", label: "Bún chay", icon: "🍜" },
  { id: "lotus", label: "Nước dùng sen", icon: "🪷" },
  { id: "matcha", label: "Matcha Nhật", icon: "🍵" },
  { id: "salt-cream", label: "Kem muối", icon: "🥛" },
  { id: "lemon", label: "Chanh giã tay", icon: "🍋" },
  { id: "coin-cake", label: "Bánh đồng xu", icon: "🧇" },
];

const ORDERS: BistroOrder[] = [
  { customer: "Lan Anh", dishName: "Lẩu Nấm Chay An Nhiên", requiredIds: ["mushroom", "tofu", "lotus"] },
  { customer: "Hoàng Nam", dishName: "Matcha Kem Muối Trend", requiredIds: ["matcha", "salt-cream"] },
  { customer: "Cô Vy", dishName: "Bún Huế Chay Sen Vàng", requiredIds: ["noodle", "mushroom", "lotus"] },
  { customer: "Minh Khôi", dishName: "Combo Trà Chanh Giã Tay & Bánh Đồng Xu", requiredIds: ["lemon", "coin-cake"] },
];

export function VeganBistroGame({ onComplete, onCancel }: VeganBistroGameProps) {
  const [orderIdx, setOrderIdx] = useState(0);
  const [tray, setTray] = useState<string[]>([]);
  const [served, setServed] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(45);
  const [feedback, setFeedback] = useState("Chọn đúng nguyên liệu trên khay rồi bấm Giao món cho khách nhé!");
  const [finished, setFinished] = useState(false);

  const currentOrder = ORDERS[orderIdx];

  useEffect(() => {
    if (finished) return;
    const id = window.setInterval(() => {
      setSecondsLeft((s) => {
        if (s <= 1) {
          setFinished(true);
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [finished]);

  const toggleIngredient = (id: string) => {
    if (finished) return;
    setTray((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const handleServe = () => {
    if (!currentOrder || finished) return;
    const req = [...currentOrder.requiredIds].sort().join(",");
    const got = [...tray].sort().join(",");

    if (req === got) {
      const nextServed = served + 1;
      setServed(nextServed);
      setTray([]);
      setFeedback(`✨ ${currentOrder.customer}: "Ngon xuất sắc! Cảm ơn bạn nhiều!" (+5 Xu tip)`);
      if (orderIdx + 1 >= ORDERS.length) {
        setFinished(true);
      } else {
        setOrderIdx((i) => i + 1);
      }
    } else {
      setMistakes((m) => m + 1);
      setTray([]);
      setFeedback(`😅 ${currentOrder.customer}: "Hình như thiếu hoặc nhầm nguyên liệu rồi, làm lại giúp mình nhé!"`);
    }
  };

  const summary = evaluateBistroPerformance(served, ORDERS.length, mistakes);

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
        <strong>🥗 Ca Phục Vụ Bếp Chay & Quầy Trend</strong>
        <span style={{ fontSize: "0.82rem" }}>
          ⏱️ {secondsLeft}s • Đã giao: <strong>{served}/{ORDERS.length}</strong>
        </span>
      </div>

      {!finished && currentOrder ? (
        <>
          <div
            style={{
              padding: "10px 12px",
              borderRadius: 10,
              background: "rgba(144, 169, 85, 0.18)",
              border: "1px solid rgba(144, 169, 85, 0.45)",
              marginBottom: 10,
            }}
          >
            <div style={{ fontSize: "0.8rem", opacity: 0.85 }}>Khách hàng: <strong>{currentOrder.customer}</strong></div>
            <div style={{ fontSize: "0.96rem", fontWeight: 700, marginTop: 2 }}>
              Order: {currentOrder.dishName}
            </div>
            <div style={{ fontSize: "0.78rem", marginTop: 4, opacity: 0.9 }}>
              Cần ghép:{" "}
              {currentOrder.requiredIds
                .map((id) => {
                  const ing = INGREDIENTS.find((x) => x.id === id);
                  return ing ? `${ing.icon} ${ing.label}` : id;
                })
                .join(" + ")}
            </div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 6, marginBottom: 10 }}>
            {INGREDIENTS.map((ing) => {
              const selected = tray.includes(ing.id);
              return (
                <button
                  key={ing.id}
                  type="button"
                  className={selected ? "btn btn-primary" : "btn btn-secondary"}
                  style={{ justifyContent: "flex-start", padding: "8px 10px", fontSize: "0.82rem" }}
                  onClick={() => toggleIngredient(ing.id)}
                >
                  {ing.icon} {ing.label}
                </button>
              );
            })}
          </div>

          <p style={{ fontSize: "0.8rem", margin: "4px 0 10px" }}>{feedback}</p>

          <div style={{ display: "flex", justifyContent: "space-between", gap: 8 }}>
            <button type="button" className="btn btn-secondary" onClick={onCancel}>
              Nghỉ ca
            </button>
            <button type="button" className="btn btn-primary" disabled={tray.length === 0} onClick={handleServe}>
              🛎️ Giao món cho {currentOrder.customer}
            </button>
          </div>
        </>
      ) : (
        <div
          style={{
            padding: "12px 14px",
            borderRadius: 10,
            background: "rgba(34, 197, 94, 0.16)",
            border: "1px solid rgba(34, 197, 94, 0.45)",
          }}
        >
          <strong>🎉 Hết ca làm Quán Chay!</strong>
          <p style={{ fontSize: "0.84rem", margin: "6px 0 10px" }}>
            Hoàn thành {served}/{ORDERS.length} đơn • Độ chính xác {summary.accuracyPct}% • Tiền tip: +{summary.tipCoins} Xu • Hệ số lương: x{summary.performanceMultiplier}
          </p>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() =>
              onComplete({
                servedOrders: served,
                accuracyPct: summary.accuracyPct,
                tipCoins: summary.tipCoins,
                performanceMultiplier: summary.performanceMultiplier,
              })
            }
          >
            Nhận lương & Tiền tip
          </button>
        </div>
      )}
    </div>
  );
}
