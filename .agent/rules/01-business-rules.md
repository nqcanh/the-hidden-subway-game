# 01 - Business Rules (31 BR)

## Luồng xử lý chính
- **Luồng Huyền học & AI**:
```
Form / Quầy 3D → /api/reading → domain/ tính kết quả → buildPrompt
→ Gemini (stream) → SSE/Text stream (kèm x-computed) → Client hiển thị từng chữ
→ sentence-splitter → speech-queue → TTS đọc từng câu
```
- **Luồng Nhập vai Thành phố 3D & Kinh tế**:
```
Zone 3D (Heritage / Subway / Downtown) → Client HUD / Services
→ Supabase Realtime (Presence/Broadcast) + /api/player & /api/economy
→ backend/domain/economy/ kiểm tra luật → Supabase Postgres (hoặc Offline fallback)
```

## Nhóm A: Dữ liệu & tính toán Huyền học
- **BR-01**: Mọi kết quả số liệu (trọng lượng xương, lá số, cung hoàng đạo, lá bài, số quẻ) phải do code trong `src/backend/domain/` tính, AI không được tự tính.
- **BR-02**: Ngày sinh nhập theo dương lịch, hệ thống tự quy đổi sang âm lịch và Can Chi.
- **BR-03**: Giờ sinh chia 12 canh giờ. Nếu không biết giờ sinh, vẫn cho xem nhưng ghi rõ độ chính xác bị giảm.
- **BR-04**: Cân xương dùng bảng trọng lượng chuẩn (năm, tháng, ngày, giờ) lưu ở `src/backend/data/`, có test với các trường hợp đã biết đáp án.
- **BR-05**: Tử vi phải hiển thị lá số 12 cung (trả qua header `x-computed`) trước khi hiện lời luận giải.
- **BR-06**: Tarot xáo bài bằng nguồn ngẫu nhiên mật mã (`crypto.getRandomValues`), mỗi lá có thể xuôi hoặc ngược.
- **BR-07**: Một lần trải bài không được lặp lá bài.
- **BR-08**: Cung hoàng đạo xác định theo ngày sinh dương lịch, xử lý đúng ngày giáp ranh cung.
- **BR-09**: Cùng một đầu vào (ngày giờ sinh, loại bói) phải cho cùng kết quả tính toán. Riêng tarot và xin quẻ là ngẫu nhiên theo mỗi lượt rút (hoặc theo seed/chỉ số chọn).

## Nhóm B: AI & Prompt
- **BR-10**: Prompt gồm 3 phần: system (persona và giới hạn), dữ liệu đã tính (JSON), câu hỏi người dùng.
- **BR-11**: AI chỉ diễn giải dữ liệu được cung cấp, không thêm sao, lá bài hay số liệu ngoài dữ liệu đó.
- **BR-12**: Giọng văn: ấm áp, tích cực, mang tính gợi mở, tránh phán quyết tuyệt đối ("chắc chắn sẽ…").
- **BR-13**: Cấm AI dự đoán cái chết, bệnh nặng cụ thể, kết quả kiện tụng, đầu tư, hay số lô đề.
- **BR-14**: Câu hỏi về sức khỏe, tài chính, pháp lý phải kèm lời nhắc tham khảo chuyên gia.
- **BR-15**: Câu hỏi có dấu hiệu tự hại hoặc khủng hoảng tâm lý: ngừng bói, trả header `x-blocked: 1`, hiển thị lời hỗ trợ và thông tin đường dây trợ giúp (115).
- **BR-16**: Phản hồi mặc định tiếng Việt, có thể đổi sang ngôn ngữ khác theo cài đặt (`locale`).
- **BR-17**: Gemini lỗi hoặc quá thời gian: thử lại tối đa 2 lần rồi hiển thị thông báo thân thiện, không để lộ lỗi kỹ thuật.

## Nhóm C: Bảo mật & Pháp lý
- **BR-18**: `GEMINI_API_KEY` và `SUPABASE_SERVICE_ROLE_KEY` chỉ dùng phía server trong `src/backend/lib/`. Client không bao giờ gọi trực tiếp Gemini hay giữ service role key.
- **BR-19**: Mọi trang kết quả phải có disclaimer (`DISCLAIMER_TEXT`): "Nội dung mang tính giải trí và tham khảo...".
- **BR-20**: Giới hạn tần suất: giới hạn lượt đọc `/api/reading` theo IP mỗi ngày (`src/backend/lib/rate-limit.ts`).
- **BR-21**: Dữ liệu ngày giờ sinh là dữ liệu cá nhân: mã hóa khi lưu cục bộ, cho phép xóa toàn bộ lịch sử bất cứ lúc nào.
- **BR-22**: Không ghi log nội dung câu hỏi nhạy cảm ở dạng văn bản thô.

## Nhóm D: Hiển thị & TTS
- **BR-23**: Text hiển thị theo luồng (stream), tốc độ hiển thị đồng bộ tương đối với tốc độ đọc.
- **BR-24**: TTS đọc theo từng câu hoàn chỉnh, không đọc ký tự Markdown, emoji hay ký hiệu kỹ thuật.
- **BR-25**: Người dùng luôn có nút Dừng/Tiếp tục, chỉnh tốc độ và tắt tiếng. Không tự phát âm thanh trước khi có thao tác từ người dùng (tránh lỗi autoplay).

## Nhóm E: Thành phố 3D, Kinh tế & Multiplayer
- **BR-26**: Quy tắc mua vật phẩm và thưởng/cooldown công việc phải được kiểm tra thuần trong `src/backend/domain/economy/` và có unit test; server không tin số dư do client gửi lên.
- **BR-27**: Chế độ Offline Fallback: khi chưa cấu hình đủ biến Supabase, `/api/player` và `/api/economy` phải trả về `{ offline: true }` (HTTP 200) để game vẫn chơi được cục bộ.
- **BR-28**: Mọi ghi dữ liệu người chơi (`/api/player`, `/api/economy`) khi bật Supabase bắt buộc xác thực Bearer token qua `verifySupabaseUser`; trả `401` nếu không hợp lệ.
- **BR-29**: Lịch trình tàu điện ngầm (`subwaySchedule.ts`), toán học di chuyển/camera (`movement.ts`) và cấu trúc rig nhân vật (`chibiCharacter.ts`) phải kiểm thử được bằng Vitest trong Node.
- **BR-30**: Tôn trọng `prefers-reduced-motion` (`reducedMotion.ts`) và giữ điều khiển tương đối theo camera mượt trên cả PC (WASD) và Mobile (Joystick).
- **BR-31**: Toàn bộ các loại bói khai báo trong `ALL_FORTUNE_TYPES` (`src/shared/constants/fortune.ts`) phải có đủ ánh xạ trong `src/backend/domain/index.ts` và `src/backend/ai/prompts/index.ts`.
