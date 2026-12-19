---
status: archived
archived_at: 2026-12-19
superseded_by: docs/superpowers/specs/2026-12-03-the-hidden-subway-game-design.md
---

> [!WARNING]
> **TÀI LIỆU LỊCH SỬ (ARCHIVED / SUPERSEDED)** — Tài liệu này đã cũ và không còn là nguồn chân lý hiện hành. AI Agent **không đọc** file này trừ khi người dùng yêu cầu rõ xem lại lịch sử. Xem tài liệu hiện hành tại [docs/INDEX.md](../INDEX.md).
# Kế hoạch Nâng cấp Chùa Linh v2 (Không gian sáng rộng, Đổi đồ đa dạng, Ngoại cảnh & Đại học FPT)

**Ngày:** 2026-12-02

## 1. Kế hoạch sửa đổi các file
| File | Vai trò nâng cấp |
|---|---|
| `src/utils/types.ts` & `src/utils/storage.ts` | Thêm kiểu `CharacterCustomization` (tóc, áo, quần, phụ kiện, màu da), lưu/đọc tùy biến nhân vật vào `localStorage` (`try/catch`). |
| `src/characters/chibiCharacter.ts` | Tách nhân vật thành các phần độc lập (tóc, áo, quần/váy, phụ kiện, màu da), thu gọn bảng tên, hỗ trợ ẩn/hiện nhãn theo khoảng cách. |
| `src/characters/npcManager.ts` | Giữ 4 Thầy bói + 4 Khách trong chùa, thêm 4 Sinh viên FPT ngoài sân trường; chỉ hiện nhãn đầy đủ khi đến gần để tránh chồng chéo. |
| `src/scene/templeScene.ts` | Làm sáng không gian (tường đỏ gạch/vàng đồng, sàn gỗ/đá sáng, `AmbientLight` + `HemisphereLight` + `DirectionalLight`, `toneMappingExposure = 1.45`), nâng trần `8.4m`, giãn cột `InstancedMesh`, mở rộng gian và mở cổng ra ngoài, làm mờ cột khi che camera. |
| `src/scene/exteriorScene.ts` *(mới)* | Dựng mặt tiền Chùa Linh (Cổng Tam Quan, mái ngói cong, sân gạch, bậc thềm), bầu trời ban ngày, cây xanh `InstancedMesh`, và khu **Trường Đại học FPT** (tòa nhà kính/bê tông cam-xanh-trắng, chữ *FPT University*, sân trường, ghế đá, va chạm). |
| `src/ui/setupModal.ts` | Giao diện đổi đồ 5 tab (*Tóc / Áo / Quần / Phụ kiện / Màu da* — mỗi phần 8–12 lựa chọn), 5 bộ dựng sẵn (*Áo dài, Áo tràng, Áo bà ba, Đồ đi lễ, Đồ thường ngày*), xem trước 360°, nút *Ngẫu nhiên* & *Đặt lại*. |
| `src/ui/hud.ts`, `index.html`, `src/styles/main.css` | Giữ nguyên HUD hiện có, bổ sung nút **Toàn cảnh** và **Minimap / Nhãn địa điểm** (*Chùa Linh*, *Cổng chùa*, *Đại học FPT*). |
| `src/main.ts` | Điều phối chuyển động liền mạch trong chùa ↔ sân ↔ Đại học FPT, xử lý che khuất cột, chế độ camera Toàn cảnh và cập nhật minimap. |
