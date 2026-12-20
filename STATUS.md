# Project Status (Cập nhật: 2026-12-19)

> **Quy tắc file này**: Ảnh chụp tiến độ hiện hành (**giữ ≤ 80 dòng**). Chỉ ghi đè trạng thái mới, không viết thành changelog dài — lịch sử chi tiết đã có `git log`.

## Đang làm dở (In Progress)
- [ ] **Chốt & commit working tree**: Đã hoàn tất trọn bộ **5/5 Phases** của *City Life & Festive Expansion*, Harness Engineering, Docker 1-click & Tripo `.glb` loader — sẵn sàng review và commit lên git.

## Vừa xong gần nhất (giữ tối đa 5 mục)
- [x] **Phase 4–5 FPT Campus, Co-working & Supabase RLS**: Zone 3D `fpt-campus` (3 phòng học + 3 Giảng viên NPC), `FptClassroomGame` (tăng Kỹ năng +10% lương/cấp), `CoworkingGame` (3 task văn phòng), và migration `002_city_life_expansion.sql` bật RLS đầy đủ.
- [x] **Phase 3 Art, Photobooth & Fashion**: Triển lãm tranh có vé & Hướng dẫn viên, Photobooth 4-Cut khung Noel/Tết tải `.png`, Boutique mặc Áo Len Noel / Áo Dài Tết lên Chibi + mini-game Stylist.
- [x] **Phase 2 Interactive Mini-games**: Spa Nặn Mụn Canvas (`AcneSpaGame`), Workshop Làm Gốm 4 bước (`PotteryWorkshopGame`), Bếp Ăn Chay Trend (`VeganBistroGame`).
- [x] **Phase 1 City Life & Festive**: Phố Trung Tâm 7 cửa hàng + NPC, Quảng trường Noel–Tết, chu kỳ ngày/đêm, đồng hồ sống, Năng lượng & Nhiệm vụ tự chọn.
- [x] Bộ nạp `.glb` Tripo 3D ([modelLoader.ts](src/frontend/game/modelLoader.ts)), Docker 1-click [Play-Game.bat](Play-Game.bat), skill `doc-lifecycle` & `docs/archive/`.

## Bước tiếp theo (Next Up)
1. Nháy đúp [Play-Game.bat](Play-Game.bat) để trải nghiệm trọn bộ 11 cụm cửa hàng/hoạt động trên bản Docker mới nhất.
2. Tạo thêm đồ vật `.glb` trên Tripo 3D (`tripo3d.ai`) thả vào `public/models/` để thay dần các đồ vật 3D procedural.
3. Review `git status` và commit toàn bộ đợt nâng cấp lên git.

## Đang vướng / Quyết định mở (Blockers)
- Không có blocker kỹ thuật. Lưu ý working tree đang có nhiều file mới/sửa chưa commit từ đợt Harness Engineering.

## Trạng thái Verification gần nhất
- `npm run verify`: PASS (2026-12-19)
