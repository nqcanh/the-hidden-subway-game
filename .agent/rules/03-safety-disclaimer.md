# 03 - Safety, Privacy & Security

## 1. An toàn nội dung AI
- Mọi kết quả luận giải chỉ mang tính chất tham khảo, giải trí và chiêm nghiệm (BR-19).
- Không đưa ra lời khuyên y tế, pháp lý, tài chính mang tính khẳng định tuyệt đối; bắt buộc nhắc tham khảo chuyên gia khi phát hiện từ khóa nhạy cảm (BR-14).
- Áp dụng bộ lọc câu hỏi nhạy cảm & khủng hoảng tự hại tại `src/backend/ai/guardrails.ts` trước khi gọi Gemini (BR-13, BR-15).
- Mọi thay đổi trong `guardrails.ts` hoặc `prompts/` bắt buộc đi kèm cập nhật test trong `tests/ai/`.

## 2. Bảo mật bí mật & dữ liệu người dùng
- Bí mật máy chủ (`GEMINI_API_KEY`, `SUPABASE_SERVICE_ROLE_KEY`) chỉ được phép đọc trong `src/backend/lib/env.ts` và `src/backend/lib/supabase.ts` (BR-18).
- Không commit file `.env` hoặc `.env.local` chứa key thật; chỉ cập nhật tên biến mẫu ở `.env.example`.
- Không ghi log nội dung câu hỏi người dùng hay thông tin ngày giờ sinh thô ra server console (BR-22).
- Mọi bảng Supabase lưu dữ liệu người chơi phải bật RLS và kiểm tra quyền sở hữu ở tầng DB (`supabase/migrations/`) song song với xác thực token phía API route (BR-28).
