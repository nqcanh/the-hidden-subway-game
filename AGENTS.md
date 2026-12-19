# AGENTS.md — Bản đồ & Luật chung cho Agent (đọc đầu tiên)

> File này là **bản đồ điều hướng (map)**, không phải bách khoa toàn thư. Đọc các rule ngắn trong `.agent/rules/` và tìm tài liệu chuẩn tại `docs/INDEX.md` trước khi sửa code.

## Tổng quan dự án
- **Tên dự án**: `the-hidden-subway-game` (Next.js 15 App Router + React 19 + TypeScript strict + Three.js 3D Multi-Zone City + Supabase Multiplayer/Economy + Google Gemini AI & TTS).
- **Kiến trúc 5 tầng**: `src/app/` (định tuyến mỏng) · `src/frontend/` (UI + engine 3D `game/` thuần Three.js) · `src/backend/` (`domain/`, `data/`, `ai/`, `services/`, `lib/`) · `src/shared/` (DTO & hằng số) · `supabase/` (schema & RLS).
- **Tài liệu chuẩn (Source of Truth)**: Xem [STATUS.md](STATUS.md) (tiến độ hiện tại), [docs/INDEX.md](docs/INDEX.md) và [docs/harness.md](docs/harness.md).

## Tiến độ & Liên tục giữa các phiên (Session Continuity)
- **Đầu phiên**: Khi người dùng hỏi tiến độ hoặc quay lại sau thời gian nghỉ, **chỉ đọc [STATUS.md](STATUS.md) trước** — không quét toàn bộ thư mục/codebase trừ khi cần đi sâu vào task cụ thể.
- **Cuối phiên**: Sau khi hoàn thành task/milestone hoặc khi người dùng yêu cầu chốt phiên, cập nhật [STATUS.md](STATUS.md) dạng snapshot (**≤ 80 dòng**, ghi đè và bỏ bớt mục cũ đã xong lâu vì lịch sử đã có `git log`).
- **Tách biệt Active vs Archive (`docs/archive/`)**: **KHÔNG đọc hoặc tìm kiếm trong `docs/archive/`** trừ khi người dùng yêu cầu rõ xem lại lịch sử. Mọi plan/business spec cũ khi bị thay thế phải chuyển vào `docs/archive/` theo skill `.agent/skills/doc-lifecycle/SKILL.md`.

## Nguyên tắc bất biến (Golden Rules)
1. **Tách bạch Frontend & Backend**: `src/frontend/` chỉ gọi `src/backend/` qua HTTP (`/api/*`) và dùng chung hợp đồng tại `src/shared/`. Cấm import `@/backend/*` từ `src/frontend/` hoặc UI pages.
2. **Engine 3D độc lập với UI Framework**: `src/frontend/game/` chỉ phụ thuộc `three` và pure TypeScript/types — cấm import `react`, `react-dom`, `next/*`, hoặc `@/frontend/components/*`.
3. **Tách bạch Domain & AI / Network**: Mọi logic tính toán thuần trong `src/backend/domain/` (huyền học + kinh tế thành phố) KHÔNG được gọi AI, Supabase, `next/*`, `fetch()`, hay `process.env`. Không sửa `src/backend/domain/` nếu chưa có hoặc chưa cập nhật unit test tương ứng.
4. **Route Handlers mỏng**: `src/app/api/*` chỉ parse/validate HTTP, kiểm tra auth nếu cần, rồi uỷ quyền cho `src/backend/services/` — không import trực tiếp `@/backend/domain/` hay `@/backend/ai/`.
5. **Cô lập bí mật (Secrets Isolation)**: `GEMINI_API_KEY` và `SUPABASE_SERVICE_ROLE_KEY` chỉ được đọc trong `src/backend/lib/`. `src/frontend/` chỉ được phép dùng biến `NEXT_PUBLIC_*`.
6. **An toàn nội dung & Bảo mật**: Tuân thủ `.agent/rules/01-business-rules.md`, `.agent/rules/03-safety-disclaimer.md` và bộ lọc `src/backend/ai/guardrails.ts`.

## Bản đồ quy tắc & quy trình
- Kiến trúc phân tầng: `.agent/rules/00-architecture.md`
- Luật nghiệp vụ (BR-01 → BR-31): `.agent/rules/01-business-rules.md`
- Chuẩn code & kiểm chứng: `.agent/rules/02-coding-standards.md`
- An toàn nội dung & bí mật: `.agent/rules/03-safety-disclaimer.md`
- Hợp đồng Harness Engineering: `.agent/rules/04-harness-engineering.md`
- Workflows thao tác chuẩn: `.agent/workflows/` (`add-new-fortune-type.md`, `add-new-zone-or-station.md`, `write-tests.md`, `harness-audit.md`)

## Vòng lặp kiểm chứng bắt buộc (Verification Harness)
Trước khi coi một task là hoàn thành, agent **BẮT BUỘC** chạy và đảm bảo pass:

```bash
npm run verify            # Chạy trọn chuỗi: check:boundaries -> check:docs -> typecheck -> lint -> test
npm run verify:full       # Như trên + next build (bắt buộc khi sửa route, config, hoặc cấu trúc build)
```

Các lệnh kiểm tra thành phần:
- `npm run check:boundaries` — Kiểm tra ranh giới kiến trúc, cô lập secret & độ mỏng của API route (có hướng dẫn sửa khi fail).
- `npm run check:docs` — Kiểm tra link chết, đồng bộ danh sách API/domain/fortune giữa code và tài liệu.
- `npm run typecheck` — Kiểm tra TypeScript strict mode (`tsc --noEmit`).
- `npm run lint` — Kiểm tra chất lượng code & cấu trúc dự án.
- `npm test` — Chạy toàn bộ unit test, integration test và AI prompt/guardrail evals (`vitest run`).

> **Quy tắc Harness**: Khi một check fail, đọc hướng dẫn sửa (`Remediation`) trong log và sửa tận gốc — **KHÔNG** tắt rule, xóa test, hay nới lỏng ràng buộc kiến trúc để đi tắt.
