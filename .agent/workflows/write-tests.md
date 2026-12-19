# Workflow: Write Tests

1. **Domain Unit Tests** (`tests/domain/`): Kiểm thử thuật toán thuần trong `src/backend/domain/` (huyền học, lịch âm, kinh tế thành phố) với bộ đáp án chuẩn và trường hợp biên.
2. **Frontend / 3D Math Unit Tests** (`tests/frontend/`): Kiểm thử toán học camera/di chuyển, lịch trình tàu điện ngầm, cấu trúc rig chibi và TTS sentence-splitter trong Node.
3. **AI Guardrails & Prompt Evals** (`tests/ai/`): Kiểm thử chặn nội dung tự hại/cấm, advisory disclaimer, cấu trúc prompt 3 phần (BR-10..BR-15) và đồng bộ 7 loại bói (BR-31).
4. **API Integration Tests** (`tests/integration/`): Kiểm thử trực tiếp Route Handlers (`GET/POST/PATCH`) ở `src/app/api/` với mock/offline mode, mã lỗi `400`/`401`/`429`/`501`, và header `x-computed`/`x-blocked`.
5. **E2E / Smoke Tests** (`tests/e2e/`): Kiểm thử HTTP sống đối với ứng dụng đã chạy (`npm run test:e2e`).
6. Chạy `npm run verify` để xác nhận toàn bộ chất lượng kiến trúc, docs, typecheck, lint và tests.
