# End-to-End & Smoke Tests

Thư mục này chứa tài liệu và các kịch bản kiểm thử đầu-cuối (E2E) đối với ứng dụng đang chạy.

## Chạy Smoke E2E HTTP Harness
1. Khởi chạy ứng dụng cục bộ (hoặc trỏ tới preview/production URL):
   ```bash
   npm run build && npm run start
   ```
2. Ở terminal khác, chạy:
   ```bash
   npm run test:e2e
   # hoặc kiểm tra môi trường triển khai:
   BASE_URL=https://your-preview-url.vercel.app npm run test:e2e
   ```

Script kiểm thử nằm tại `scripts/smoke-e2e.mjs` và xác minh:
- Health endpoint (`GET /api/health`)
- Render các trang chính (`/`, `/tarot`, `/tu-vi`, `/history`)
- Guardrail khủng hoảng (`POST /api/reading` → `x-blocked: 1`)
- Validation đầu vào (`POST /api/reading` loại không hợp lệ → `400`)
- Hợp đồng Offline/Auth (`GET /api/player` → `200` hoặc `401`)
