"use client";
import { OPTIONAL_QUESTS, type QuestEntry, type QuestProgressState } from "@/shared/types/game";

interface QuestLogModalProps {
  open: boolean;
  progress: QuestProgressState;
  onClaim: (quest: QuestEntry) => void;
  onClose: () => void;
}

export function QuestLogModal({ open, progress, onClaim, onClose }: QuestLogModalProps) {
  if (!open) return null;

  return (
    <div className="modal-backdrop open" role="dialog" aria-modal="true" aria-label="Nhật ký Nhiệm vụ Tự chọn">
      <div className="glass-panel modal-shell" style={{ maxWidth: 560 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
          <h2 style={{ margin: 0 }}>📜 Nhật Ký Nhiệm Vụ (Tự Chọn)</h2>
          <button type="button" className="btn btn-secondary" onClick={onClose}>
            Đóng
          </button>
        </div>

        <p style={{ margin: "0 0 12px", fontSize: "0.84rem", opacity: 0.85 }}>
          Bạn có thể tự do khám phá thành phố mà <strong>không bị ép làm nhiệm vụ</strong>. Hoàn thành nhiệm vụ tùy chọn sẽ nhận thêm Xu và danh hiệu nâng cấp!
        </p>

        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {OPTIONAL_QUESTS.map((quest) => {
            const count = progress.counts[quest.id] ?? 0;
            const claimed = progress.claimed.includes(quest.id);
            const ready = !claimed && count >= quest.targetCount;
            const pct = Math.min(100, Math.round((count / quest.targetCount) * 100));

            return (
              <div
                key={quest.id}
                style={{
                  padding: "12px 14px",
                  borderRadius: 12,
                  background: ready ? "rgba(46, 160, 67, 0.16)" : "rgba(255,255,255,0.06)",
                  border: ready ? "1px solid rgba(46, 160, 67, 0.45)" : "1px solid rgba(255,255,255,0.12)",
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
                  <strong>{quest.title}</strong>
                  <span style={{ fontSize: "0.78rem", opacity: 0.85 }}>
                    🪙 +{quest.rewardCoins} Xu • 🏷️ {quest.rewardTitle}
                  </span>
                </div>
                <div style={{ fontSize: "0.82rem", opacity: 0.88, marginTop: 4 }}>{quest.description}</div>
                <div
                  style={{
                    marginTop: 8,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 10,
                  }}
                >
                  <div style={{ flex: 1 }}>
                    <div
                      style={{
                        height: 6,
                        borderRadius: 999,
                        background: "rgba(255,255,255,0.12)",
                        overflow: "hidden",
                      }}
                    >
                      <div
                        style={{
                          width: `${pct}%`,
                          height: "100%",
                          background: claimed ? "#6ee7b7" : "#fbbf24",
                        }}
                      />
                    </div>
                    <div style={{ fontSize: "0.72rem", opacity: 0.72, marginTop: 3 }}>
                      Tiến độ: {count}/{quest.targetCount} — {quest.optionalNote}
                    </div>
                  </div>
                  <button
                    type="button"
                    className={ready ? "btn btn-primary" : "btn btn-secondary"}
                    disabled={!ready}
                    onClick={() => onClaim(quest)}
                  >
                    {claimed ? "Đã nhận" : ready ? "Nhận thưởng" : "Đang làm"}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
