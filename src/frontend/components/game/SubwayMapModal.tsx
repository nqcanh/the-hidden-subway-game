"use client";
import type { ZoneSummary } from "./PlayerHud";

interface SubwayMapModalProps {
  open: boolean;
  currentZone: ZoneSummary["id"];
  onClose: () => void;
}

const ROUTES: Array<{
  id: ZoneSummary["id"];
  title: string;
  desc: string;
}> = [
  {
    id: "heritage",
    title: "🏮 Khu Di Sản (Chùa Linh & Quảng trường)",
    desc: "5 gian huyền học AI, quảng trường FPT, sân bóng và Cổng Ga Tàu Ngầm Ẩn ở rìa quảng trường.",
  },
  {
    id: "subway",
    title: "🚇 Ga Tàu Điện Ngầm Ẩn (The Hidden Subway)",
    desc: "Tầng ngầm trung tâm kết nối toàn thành phố. Đứng chờ tàu đến ga và lên tàu để sang khu khác.",
  },
  {
    id: "downtown",
    title: "🏙️ Phố Trung Tâm (Downtown Living Street)",
    desc: "7 cửa hàng đời sống (Ăn chay & Trend, Spa Nặn Mụn, Triển lãm tranh, Workshop Gốm, Co-working, Photobooth, Boutique) & Quảng trường Noel–Tết.",
  },
  {
    id: "fpt-campus",
    title: "🎓 Trường Đại Học FPT (Giảng Đường & Lớp Học)",
    desc: "3 phòng học cùng Giảng viên (Lập trình, Tiếng Anh, Kinh doanh) giúp nâng Kỹ năng (+10% Lương/cấp) & nhận học bổng.",
  },
];

export function SubwayMapModal({ open, currentZone, onClose }: SubwayMapModalProps) {
  if (!open) return null;

  return (
    <div className="modal-backdrop open" role="dialog" aria-modal="true" aria-label="Bản đồ Tuyến Tàu Điện Ngầm">
      <div className="glass-panel modal-shell" style={{ maxWidth: 520 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
          <h2 style={{ margin: 0 }}>🚇 Bản đồ Thành phố & Tuyến Tàu Ngầm</h2>
          <button type="button" className="btn btn-secondary" onClick={onClose}>
            Đóng
          </button>
        </div>

        <p style={{ fontSize: "0.86rem", opacity: 0.88, marginBottom: 14 }}>
          Bản đồ chỉ dùng để xem tuyến đường. Bạn cần đi bộ vào <strong>Ga Tàu Điện Ngầm Ẩn</strong> và lên tàu để chuyển khu vực.
        </p>

        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {ROUTES.map((r, idx) => {
            const active = r.id === currentZone;
            return (
              <div
                key={r.id}
                style={{
                  padding: "12px 14px",
                  borderRadius: 12,
                  background: active ? "rgba(232, 176, 74, 0.16)" : "rgba(255,255,255,0.05)",
                  border: active ? "1px solid #e8b04a" : "1px solid rgba(255,255,255,0.12)",
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
                  <strong>{r.title}</strong>
                  {active && (
                    <span style={{ fontSize: "0.75rem", color: "#e8b04a", fontWeight: 700 }}>
                      📍 Bạn đang ở đây
                    </span>
                  )}
                </div>
                <p style={{ margin: "6px 0 0", fontSize: "0.82rem", opacity: 0.85 }}>{r.desc}</p>
                {idx < ROUTES.length - 1 && (
                  <div style={{ fontSize: "0.75rem", opacity: 0.65, marginTop: 6 }}>⇅ Tuyến tàu ngầm</div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
