# Workflow: Add New Fortune Type

1. Thêm mã loại bói mới vào `ALL_FORTUNE_TYPES` trong `src/shared/constants/fortune.ts` và cập nhật DTO (nếu có) tại `src/shared/types/api.ts`.
2. **Test-First**: Viết unit test tại `tests/domain/<fortune-type>.test.ts` với các case chuẩn trước khi hiện thực logic tính toán thuần tại `src/backend/domain/<fortune-type>/index.ts` và nối vào `src/backend/domain/index.ts`.
3. Thêm bảng dữ liệu tĩnh (nếu có) vào `src/backend/data/`.
4. Thêm prompt task vào `src/backend/ai/prompts/index.ts` (và file prompt riêng nếu cần) để bảo đảm BR-31.
5. Thêm UI page tại `src/frontend/pages/` + components tại `src/frontend/components/`, rồi khai báo route mỏng ở `src/app/(public)/<fortune-type>/page.tsx` (hoặc quầy 3D tương ứng trong `src/frontend/game/stations/`).
6. Cập nhật `docs/api-contract.md`, bổ sung case eval vào `tests/ai/prompt-evals.test.ts` và kiểm tra integration tại `tests/integration/api-routes.test.ts`.
7. Chạy `npm run verify:full` và đảm bảo toàn bộ check xanh.
