# 02 - Coding Standards

- **TypeScript Strict Mode**: Luôn giữ `"strict": true` trong `tsconfig.json`, không dùng `any` tràn lan hay `@ts-ignore` để che lỗi kiểu.
- **Path Aliases chuẩn**: Dùng `@/frontend/*`, `@/backend/*`, `@/shared/*` thay cho đường dẫn tương đối vượt quá 2 cấp.
- **Tách biệt trách nhiệm**:
  - Logic tính toán thuần: `src/backend/domain/`
  - Điều phối nghiệp vụ: `src/backend/services/`
  - Route HTTP mỏng: `src/app/api/`
  - Engine 3D độc lập React: `src/frontend/game/`
  - UI React & hooks: `src/frontend/components/`, `src/frontend/pages/`, `src/frontend/hooks/`
- **Cô lập biến môi trường**: Chỉ đọc `process.env` bí mật trong `src/backend/lib/`. Mọi biến mới phải được khai báo mẫu trong `.env.example`.
- **An toàn lỗi & log**: Không log nội dung câu hỏi nhạy cảm (BR-22), không trả stack trace thô ra HTTP response.
- **Đặt tên nhất quán**:
  - Domain & API files: `kebab-case` (`can-xuong`, `reading.service.ts`, `api-client.ts`).
  - Three.js game modules: `camelCase` (`cameraController.ts`, `subwaySchedule.ts`, `zoneManager.ts`).
  - React components: `PascalCase` (`ChatPanel.tsx`, `AppShell.tsx`).
- **Quality Gate bắt buộc**: Chạy `npm run verify` sau mỗi thay đổi (và `npm run verify:full` trước khi merge/deploy).
