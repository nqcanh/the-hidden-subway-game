# 00 - Architecture Rules

Dự án `the-hidden-subway-game` tách bạch rõ 5 tầng trong Next.js App Router:

## 1. `src/app/` — Lớp định tuyến mỏng (Thin Routing Layer)
- `src/app/(public)/`, `src/app/history/`, `src/app/layout.tsx`, `src/app/not-found.tsx`:
  - Chỉ render page/layout components từ `src/frontend/`.
  - **Cấm** import `@/backend/*`.
- `src/app/api/`:
  - Route Handlers mỏng (`/api/health`, `/api/reading`, `/api/tts`, `/api/player`, `/api/economy`).
  - Nhận request, parse payload, xác thực Bearer token qua `@/backend/lib/supabase` (nếu cần), rồi uỷ quyền cho `@/backend/services/`.
  - **Cấm** import `@/frontend/*`, `react`, `three`, và **cấm** import trực tiếp `@/backend/domain/*` hoặc `@/backend/ai/*` (phải đi qua `services/`).

## 2. `src/frontend/` — Tầng giao diện & Engine 3D Client-Side
- `pages/`, `components/`, `hooks/`, `services/` (`api-client.ts`, `realtime.ts`, `supabase-client.ts`), `tts/`, `lib/`.
- **`src/frontend/game/`** (Engine 3D Three.js: `templeScene`, `exteriorScene`, `chibiCharacter`, `cameraController`, `movement`, `npcManager`, `remotePlayerManager`, `stations/`, `zones/`):
  - Phải độc lập với UI framework để có thể unit test phần toán học/lịch trình trong Node.
  - **Cấm** import `react`, `react-dom`, `next/*`, `@/frontend/components/*`, hay `@/backend/*`.
- Toàn bộ `src/frontend/`:
  - **Cấm** import `@/backend/*`, `@google/genai`.
  - **Cấm** truy cập biến môi trường bí mật (`GEMINI_API_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, hoặc bất kỳ `process.env.*` nào không bắt đầu bằng `NEXT_PUBLIC_` ngoại trừ `NODE_ENV`).

## 3. `src/backend/` — Tầng xử lý phía Server
- `domain/`: Logic tính toán thuần túy (`tu-vi`, `can-xuong`, `tarot`, `zodiac`, `bat-tu`, `numerology`, `xin-que`, `calendar`, `economy`).
  - **Cấm** import `@/backend/ai/*`, `@/backend/lib/*`, `@google/genai`, `@supabase/supabase-js`, `next/*`, `fetch()`, hay đọc `process.env`.
- `data/`: Dữ liệu tĩnh phục vụ tính toán domain (`can-xuong.ts`, `tu-vi.ts`, `xin-que.ts`).
- `ai/`: Gemini client, prompts, guardrails, stream parser.
- `services/`: Lớp điều phối ghép `domain/` + `ai/` + `guardrails` + `lib/` (`reading.service.ts`, `economy.service.ts`).
- `lib/`: Tiện ích hạ tầng server duy nhất được phép đọc `process.env` bí mật (`env.ts`, `rate-limit.ts`, `supabase.ts`).
- Toàn bộ `src/backend/`: **Cấm** import `@/frontend/*`, `react`, `react-dom`, `three`.

## 4. `src/shared/` — Hợp đồng dữ liệu dùng chung
- `types/` (`api.ts`, `game.ts`), `constants/` (`fortune.ts`).
- Thuần TypeScript, **cấm** import `@/frontend/*`, `@/backend/*`, `next/*`, `react`, `three`, `@google/genai`, `@supabase/supabase-js`.

## 5. `supabase/` — Cơ sở dữ liệu & RLS
- Migration SQL nằm tại `supabase/migrations/`.
- Mọi bảng chứa dữ liệu người chơi (`players`, `inventory_items`, `job_logs`) phải bật Row Level Security (RLS).

> Toàn bộ các ranh giới import và secret ở trên được thực thi tự động bằng `npm run check:boundaries`.
