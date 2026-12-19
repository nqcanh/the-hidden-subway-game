# Harness Engineering Architecture — `the-hidden-subway-game`

Tài liệu này mô tả hệ thống **Harness Engineering** của dự án: tập hợp các ràng buộc cơ học, vòng lặp kiểm chứng tự động, kiểm soát suy thoái tài liệu và bộ đánh giá AI nhằm giúp cả kỹ sư lẫn AI Agent phát triển nhanh mà không làm vỡ kiến trúc.

## 1. Sơ đồ Quality Gates

```text
Code / Docs Change
       │
       ▼
[1] npm run check:boundaries   (scripts/check-boundaries.mjs)
       │  • Layer imports (FE / BE / Shared / App / 3D Game Engine)
       │  • Thin API Route handlers (chỉ gọi services/ & lib/)
       │  • Pure Domain (không AI, Supabase, Next, fetch, process.env)
       │  • Secret Isolation (GEMINI_API_KEY, SUPABASE_SERVICE_ROLE_KEY)
       ▼
[2] npm run check:docs         (scripts/check-docs.mjs)
       │  • Link Markdown nội bộ còn tồn tại
       │  • Đồng bộ danh sách API routes với docs/api-contract.md
       │  • Đồng bộ 7 loại bói (ALL_FORTUNE_TYPES ↔ domain ↔ prompts ↔ api-contract)
       │  • Đồng bộ biến môi trường trong code với .env.example
       │  • Bảng Supabase có bật ROW LEVEL SECURITY
       ▼
[3] npm run typecheck          (tsc --noEmit, strict mode)
       ▼
[4] npm run lint               (scripts/lint.mjs — kiểm tra tĩnh hygiene & cấu trúc)
       ▼
[5] npm test                   (vitest run)
       │  • tests/domain/      — Pure fortune + calendar + economy logic
       │  • tests/frontend/    — 3D math, chibi rig, subway schedule, TTS splitter
       │  • tests/ai/          — Guardrails + Prompt Evaluation Harness (BR-10..BR-15, BR-31)
       │  • tests/integration/ — Route Handler contract tests (/api/*)
       ▼
[6] npm run build              (next build — chạy trong verify:full & CI)
```

## 2. Lệnh sử dụng nhanh

| Lệnh | Mục đích |
| --- | --- |
| `npm run verify` | Cổng kiểm chứng chuẩn (bước 1 → 5), chạy sau mỗi thay đổi |
| `npm run verify:full` | Cổng kiểm chứng đầy đủ (bước 1 → 6, kèm `next build`) |
| `npm run check:boundaries` | Kiểm tra ranh giới kiến trúc + in hướng dẫn sửa (`Remediation`) |
| `npm run check:docs` | Kiểm tra doc-gardening, link nội bộ & drift giữa code và tài liệu |
| `npm run test:e2e` | Chạy smoke/E2E HTTP test vào server đang chạy (`BASE_URL`, mặc định `http://localhost:3000`) |
| `npm run hooks:install` | Cấu hình `core.hooksPath=.githooks` để bật pre-commit gate cục bộ |

## 3. Danh mục Boundary Rules (`scripts/check-boundaries.mjs`)

1. **FE-NO-BACKEND**: `src/frontend/` cấm import `@/backend/*` hoặc `@google/genai`.
2. **FE-NO-SERVER-ENV**: `src/frontend/` cấm truy cập biến môi trường bí mật (chỉ cho phép `process.env.NEXT_PUBLIC_*` và `process.env.NODE_ENV`).
3. **GAME-ENGINE-PURE**: `src/frontend/game/` cấm import `react`, `react-dom`, `next/*`, `@/frontend/components/*`.
4. **BE-NO-FRONTEND**: `src/backend/` cấm import `@/frontend/*`, `react`, `react-dom`, `three`.
5. **DOMAIN-PURE**: `src/backend/domain/` cấm import `@/backend/ai/*`, `@/backend/lib/*`, `@google/genai`, `@supabase/supabase-js`, `next/*`, `fetch(`, `process.env`.
6. **SECRETS-ONLY-IN-BACKEND-LIB**: Chỉ `src/backend/lib/` được phép đọc `GEMINI_API_KEY` hoặc `SUPABASE_SERVICE_ROLE_KEY`.
7. **SHARED-PURE**: `src/shared/` cấm import `@/frontend/*`, `@/backend/*`, `next/*`, `react`, `three`, `@google/genai`, `@supabase/supabase-js`.
8. **APP-UI-NO-BACKEND**: Mọi file trong `src/app/` ngoài `src/app/api/` cấm import `@/backend/*`.
9. **API-THIN-HANDLER**: `src/app/api/` cấm import `@/frontend/*`, `react`, `three`, và cấm import trực tiếp `@/backend/domain/*` hoặc `@/backend/ai/*` (phải uỷ quyền qua `@/backend/services/`).

## 4. Quy ước Remediation-Driven Errors
Mỗi script kiểm tra (`check-boundaries.mjs`, `check-docs.mjs`, `lint.mjs`) khi phát hiện vi phạm đều in rõ:
- Mã rule (`[RULE-ID]`)
- File & số dòng vi phạm
- Lý do & hướng dẫn cách sửa (`Remediation: ...`)

Nhờ đó agent có thể đọc output, sửa đúng tầng kiến trúc và chạy lại `npm run verify` trong một vòng lặp khép kín.

## 5. CI & Git Hooks
- **GitHub Actions**: `.github/workflows/ci.yml` tự động chạy `npm ci` và `npm run verify:full` trên mọi push/PR vào `main`.
- **Pre-commit hook cục bộ**: `.githooks/pre-commit` chạy `npm run verify` trước mỗi commit (kích hoạt bằng `npm run hooks:install`).
