---
status: archived
archived_at: 2026-12-19
superseded_by: docs/superpowers/specs/2026-12-03-the-hidden-subway-game-design.md
---

> [!WARNING]
> **TÀI LIỆU LỊCH SỬ (ARCHIVED / SUPERSEDED)** — Tài liệu này đã cũ và không còn là nguồn chân lý hiện hành. AI Agent **không đọc** file này trừ khi người dùng yêu cầu rõ xem lại lịch sử. Xem tài liệu hiện hành tại [docs/INDEX.md](../INDEX.md).
# Thiết kế MVP Mở Rộng — Chùa Linh (3D)

**Ngày:** 2026-12-02
**Trạng thái:** Chờ duyệt triển khai

---

## 1. Mục tiêu đã chốt qua Brainstorming
- **Không gian có người coi bói & khách hành hương (Static Web):**
  - Thêm **4 Thầy bói NPC** đứng tiếp khách tại 4 gian đang hoạt động (*Thầy Xăm*, *Thầy Cân Xương*, *Cô Tarot*, *Chiêm Tinh Gia*), sử dụng cùng hệ thống nhân vật Chibi với bảng tên 2 dòng rõ vai trò.
  - Thêm **4 Khách hành hương NPC** đứng/nhún nhẹ trước các gian hàng tạo không khí lễ hội, có va chạm hình tròn để người chơi không đi xuyên qua.
- **Thay đồ / Đổi tên & Nhiều người xem trên cùng máy (Cách 1):**
  - Thêm nút **`👤 Đổi đồ / Tên`** trên góc HUD (giữ nguyên giao diện kính mờ hiện tại).
  - Bấm vào mở lại bảng nhập tên & chọn 4 trang phục ngay trong chùa; sau khi xác nhận, nhân vật đổi ngoại hình/tên tại chỗ mà không mất vị trí đang đứng. Lịch sử lưu kèm tên người xem ở từng lượt.
- **Thu nhỏ / Phóng to không gian (Zoom):**
  - Hỗ trợ **cuộn chuột** (desktop), **chụm 2 ngón** (pinch-to-zoom trên điện thoại) và **2 nút `+` / `-`** nhỏ gọn trên HUD.
  - Giới hạn khoảng cách zoom hợp lý (ví dụ `2.6` đến `8.5` đơn vị) để camera không lùi xuyên tường chùa.
- **Nghiệm thu & Deploy (Vercel):**
  - Chạy `npm run build` (`tsc --noEmit && vite build`) đảm bảo 0 lỗi.
  - Lập bảng nghiệm thu `docs/qa/mvp-acceptance.md` cho toàn bộ luồng người dùng.
  - Cấu hình `vercel.json` (nếu cần cho Vite static) và deploy lên **Vercel**.

## 2. Cấu trúc module bổ sung / cập nhật
- `src/characters/npcManager.ts` *(mới)*: Quản lý NPC Thầy bói & Khách hành hương, đăng ký va chạm hình tròn, hoạt ảnh idle nhẹ.
- `src/characters/chibiCharacter.ts` *(cập nhật)*: Hỗ trợ tùy chỉnh dòng phụ bảng tên (ví dụ `"Thầy Xăm"`, `"Khách hành hương"`).
- `src/ui/setupModal.ts` *(cập nhật)*: Hỗ trợ mở lại chế độ *"Cập nhật"* khi đang ở trong chùa (đổi chữ nút thành `"Cập nhật"` thay vì `"Vào chùa"` khi đang chơi).
- `src/ui/hud.ts` & `src/styles/main.css` *(cập nhật)*: Thêm nút `"👤 Đổi đồ / Tên"` và cụm nút zoom `+` / `-` gọn gàng trên HUD.
- `src/main.ts` *(cập nhật)*: Tích hợp `npcManager`, điều khiển zoom (wheel + pinch + HUD buttons), và gắn tên người chơi vào lịch sử.
