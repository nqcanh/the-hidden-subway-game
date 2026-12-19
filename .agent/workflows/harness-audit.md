# Workflow: Harness & Entropy Audit (Doc Gardening)

Chạy định kỳ sau mỗi milestone hoặc trước khi release để chống suy thoái tài liệu và rò rỉ kiến trúc:

1. Chạy `npm run verify:full` để kiểm tra toàn bộ cổng chất lượng:
   - `check:boundaries` (ranh giới import, secret isolation, engine 3D purity, thin API routes)
   - `check:docs` (link nội bộ, đồng bộ API routes, fortune types, env vars)
   - `typecheck` (`tsc --noEmit`)
   - `lint`
   - `test` (unit + integration + AI evals)
   - `build` (`next build`)
2. Rà soát `docs/INDEX.md`:
   - Mọi spec/plan mới đã được liệt kê và phân loại rõ *Active* hay *Archived* chưa?
   - `docs/api-contract.md` còn khớp 100% với `src/app/api/` và `src/shared/types/api.ts` không?
3. Rà soát `.env.example` so với `src/backend/lib/` và `src/frontend/services/supabase-client.ts`.
4. Kiểm tra các quy tắc trong `.agent/rules/` xem có mẫu lỗi lặp lại nào từ PR/task gần đây cần mã hóa thêm vào `scripts/check-boundaries.mjs` hoặc `tests/ai/` không.
