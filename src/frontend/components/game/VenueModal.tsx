"use client";
import { useState } from "react";
import type { PotteryShapeId } from "@/frontend/lib/minigameLogic";
import {
  CITY_VENUES,
  ECONOMY_JOBS,
  type CityJobEntry,
  type EconomyCatalogEntry,
  type GameClockSnapshot,
  type VenueId,
  type VenueRole,
} from "@/shared/types/game";
import { AcneSpaGame } from "./minigames/AcneSpaGame";
import { ArtGalleryModal } from "./minigames/ArtGalleryModal";
import { CoworkingGame } from "./minigames/CoworkingGame";
import { FashionStylistGame } from "./minigames/FashionCosmeticsModal";
import { PhotoboothModal } from "./minigames/PhotoboothModal";
import { PotteryWorkshopGame } from "./minigames/PotteryWorkshopGame";
import { VeganBistroGame } from "./minigames/VeganBistroGame";

interface VenueModalProps {
  venueId: VenueId | null;
  playerName: string;
  shirtHex: number;
  hairHex: number;
  skillLevel: number;
  coins: number;
  energy: number;
  clock: GameClockSnapshot;
  ownedItemIds: string[];
  busy: boolean;
  onBuyVenueItem: (item: EconomyCatalogEntry) => void;
  onWorkVenueShift: (job: CityJobEntry, effectiveReward: number) => void;
  onClose: () => void;
}

type ActiveMiniGame =
  | { kind: "spa"; role: VenueRole; item?: EconomyCatalogEntry }
  | { kind: "pottery"; role: VenueRole; shapeId: PotteryShapeId; item?: EconomyCatalogEntry }
  | { kind: "vegan-bistro" }
  | { kind: "art-gallery"; role: VenueRole; item?: EconomyCatalogEntry }
  | { kind: "photobooth"; item: EconomyCatalogEntry }
  | { kind: "stylist" }
  | { kind: "coworking" }
  | null;

function mapPotteryShape(itemId?: string): PotteryShapeId {
  if (itemId === "craft-pottery-bowl") return "bowl";
  if (itemId === "craft-pottery-vase") return "vase";
  if (itemId === "craft-pottery-teapot") return "teapot";
  return "cup";
}

export function VenueModal({
  venueId,
  playerName,
  shirtHex,
  hairHex,
  skillLevel,
  coins,
  energy,
  clock,
  ownedItemIds,
  busy,
  onBuyVenueItem,
  onWorkVenueShift,
  onClose,
}: VenueModalProps) {
  const [role, setRole] = useState<VenueRole>("customer");
  const [miniGame, setMiniGame] = useState<ActiveMiniGame>(null);

  if (!venueId) return null;
  const venue = CITY_VENUES.find((v) => v.id === venueId);
  if (!venue) return null;

  const job = venue.employeeJobId ? ECONOMY_JOBS.find((j) => j.id === venue.employeeJobId) ?? null : null;
  const activeRole: VenueRole =
    venue.customerItems.length === 0 && venue.supportsEmployee
      ? "employee"
      : !venue.supportsEmployee
        ? "customer"
        : role;

  const baseEffectiveReward = job
    ? Math.round(job.reward * (1 + clock.nightShiftBonusPct / 100))
    : 0;

  const handleClose = () => {
    setMiniGame(null);
    onClose();
  };

  return (
    <div className="modal-backdrop open" role="dialog" aria-modal="true" aria-label={venue.name}>
      <div className="glass-panel modal-shell" style={{ maxWidth: 600 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 10 }}>
          <div>
            <h2 style={{ margin: 0 }}>
              {venue.icon} {venue.name}
            </h2>
            <p style={{ margin: "4px 0 0", fontSize: "0.82rem", opacity: 0.84 }}>{venue.tagline}</p>
          </div>
          <button type="button" className="btn btn-secondary" onClick={handleClose}>
            Đóng
          </button>
        </div>

        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: 8,
            marginTop: 10,
            marginBottom: 12,
            fontSize: "0.78rem",
            opacity: 0.9,
          }}
        >
          <span>🪙 {coins} Xu</span>
          <span>⚡ Năng lượng: {energy}/100</span>
          <span>
            {clock.phaseIcon} {clock.formattedTime} ({clock.phaseLabel})
          </span>
          {clock.isHappyHour && venue.id === "vegan-bistro" && (
            <span style={{ color: "#fde047" }}>✨ Happy Hour!</span>
          )}
          {clock.nightShiftBonusPct > 0 && venue.supportsEmployee && (
            <span style={{ color: "#93c5fd" }}>🌙 Phụ cấp ca tối +{clock.nightShiftBonusPct}%</span>
          )}
        </div>

        {miniGame?.kind === "spa" && (
          <AcneSpaGame
            role={miniGame.role}
            packageName={miniGame.item?.name ?? "Liệu trình Spa Nặn Mụn"}
            onCancel={() => setMiniGame(null)}
            onComplete={(summary) => {
              if (miniGame.role === "customer" && miniGame.item) {
                onBuyVenueItem(miniGame.item);
              } else if (miniGame.role === "employee" && job) {
                onWorkVenueShift(job, Math.round(baseEffectiveReward * summary.performanceMultiplier));
              }
              setMiniGame(null);
            }}
          />
        )}

        {miniGame?.kind === "pottery" && (
          <PotteryWorkshopGame
            role={miniGame.role}
            shapeId={miniGame.shapeId}
            itemName={miniGame.item?.name ?? "Phôi Gốm Workshop"}
            onCancel={() => setMiniGame(null)}
            onComplete={(result) => {
              if (miniGame.role === "customer" && miniGame.item) {
                onBuyVenueItem({ ...miniGame.item, name: result.craftedName });
              } else if (miniGame.role === "employee" && job) {
                onWorkVenueShift(job, Math.round(baseEffectiveReward * result.performanceMultiplier));
              }
              setMiniGame(null);
            }}
          />
        )}

        {miniGame?.kind === "vegan-bistro" && job && (
          <VeganBistroGame
            onCancel={() => setMiniGame(null)}
            onComplete={(result) => {
              const total = Math.round(baseEffectiveReward * result.performanceMultiplier) + result.tipCoins;
              onWorkVenueShift(job, total);
              setMiniGame(null);
            }}
          />
        )}

        {miniGame?.kind === "art-gallery" && (
          <ArtGalleryModal
            role={miniGame.role}
            ticketId={miniGame.item?.id}
            onCancel={() => setMiniGame(null)}
            onCompleteCustomer={() => {
              if (miniGame.item) onBuyVenueItem(miniGame.item);
              setMiniGame(null);
            }}
            onCompleteEmployee={(mult) => {
              if (job) onWorkVenueShift(job, Math.round(baseEffectiveReward * mult));
              setMiniGame(null);
            }}
          />
        )}

        {miniGame?.kind === "photobooth" && (
          <PhotoboothModal
            playerName={playerName}
            shirtHex={shirtHex}
            hairHex={hairHex}
            isFourCut={miniGame.item.id === "service-photo-4cut"}
            onCancel={() => setMiniGame(null)}
            onFinish={() => {
              onBuyVenueItem(miniGame.item);
              setMiniGame(null);
            }}
          />
        )}

        {miniGame?.kind === "stylist" && job && (
          <FashionStylistGame
            onCancel={() => setMiniGame(null)}
            onComplete={(mult) => {
              onWorkVenueShift(job, Math.round(baseEffectiveReward * mult));
              setMiniGame(null);
            }}
          />
        )}

        {miniGame?.kind === "coworking" && job && (
          <CoworkingGame
            skillLevel={skillLevel}
            onCancel={() => setMiniGame(null)}
            onComplete={(mult) => {
              onWorkVenueShift(job, Math.round(baseEffectiveReward * mult));
              setMiniGame(null);
            }}
          />
        )}

        {!miniGame && (
          <>
            {venue.supportsEmployee && venue.customerItems.length > 0 && (
              <div style={{ display: "flex", gap: 8, marginBottom: 12 }}>
                <button
                  type="button"
                  className={activeRole === "customer" ? "btn btn-primary" : "btn btn-secondary"}
                  style={{ flex: 1 }}
                  onClick={() => setRole("customer")}
                >
                  🛍️ Khách hàng (Mất Xu)
                </button>
                <button
                  type="button"
                  className={activeRole === "employee" ? "btn btn-primary" : "btn btn-secondary"}
                  style={{ flex: 1 }}
                  onClick={() => setRole("employee")}
                >
                  💼 Xin việc Nhân viên (Nhận Lương)
                </button>
              </div>
            )}

            {activeRole === "customer" ? (
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {venue.customerItems.map((item) => {
                  const ownedWearable = item.kind === "wearable" && ownedItemIds.includes(item.id);
                  const isSpa = venue.id === "acne-spa";
                  const isPottery = venue.id === "pottery-workshop";
                  const isGallery = venue.id === "art-gallery";
                  const isPhoto = venue.id === "photobooth";
                  return (
                    <div
                      key={item.id}
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        gap: 10,
                        padding: "10px 12px",
                        borderRadius: 10,
                        background: "rgba(255,255,255,0.06)",
                        border: "1px solid rgba(255,255,255,0.12)",
                      }}
                    >
                      <div>
                        <strong>{item.name}</strong>
                        <div style={{ fontSize: "0.78rem", opacity: 0.8 }}>{item.desc}</div>
                      </div>
                      <button
                        type="button"
                        className="btn btn-primary"
                        disabled={busy || ownedWearable || coins < item.price}
                        onClick={() => {
                          if (isSpa) {
                            setMiniGame({ kind: "spa", role: "customer", item });
                          } else if (isPottery) {
                            setMiniGame({
                              kind: "pottery",
                              role: "customer",
                              shapeId: mapPotteryShape(item.id),
                              item,
                            });
                          } else if (isGallery) {
                            setMiniGame({ kind: "art-gallery", role: "customer", item });
                          } else if (isPhoto) {
                            setMiniGame({ kind: "photobooth", item });
                          } else {
                            onBuyVenueItem(item);
                          }
                        }}
                      >
                        {ownedWearable
                          ? "Đã sở hữu"
                          : isSpa
                            ? `Trải nghiệm (${item.price} Xu)`
                            : isPottery
                              ? `Làm gốm (${item.price} Xu)`
                              : isGallery
                                ? `Mua vé (${item.price} Xu)`
                                : isPhoto
                                  ? `Chụp ngay (${item.price} Xu)`
                                  : `Chọn (${item.price} Xu)`}
                      </button>
                    </div>
                  );
                })}
              </div>
            ) : (
              job && (
                <div
                  style={{
                    padding: "14px 16px",
                    borderRadius: 12,
                    background: "rgba(255,255,255,0.06)",
                    border: "1px solid rgba(255,255,255,0.14)",
                  }}
                >
                  <strong style={{ fontSize: "0.98rem" }}>{job.title}</strong>
                  <p style={{ margin: "6px 0 10px", fontSize: "0.82rem", opacity: 0.85 }}>
                    Chức danh nhận được: <strong>{job.roleTitle}</strong> • Tiêu hao ⚡ {job.energyCost ?? 10} Năng lượng.
                  </p>
                  <button
                    type="button"
                    className="btn btn-primary"
                    disabled={busy || energy < (job.energyCost ?? 10)}
                    onClick={() => {
                      if (venue.id === "acne-spa") {
                        setMiniGame({ kind: "spa", role: "employee" });
                      } else if (venue.id === "pottery-workshop") {
                        setMiniGame({ kind: "pottery", role: "employee", shapeId: "vase" });
                      } else if (venue.id === "vegan-bistro") {
                        setMiniGame({ kind: "vegan-bistro" });
                      } else if (venue.id === "art-gallery") {
                        setMiniGame({ kind: "art-gallery", role: "employee" });
                      } else if (venue.id === "fashion-cosmetics") {
                        setMiniGame({ kind: "stylist" });
                      } else if (venue.id === "coworking-hub") {
                        setMiniGame({ kind: "coworking" });
                      } else {
                        onWorkVenueShift(job, baseEffectiveReward);
                      }
                    }}
                  >
                    {energy < (job.energyCost ?? 10)
                      ? "Cần ăn uống hồi Năng lượng"
                      : `Bắt đầu ca mini-game (~+${baseEffectiveReward} Xu)`}
                  </button>
                </div>
              )
            )}
          </>
        )}
      </div>
    </div>
  );
}
