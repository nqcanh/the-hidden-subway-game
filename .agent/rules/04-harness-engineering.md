# 04 - Harness Engineering Charter

Kho mã này áp dụng mô hình **Harness Engineering**: thay vì dựa vào trí nhớ hoặc kỷ luật thủ công của con người/agent, mọi bất biến quan trọng được mã hóa thành công cụ kiểm tra tự động và tài liệu sống.

## 4 Trụ cột của Harness
1. **Context làm Bản đồ (Progressive Disclosure)**:
   - `AGENTS.md` là cửa vào ngắn gọn dẫn tới `.agent/rules/`, `.agent/workflows/` và `docs/INDEX.md`.
   - Mọi tài liệu trong `docs/` được phân loại rõ giữa *Active Source of Truth* và *Historical Archive* tại `docs/INDEX.md`.
2. **Thực thi cơ học (Mechanical Enforcement)**:
   - `scripts/check-boundaries.mjs` chặn tự động vi phạm ranh giới import, leak secret ở client, domain impure, engine 3D phụ thuộc React, và API route phình to.
   - Mỗi lỗi phải in rõ **file, dòng, rule vi phạm và hướng dẫn khắc phục (`Remediation`)** để agent có thể tự sửa ngay trong vòng lặp.
3. **Kiểm soát suy thoái tài liệu (Entropy & Doc Gardening)**:
   - `scripts/check-docs.mjs` kiểm tra link Markdown nội bộ còn sống, đối chiếu danh sách API routes / Fortune types / env vars giữa code và tài liệu chuẩn.
4. **Vòng lặp xác minh thống nhất (Unified Verification Loop)**:
   - `npm run verify` chạy tuần tự: `check:boundaries` → `check:docs` → `typecheck` → `lint` → `test`.
   - `npm run verify:full` chạy thêm `build` (`next build`).
   - CI (`.github/workflows/ci.yml`) chạy đúng các cổng chất lượng này trên mọi push/PR.

## Kim tự tháp kiểm thử (Test Pyramid)
- `tests/domain/` — Unit test thuần cho thuật toán huyền học, lịch âm và kinh tế thành phố.
- `tests/frontend/` — Unit test cho toán học 3D, lịch trình tàu điện ngầm, rig chibi, TTS splitter.
- `tests/ai/` — Guardrails & AI Prompt Evaluation Harness (xác minh cấu trúc prompt 3 phần, BR-10..BR-15, phủ đủ 7 loại bói).
- `tests/integration/` — Kiểm thử hợp đồng các Route Handlers (`/api/health`, `/api/reading`, `/api/tts`, `/api/player`, `/api/economy`) gồm cả offline fallback, auth 401, validation 400 và guardrail block.
- `tests/e2e/` — Smoke/E2E script xác minh ứng dụng chạy thật (HTTP routes + SSR/HTML + headers).

## Luật chống đi tắt (Anti-Bypass Rule)
- Agent **KHÔNG ĐƯỢC** xóa rule trong `scripts/check-boundaries.mjs`, tắt check trong `scripts/check-docs.mjs`, thêm `// eslint-disable` diện rộng, hay xóa test đang fail chỉ để làm xanh `npm run verify`.
- Nếu một quy tắc kiến trúc thực sự cần thay đổi, phải cập nhật đồng bộ: `.agent/rules/` + `scripts/check-boundaries.mjs` + `docs/harness.md` và nêu rõ lý do cho người dùng.
