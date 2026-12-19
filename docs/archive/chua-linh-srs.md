---
status: archived
archived_at: 2026-12-19
superseded_by: docs/product/the-hidden-subway-srs.md
---

> [!WARNING]
> **TÀI LIỆU LỊCH SỬ (ARCHIVED / SUPERSEDED)** — Tài liệu này đã cũ và không còn là nguồn chân lý hiện hành. AI Agent **không đọc** file này trừ khi người dùng yêu cầu rõ xem lại lịch sử. Xem tài liệu hiện hành tại [docs/INDEX.md](../INDEX.md).
# SRS / PRD: Chùa Linh — Trải nghiệm hành hương 3D

**Date:** 2026-12-02
**Status:** active
**Owner:** nqcanh

---

## 1. Tổng quan & Kiến trúc
Ứng dụng web 3D nhập vai **Chùa Linh** được xây dựng bằng **Vite + TypeScript + Three.js**, tổ chức theo kiến trúc module hóa rõ ràng:
- `src/scene/` — Không gian nội thất chùa 3D (nền gạch bóng, tường đỏ son viền vàng, cột đỏ vòng vàng, trần gỗ xà ngang, đèn lồng quầng sáng, bàn thờ chính nhiều lớp, ánh sáng ACES, sương mù ấm, va chạm hình tròn).
- `src/characters/` — Nhân vật Chibi (đầu tròn hơi dẹt, thân hình chuông `LatheGeometry`, má hồng, chuỗi hạt cam, dây sash vàng, tóc búi / đầu trọc, bảng tên 2 dòng).
- `src/stations/` — 5 gian tương tác + hệ thống phát hiện khoảng cách (< 3 đơn vị):
  1. **Xin quẻ** (Bàn thờ chính — giữa, trong cùng)
  2. **Cân xương** (Bên trái)
  3. **Tarot** (Bên phải)
  4. **Cung hoàng đạo** (Bên trái phía trước)
  5. **Tử vi — Giai đoạn 2** (Bên phải phía trước — khóa, có interface mở rộng)
- `src/data/` — Dữ liệu tĩnh: `fortunes.ts`, `can-xuong.ts`, `tarot.ts`, `zodiac.ts`.
- `src/ui/` — Màn hình tạo nhân vật, HUD kính mờ + joystick ảo, modal nhập liệu từng gian, tờ giấy kết quả viền đôi + con dấu đỏ + chép kết quả, lịch sử.
- `src/utils/` — `storage.ts` (`localStorage` bọc `try/catch`), `clipboard.ts`, `reducedMotion.ts`, `types.ts` (kèm hook cho Giai đoạn 2).

## 2. Yêu cầu chức năng (Giai đoạn 1 — MVP)
- **Tạo nhân vật:** Nhập tên (tối đa 16 ký tự), chọn 1 trong 4 trang phục (*Áo dài đỏ*, *Áo vàng đầu trọc*, *Áo bà ba xanh lục*, *Áo lam*); nhân vật 3D xoay phía sau màn hình tạo và đổi màu/tóc trực tiếp; bấm **"Vào chùa"**.
- **Di chuyển & Va chạm:** Camera góc nhìn thứ ba theo sau; `WASD`/phím mũi tên trên máy tính, joystick ảo trên điện thoại; va chạm hình tròn với bàn thờ, cột, tường.
- **Xin quẻ:** 4 chủ đề × ≥ 5 quẻ (Thượng cát, Trung cát, Bình), số quẻ 1–99, hoạt ảnh ống rung + thẻ xăm trồi lên.
- **Cân xương:** Nhập năm (Can Chi 60 giá trị), tháng (1–12), ngày (1–30), giờ (12 chi) Âm lịch; tính tổng theo đơn vị nguyên *chỉ* (1 lượng = 10 chỉ), hiển thị `X lượng Y chỉ` và lời giải theo 5 mức; hoạt ảnh cán cân đung đưa rồi nghiêng.
- **Tarot:** 22 lá Ẩn chính (lá xuôi), rút 3 lá không trùng (Quá khứ, Hiện tại, Tương lai); 3 lá bài 3D vẽ bằng canvas lật lần lượt.
- **Cung hoàng đạo:** Nhập ngày/tháng dương lịch, xác định 1 trong 12 cung (ký hiệu `\uFE0E`), hành (Lửa/Đất/Khí/Nước), tính cách & lời nhắn; hoạt ảnh quả cầu thiên văn quay nhanh rồi chậm dần.
- **Tử vi (Giai đoạn 2):** Đặt gian & bảng *"Tử vi - Giai đoạn 2"*, giữ interface cắm module cho giai đoạn sau.
- **Lịch sử & Chép kết quả:** Lưu `localStorage` bọc `try/catch`, nút *"Chép kết quả"* bọc `try/catch`.

## 3. Yêu cầu phi chức năng & Giai đoạn 2
- **Bảng màu & Typography:** `#1a0c09`, `#c8372d`, `#e8b04a`, `#f3ead6`; font Georgia/serif; responsive 360px+; vùng chạm ≥ 44px; `:focus-visible`; `prefers-reduced-motion`.
- **An toàn nội dung:** Ghi chú *"Nội dung chỉ để giải trí, không thay thế lời khuyên chuyên môn."* trên mọi kết quả; giọng văn tích cực, không dọa nạt, không tư vấn y tế/tài chính/pháp lý.
- **Giai đoạn 2 (đã chuẩn bị interface):** Đổi dương→âm lịch, lập lá số Tử vi 12 cung, nhiều người chơi online + chat emoji, âm thanh + nút tắt tiếng.
