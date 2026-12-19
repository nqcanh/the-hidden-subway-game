# Project Status (Cập nhật: 2026-12-19)

> **Quy tắc file này**: Ảnh chụp tiến độ hiện hành (**giữ ≤ 80 dòng**). Chỉ ghi đè trạng thái mới, không viết thành changelog dài — lịch sử chi tiết đã có `git log`.

## Đang làm dở (In Progress)
- [ ] **Chốt & commit đợt nâng cấp Harness Engineering**: Working tree hiện đang có các thay đổi chưa commit (`scripts/verify.mjs`, `scripts/check-docs.mjs`, `scripts/lint.mjs`, `scripts/smoke-e2e.mjs`, `.github/`, `.githooks/`, `docs/INDEX.md`, `docs/harness.md`, `.agent/rules/04-harness-engineering.md`, `tests/integration/`, `tests/ai/prompt-evals.test.ts`).

## Vừa xong gần nhất (giữ tối đa 5 mục)
- [x] Đóng gói Docker (`Dockerfile`, `docker-compose.yml`, `.dockerignore`) + launcher 1-click [Play-Game.bat](Play-Game.bat) tự bật Docker và mở `http://localhost:3000`.
- [x] Thiết lập skill `doc-lifecycle` (`.agent/skills/doc-lifecycle/SKILL.md`), luật cấm AI đọc `docs/archive/` trong [AGENTS.md](AGENTS.md), dọn toàn bộ 8 tài liệu cũ vào `docs/archive/` và thêm check tự động trong `scripts/check-docs.mjs`.
- [x] Thiết lập `STATUS.md` và quy tắc bàn giao phiên trong [AGENTS.md](AGENTS.md) / [docs/INDEX.md](docs/INDEX.md).
- [x] Nâng cấp Harness Engineering: boundary checks, doc hygiene, CI workflow, integration tests & AI prompt evals *(chưa commit)*.
- [x] `d37553c` — Thêm Supabase multiplayer realtime và persistent city economy.

## Bước tiếp theo (Next Up)
1. Kiểm tra lại `git status` và commit đợt nâng cấp Harness Engineering + `STATUS.md`.
2. Chạy `npm run verify:full` (gồm cả `next build`) trước khi push/mở PR.
3. Chọn hạng mục gameplay/UI tiếp theo trong [docs/product/the-hidden-subway-srs.md](docs/product/the-hidden-subway-srs.md).

## Đang vướng / Quyết định mở (Blockers)
- Không có blocker kỹ thuật. Lưu ý working tree đang có nhiều file mới/sửa chưa commit từ đợt Harness Engineering.

## Trạng thái Verification gần nhất
- `npm run verify`: PASS (2026-12-19)
