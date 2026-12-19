# API Contract

Định nghĩa kiểu request/response dùng chung tại `src/shared/types/api.ts` và `src/shared/types/game.ts`.

## POST /api/reading
- Route handler (`src/app/api/reading/route.ts`) uỷ quyền cho `src/backend/services/reading.service.ts`.
- Body: `{ "type": "can-xuong" | "zodiac" | "tarot" | "tu-vi" | "bat-tu" | "than-so-hoc" | "xin-que", "input": {...}, "question"?: string, "locale"?: string, "followUpContext"?: {...} }`
  - `can-xuong`: `input = { y, m, d, hour: number | null }` (dương lịch, `hour` 0–23)
  - `zodiac`:
    - Xem cung: `input = { m, d, period: "day" | "week" | "month" }`
    - Hợp cung: `input = { mode: "compatibility", signA: string, signB: string }`
  - `tarot`: `input = { spread: "single" | "three" | "celtic", selectedIndices?: number[] }`
  - `tu-vi`: `input = { name, gender: "nam" | "nu", y, m, d, hour: number | null, topic: "tong-quan" | "su-nghiep" | "tinh-duyen" | "tai-loc", targetYear?: number }`
  - `bat-tu`: `input = { y, m, d, hour: number | null }`
  - `than-so-hoc`: `input = { y, m, d, fullName?: string, targetYear?: number }`
  - `xin-que`: `input = { topic?: "tinh-duyen" | "su-nghiep" | "tai-loc" | "suc-khoe" }`
- Response `200`: `text/plain; charset=utf-8` stream. Header `x-computed` = `encodeURIComponent(JSON.stringify(computed))`.
- Câu hỏi bị guardrail chặn: `200` + header `x-blocked: 1`, body là lời hỗ trợ/từ chối an toàn.
- Lỗi: JSON `{ "error": "thông báo thân thiện" }` với mã `400` / `429` / `503`.

## POST /api/tts
- Route handler (`src/app/api/tts/route.ts`) uỷ quyền cho `src/backend/services/reading.service.ts`.
- Body: `{ "text": string, "voice"?: "male" | "female", "locale"?: string }`.
- Hiện trả về `501` JSON (ứng dụng dùng Web Speech API phía client); trả `400` khi payload không phải JSON hợp lệ.

## GET /api/health
- Route handler (`src/app/api/health/route.ts`) uỷ quyền cho `getHealthStatus()`.
- Trả về `200` JSON `{ "status": "ok", "timestamp": string }`.

## GET & PATCH /api/player
- Route handler (`src/app/api/player/route.ts`) uỷ quyền cho `src/backend/services/economy.service.ts` và xác thực qua `src/backend/lib/supabase.ts`.
- Offline fallback (chưa cấu hình Supabase): trả `200` `{ "offline": true }` (BR-27).
- Online mode: yêu cầu header `Authorization: Bearer <token>`, trả `401` nếu thiếu/không hợp lệ (BR-28).
  - `GET`: trả `{ "offline": false, "player": {...}, "inventory": [...] }`.
  - `PATCH`: Body `{ "display_name"?: string, "customization"?: Record<string, unknown> }` (`display_name` giới hạn tối đa 16 ký tự), trả `{ "offline": false, "player": {...} }`.

## POST /api/economy
- Route handler (`src/app/api/economy/route.ts`) uỷ quyền cho `purchaseCityItem` / `completeCityJob` trong `src/backend/services/economy.service.ts`.
- Offline fallback (chưa cấu hình Supabase): trả `200` `{ "offline": true }` (BR-27).
- Online mode: yêu cầu `Authorization: Bearer <token>`, trả `401` nếu không hợp lệ (BR-28).
  - `{ "action": "buy", "itemId": string }`: `200` khi thành công, `400` khi không đủ Xu / vật phẩm không hợp lệ / đã sở hữu wearable.
  - `{ "action": "job", "jobId": "delivery" | "barista" }`: `200` khi thành công, `429` khi chưa hết cooldown.
  - Action không hợp lệ: `400` `{ "ok": false, "error": "Invalid action" }`.
