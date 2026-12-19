---
status: archived
archived_at: 2026-12-19
superseded_by: STATUS.md
---

> [!WARNING]
> **TÀI LIỆU LỊCH SỬ (ARCHIVED / SUPERSEDED)** — Tài liệu này đã cũ và không còn là nguồn chân lý hiện hành. AI Agent **không đọc** file này trừ khi người dùng yêu cầu rõ xem lại lịch sử. Xem tài liệu hiện hành tại [docs/INDEX.md](../INDEX.md).
# Báo Cáo Quá Trình Phát Triển — Fortune App (Chùa Linh 3D)

> Xem mục lục tài liệu chuẩn hiện hành tại [docs/INDEX.md](../INDEX.md), [SRS The Hidden Subway](../product/the-hidden-subway-srs.md), [SRS Chùa Linh](./chua-linh-srs.md) và [Bảng Nghiệm Thu MVP](../qa/mvp-acceptance.md).

## 1. Tóm tắt quá trình thực hiện

Dự án `fortune-app` được xây dựng trên nền **Next.js 15 (App Router) + TypeScript** theo lộ trình chuẩn hóa ngữ cảnh → tách tầng kiến trúc → viết test trước → hiện thực domain → tích hợp Gemini streaming → hoàn thiện UI & TTS.

### Các giai đoạn đã hoàn thành
1. **Chuẩn hóa ngữ cảnh & luật cho Antigravity**:
   - Cập nhật `AGENTS.md`, `.agent/rules/00-architecture.md` → `03-safety-disclaimer.md` và `docs/user-stories.md` với đủ **25 Business Rules (BR-01 → BR-25)** và **25 User Stories (US-01 → US-25)**.
2. **Tách biệt Frontend – Backend – Shared – App Router**:
   - `src/frontend/`: Toàn bộ UI (`pages/`, `components/`), hooks (`useReadingStream`, `useSpeech`), client API (`services/api-client.ts`), TTS (`sentence-splitter.ts`, `clean-text.ts`) và lưu trữ lịch sử mã hóa cục bộ (`lib/history.ts`).
   - `src/backend/`: Toàn bộ xử lý phía server gồm `domain/` (tính toán thuần), `data/` (bảng trọng lượng cân xương), `ai/` (Gemini client, prompts, guardrails), `services/` (`reading.service.ts`), và `lib/` (`env.ts`, `rate-limit.ts`).
   - `src/shared/`: Hợp đồng DTO (`types/api.ts`) và hằng số dùng chung (`constants/fortune.ts`).
   - `src/app/`: Chỉ giữ vai trò định tuyến mỏng (UI pages render `@/frontend/pages`; API routes uỷ quyền cho `@/backend/services/`).
   - Thiết lập `scripts/check-boundaries.mjs` (`npm run check:boundaries`) để chặn tự động mọi import vi phạm ranh giới FE/BE/Domain.
3. **Hiện thực Backend Domain & Kiểm thử (Test-First)**:
   - Quy đổi Dương lịch → Âm lịch Việt Nam (UTC+7), Can Chi, 12 canh giờ (`src/backend/domain/calendar/lunar.ts`).
   - **6 bộ tính toán thuần**:
     - `can-xuong`: Tính trọng lượng năm/tháng/ngày/giờ từ `src/backend/data/can-xuong.ts`, hỗ trợ thiếu giờ sinh.
     - `tarot`: Bộ 78 lá chuẩn, xáo bằng `crypto.getRandomValues`, không trùng lá, hỗ trợ 1 lá / 3 lá / Celtic Cross (10 lá) và tự chọn lá úp.
     - `zodiac`: Xác định 12 cung theo ngày dương lịch (xử lý giáp ranh) và tính độ hòa hợp giữa 2 cung.
     - `tu-vi`: Lập lá số 12 cung (Mệnh, Thân, Cục Ngũ hành, 14 chính tinh cơ bản, cung Lưu niên theo năm xem hạn).
     - `bat-tu`: Lập Tứ trụ (Năm, Tháng, Ngày, Giờ), xác định Nhật chủ và thống kê Ngũ hành.
     - `than-so-hoc`: Tính Số chủ đạo (giữ số bậc thầy 11/22/33), Số ngày sinh, Số thái độ, Năm cá nhân và Số định mệnh theo tên.
4. **Tích hợp AI Gemini Streaming & Guardrails**:
   - `src/backend/ai/guardrails.ts`: Chặn câu hỏi tự hại/khủng hoảng tâm lý (trả lời hỗ trợ kèm số 115) và chủ đề bị cấm (lô đề, cái chết...).
   - `src/backend/ai/prompts/`: Ghép Prompt 3 phần (`BASE_SYSTEM_PROMPT` + dữ liệu JSON đã tính + câu hỏi/ngữ cảnh hỏi tiếp).
   - `src/backend/ai/gemini-client.ts`: Gọi `@google/genai` theo luồng với model `gemini-3.5-flash-lite` (đã kiểm chứng thực tế qua API vì `gemini-2.5-flash` đã ngừng cấp cho người dùng mới), retry tối đa 2 lần và timeout 25 giây.
5. **Hoàn thiện UI Responsive & Text-to-Speech (TTS)**:
   - Giao diện đầy đủ cho Trang chủ, 6 trang xem bói, trang Lịch sử (`/history`), hỗ trợ light/dark mode và màn hình di động.
   - Hiển thị kết quả tính toán trực quan (bảng Cân xương, lưới Tử vi 12 cung, thẻ bài Tarot lật 3D + chọn bài úp, Tứ trụ, Thần số học) trước hoặc song song với luồng luận giải.
   - Bộ điều khiển TTS (`useSpeech`): đọc theo từng câu hoàn chỉnh đã làm sạch Markdown/emoji, **tô sáng câu đang đọc**, có nút Nghe đọc / Tạm dừng / Tiếp tục / Tua lại 1 câu / Dừng đọc, đổi tốc độ và chọn giọng đọc khả dụng.
   - Hỗ trợ **Hỏi tiếp** ngay trên kết quả vừa xem, **Chia sẻ** (sao chép nội dung), và **Lịch sử cục bộ có mã hóa** kèm nút xóa từng mục hoặc xóa toàn bộ.

---

## 2. Main Flow (Luồng xử lý chính)

```mermaid
flowchart LR
  U["Form nhập (Frontend)"] -->|"POST /api/reading"| API["Route Handler (src/app/api/reading)"]
  API --> RL["Rate Limit theo IP (rate-limit.ts)"]
  RL --> GR["Guardrails (checkQuestion)"]
  GR -->|"Chặn tự hại / cấm"| BLK["Stream lời hỗ trợ (x-blocked: 1)"]
  GR -->|"Hợp lệ"| DOM["Domain thuần tính toán (backend/domain/)"]
  DOM --> PRM["Build Prompt 3 phần (System + JSON + Question)"]
  PRM --> GEM["Gemini Stream (gemini-3.5-flash-lite, retry <= 2)"]
  GEM -->|"Header x-computed + Text Stream"| FE["useReadingStream (Frontend)"]
  FE --> UI["Hiển thị lá số/bảng kết quả + chữ theo luồng"]
  FE --> SPL["takeSentences + cleanForSpeech"]
  SPL -->|"Chỉ chạy sau thao tác bấm Nghe"| TTS["Web Speech API + Tô sáng câu đang đọc"]
```

---

## 3. Các Business Rule tiêu biểu đã áp dụng

| Mã BR | Nội dung cốt lõi | Nơi thực thi trong code |
| :--- | :--- | :--- |
| **BR-01, BR-09** | Mọi số liệu (cân xương, lá số 12 cung, cung hoàng đạo, tứ trụ, thần số, lá bài) do `domain/` tính tất định; AI không tự tính. | `src/backend/domain/**`, `src/backend/services/reading.service.ts` |
| **BR-02, BR-03** | Tự quy đổi dương → âm lịch & Can Chi; thiếu giờ sinh vẫn cho xem nhưng ghi rõ độ chính xác giảm. | `src/backend/domain/calendar/lunar.ts`, `can-xuong/`, `tu-vi/`, `bat-tu/` |
| **BR-05** | Tử vi hiển thị lá số 12 cung rõ ràng để đối chiếu với lời luận giải. | `src/frontend/components/reading/TuViChart.tsx` |
| **BR-06, BR-07** | Tarot xáo bằng `crypto.getRandomValues`, có xuôi/ngược và không trùng lá trong một lượt trải. | `src/backend/domain/tarot/index.ts` |
| **BR-08** | Cung hoàng đạo xử lý chuẩn các ngày giáp ranh cung. | `src/backend/domain/zodiac/index.ts` |
| **BR-10, BR-11, BR-12** | Prompt 3 phần; AI chỉ diễn giải dữ liệu JSON đã tính với giọng văn ấm áp, gợi mở. | `src/backend/ai/prompts/base.system.ts`, `index.ts` |
| **BR-13, BR-14, BR-15** | Chặn lô đề/dự đoán cái chết; nhắc tham khảo chuyên gia (y tế/tài chính/pháp lý); dừng bói và hiện đường dây hỗ trợ 115 khi có dấu hiệu tự hại. | `src/backend/ai/guardrails.ts` |
| **BR-17** | Gemini lỗi/quá hạn: thử lại tối đa 2 lần rồi báo lỗi thân thiện kèm nút thử lại. | `src/backend/ai/gemini-client.ts`, `ReadingClient.tsx` |
| **BR-18, BR-20, BR-22** | `GEMINI_API_KEY` chỉ nằm ở server; giới hạn lượt theo IP/ngày; không log nội dung câu hỏi nhạy cảm. | `src/backend/lib/env.ts`, `rate-limit.ts`, `reading.service.ts` |
| **BR-19** | Mọi trang kết quả đều hiển thị disclaimer giải trí và tham khảo. | `src/frontend/components/reading/Disclaimer.tsx` |
| **BR-21** | Dữ liệu lịch sử lưu cục bộ có mã hóa và cho phép xóa toàn bộ bất cứ lúc nào. | `src/frontend/lib/history.ts`, `HistoryClient.tsx` |
| **BR-23, BR-24, BR-25** | Streaming văn bản, tách câu hoàn chỉnh & làm sạch Markdown/emoji trước khi đọc; không tự phát âm thanh trước thao tác người dùng; luôn có Dừng/Tiếp tục/Tua lại/Tốc độ. | `src/frontend/tts/*`, `src/frontend/hooks/useSpeech.ts` |

---

## 4. Kết quả kiểm chứng sau khi hoàn thiện

- `npm run check:boundaries`: Đạt (`All frontend/backend/domain boundaries passed.`).
- `npm run typecheck`: Đạt (không lỗi TypeScript).
- `npm test`: **7/7 file test, 40/40 test cases đạt** (`tests/domain/*`, `tests/ai/*`, `tests/frontend/*`).
- `npm run build`: Biên dịch Next.js production thành công cho toàn bộ 13 route tĩnh & API routes.
- Smoke test server thực tế (`next start`):
  - `GET /api/health` → `200 OK` (`{"status":"ok",...}`).
  - `GET /` → `200 OK`.
  - `POST /api/reading` (câu hỏi khủng hoảng) → `200 OK` với header `x-blocked: 1` và thông điệp hỗ trợ.
  - `POST /api/reading` (`can-xuong`) → `200 OK` với header `x-computed` và stream phản hồi tiếng Việt thực từ Gemini (`gemini-3.5-flash-lite`).

---

## 5. Việc cần làm trước khi phát hành Production
1. Đối chiếu bảng trọng lượng và bổ sung đầy đủ bài thơ `POEMS` trong `src/backend/data/can-xuong.ts` từ nguồn uy tín kèm test đáp án chuẩn (BR-04).
2. Thu hồi API key đã từng chia sẻ qua chat và thay bằng key mới trong `.env.local` / biến môi trường server.
3. Thay bộ đếm `rate-limit.ts` trong bộ nhớ bằng Redis/Upstash khi deploy nhiều instance.
4. Bổ sung đăng nhập Google + cơ sở dữ liệu nếu muốn đồng bộ lịch sử người dùng qua nhiều thiết bị (US-03).
