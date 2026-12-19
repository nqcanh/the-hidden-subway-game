# Workflow: Add New 3D Zone, Station, or Economy Feature

1. **Shared Contract**: Cập nhật `ZoneId`, `CityJobId`, `ECONOMY_ITEMS` hoặc `ECONOMY_JOBS` tại `src/shared/types/game.ts`.
2. **Domain Economy (nếu liên quan Xu/Vật phẩm/Công việc)**:
   - Viết unit test tại `tests/domain/economy.test.ts` trước.
   - Cập nhật logic thuần tại `src/backend/domain/economy/index.ts`.
   - Nếu đổi schema DB, thêm migration mới tại `supabase/migrations/` kèm bật RLS.
3. **3D Engine (`src/frontend/game/`)**:
   - Tạo scene/zone/station trong `src/frontend/game/zones/` hoặc `src/frontend/game/stations/` và đăng ký qua `zoneManager.ts` / `stationManager.ts`.
   - Giữ `src/frontend/game/` thuần Three.js + TypeScript (KHÔNG import `react`, `next/*`, hay `@/frontend/components/*`).
   - Tách toán học/lịch trình thuần ra module riêng để viết unit test trong `tests/frontend/`.
4. **UI & HUD (`src/frontend/components/`)**:
   - Nối tương tác từ engine 3D vào HUD/Modal React, chỉ gọi backend qua `src/frontend/services/api-client.ts`.
5. **Xác minh**: Chạy `npm run verify:full` và kiểm tra hiển thị thực tế trên trình duyệt nếu có thay đổi hình ảnh 3D.
