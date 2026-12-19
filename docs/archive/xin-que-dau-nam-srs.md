---
status: archived
archived_at: 2026-12-19
superseded_by: docs/product/the-hidden-subway-srs.md
---

> [!WARNING]
> **TÀI LIỆU LỊCH SỬ (ARCHIVED / SUPERSEDED)** — Tài liệu này đã cũ và không còn là nguồn chân lý hiện hành. AI Agent **không đọc** file này trừ khi người dùng yêu cầu rõ xem lại lịch sử. Xem tài liệu hiện hành tại [docs/INDEX.md](../INDEX.md).
.

# SRS / PRD: Xin quẻ đầu năm (3D)

**Date:** 2026-12-02
**Status:** draft
**Owner:** nqcanh
**Source:** [user_story.md](../../user_story.md)

---

## 1. Problem

Người dùng muốn trải nghiệm hoạt động xin quẻ đầu năm mang không khí lễ hội truyền thống ngay trên trình duyệt (máy tính và điện thoại), nhưng các trang xin xăm hiện có thường chỉ là form tĩnh 2D thiếu cảm giác nhập vai không gian đền chùa và tương tác lắc ống xăm.

## 2. Target User

- **Khách tham quan / người dùng giải trí** trên trình duyệt desktop và mobile muốn nhập vai nhân vật 3D, dạo sân đền ban đêm, lắc ống xăm theo chủ đề quan tâm và lưu/xem lại lời quẻ.

## 3. Success Metrics

| Metric                                                                              | Baseline                    | Target                                                      |
| ----------------------------------------------------------------------------------- | --------------------------- | ----------------------------------------------------------- |
| Tỷ lệ hoàn thành luồng xin quẻ (Vào đền → Lắc ống xăm → Xem lá quẻ) | unknown — instrument first | ≥ 75% phiên truy cập                                     |
| Tỷ lệ tải/lưu ảnh lá quẻ hoặc xem lại lịch sử                            | unknown — instrument first | ≥ 30% phiên có quẻ                                      |
| Khả năng chạy mượt trên mobile & desktop không vỡ layout                    | unknown — instrument first | 0 lỗi layout / console error trên viewport 375px & 1280px |

---

## 4. MVP Scope — Core Journey

**Core Journey:** Tạo nhân vật (nhập tên + chọn 1 trong 4 trang phục) → Bấm **"Vào đền"** → Di chuyển 3D trong sân đền (WASD/mũi tên hoặc joystick ảo) đến bàn thờ có ống xăm (khoảng cách < 2m) → Chọn chủ đề → Bấm **"Lắc ống xăm"** → Xem hoạt ảnh lắc & thẻ xăm rơi ra → Đọc lá quẻ (có thể **"Xin lại"** hoặc **"Lưu ảnh quẻ"**) → Xem lại trong **Lịch sử quẻ**.

### US1: Tạo nhân vật (`P0` · `size:S`)

**Story:** Là khách hàng, tôi muốn chọn tên và hình dạng nhân vật (áo dài, áo tứ thân, trang phục hiện đại), để tôi cảm thấy mình đang nhập vai.

**Acceptance criteria:**

- [ ] Hiển thị màn hình tạo nhân vật trước khi vào cảnh 3D.
- [ ] Cho phép nhập tên hiển thị (có giá trị mặc định/validate không để trống hoặc xử lý tên mặc định).
- [ ] Cho phép chọn ít nhất 4 trang phục khác màu/hình khối đơn giản (ví dụ: Áo dài đỏ, Áo dài vàng, Áo tứ thân, Trang phục hiện đại).
- [ ] Bấm nút **"Vào đền"** để đóng màn hình tạo nhân vật và bắt đầu điều khiển nhân vật trong sân đền.
- [ ] Tên nhân vật hiển thị rõ trên đầu nhân vật trong không gian 3D.

### US2: Di chuyển trong không gian 3D (`P0` · `size:M`)

**Story:** Là khách hàng, tôi muốn điều khiển nhân vật đi lại trong sân đền, để tôi tự khám phá và tìm đến nơi xin quẻ.

**Acceptance criteria:**

- [ ] Cảnh 3D sân đền gồm: nền đất, cổng đền, 2 cây đèn lồng, bàn thờ có ống xăm, ánh sáng ấm ban đêm.
- [ ] Máy tính: di chuyển nhân vật bằng phím `WASD` hoặc phím mũi tên.
- [ ] Điện thoại / màn hình cảm ứng: hiển thị joystick ảo trên màn hình để điều khiển di chuyển.
- [ ] Camera góc nhìn thứ ba đi theo sau nhân vật mượt mà.
- [ ] Có xử lý va chạm (collision) với tường/cổng/đèn lồng/bàn thờ để nhân vật không đi xuyên vật cản.

### US3: Đến gần ống xăm và xin quẻ (`P0` · `size:M`)

**Story:** Là khách hàng, tôi muốn đi đến bàn ống xăm và tương tác, để tôi có cảm giác thật khi xin quẻ.

**Acceptance criteria:**

- [ ] Khi khoảng cách giữa nhân vật và ống xăm nhỏ hơn 2 mét trong cảnh 3D, hiển thị nút **"Lắc ống xăm"**.
- [ ] Khi rời khỏi vùng < 2 mét, ẩn nút **"Lắc ống xăm"**.
- [ ] Khi bấm **"Lắc ống xăm"** (sau khi chọn chủ đề), chạy hoạt ảnh nhân vật cúi/quỳ và lắc, ống xăm rung, và một thẻ xăm bay/rơi ra.
- [ ] Tôn trọng `prefers-reduced-motion`: giảm hoặc bỏ chuyển động rung/bay mạnh khi người dùng bật chế độ giảm chuyển động.
- [ ] Mỗi lần xin chọn ngẫu nhiên một quẻ trong chủ đề đã chọn.

### US4: Chọn chủ đề cầu xin (`P0` · `size:S`)

**Story:** Là khách hàng, tôi muốn chọn chủ đề (tình duyên, sự nghiệp, tài lộc, sức khỏe) trước khi lắc, để lời quẻ đúng điều tôi quan tâm.

**Acceptance criteria:**

- [ ] Cho phép chọn 1 trong 4 chủ đề: **Tình duyên**, **Sự nghiệp**, **Tài lộc**, **Sức khỏe** trước khi lắc.
- [ ] Mỗi chủ đề có sẵn ít nhất **5 quẻ** viết bằng tiếng Việt (vượt mức tối thiểu 3 quẻ trong US4 để đáp ứng yêu cầu nội dung), phân bổ các mức **Thượng cát**, **Trung cát**, **Bình**.
- [ ] Nội dung quẻ giọng nhẹ nhàng, tích cực, không đưa lời khuyên y tế, tài chính hay pháp lý cụ thể.

### US5: Đọc lời quẻ (`P0` · `size:M`)

**Story:** Là khách hàng, tôi muốn xem lá quẻ gồm tiêu đề, mức độ và lời giải, để tôi hiểu ý nghĩa.

**Acceptance criteria:**

- [ ] Modal/tấm lá quẻ hiển thị đầy đủ: số quẻ, tên quẻ, mức độ (`Thượng cát` / `Trung cát` / `Bình`), lời giải 2–3 câu, số may mắn, màu hợp/may mắn.
- [ ] Hiển thị rõ dòng ghi chú **"Chỉ để giải trí"**.
- [ ] Có nút **"Xin lại"** để đóng lá quẻ và thực hiện xin quẻ mới.
- [ ] Có nút **"Lưu ảnh quẻ"** xuất ảnh lá quẻ (PNG qua Canvas 2D thuần, không dùng thư viện ngoài) để người dùng tải về/chia sẻ.

### US6: Lịch sử quẻ (`P0` · `size:S`)

**Story:** Là khách hàng, tôi muốn xem lại các quẻ đã xin, để tôi nhớ lại lời nhắn.

**Acceptance criteria:**

- [ ] Lưu danh sách các quẻ đã xin theo ngày vào `localStorage` của trình duyệt.
- [ ] Có xử lý fallback an toàn (try/catch + in-memory fallback) khi `localStorage` bị chặn hoặc không khả dụng.
- [ ] Có giao diện mở xem lại danh sách lịch sử quẻ đã xin (hiển thị ngày/giờ, chủ đề, số quẻ, tên quẻ, mức độ).

---

## 5. Non-Functional & UI/UX Requirements

- **Kiến trúc kỹ thuật:** Một file HTML duy nhất (`index.html`), chỉ sử dụng thư viện ngoài **Three.js** (không dùng thêm thư viện UI/CSS/capture ngoài).
- **Ngôn ngữ & Responsive:** Toàn bộ giao diện tiếng Việt, hoạt động tốt trên cả điện thoại và máy tính, không vỡ bố cục.
- **Accessibility:** Nút bấm có trạng thái `:focus-visible` nhìn thấy rõ ràng; độ tương phản chữ/nền đạt chuẩn đọc tốt.
- **Reduced Motion:** Tôn trọng CSS `@media (prefers-reduced-motion: reduce)` và `window.matchMedia('(prefers-reduced-motion: reduce)')` trong animation 3D.
- **Bảng màu (Palette):** Tím đen (`#161224` / `#1e1733`), Vàng đèn lồng (`#f5c542`), Đỏ son (`#c93b2b`), Giấy kem (`#f7efe0`).

---

## 6. Later Phases (Deferred)

### US7: Gặp khách khác — Multiplayer Online (`P2` · Phase 2 · `size:L`)

**Story:** Là khách hàng, tôi muốn thấy nhân vật của người khác trong đền, để không gian có không khí lễ hội.

- Hiển thị tên và nhân vật của những người đang online trong sân đền.
- Có thể chat nhanh bằng biểu tượng cảm xúc (emoji).
- *Lý do hoãn:* Đòi hỏi backend/WebSocket server, nằm ngoài phạm vi ứng dụng một file HTML tĩnh ở Giai đoạn 1.

---

## 7. Out of Scope (Giai đoạn 1)

- Kết nối backend/database lưu tài khoản người dùng (dùng `localStorage` ở client).
- Đồng bộ nhiều người chơi real-time (chuyển sang Giai đoạn 2 — US7).
- Tư vấn y tế, tài chính hoặc pháp lý chuyên sâu trong lời quẻ.

---

## 8. Decided

- **D1:** Giai đoạn 1 triển khai dưới dạng single-file HTML + Three.js, không dùng backend (theo prompt trong `user_story.md`).
- **D2:** Số lượng quẻ mỗi chủ đề là ≥ 5 quẻ (gộp yêu cầu ≥ 3 của US4 và ≥ 5 của prompt).

## 9. Open Questions & Assumptions

- **Assumption A1:** Three.js được nạp qua CDN (ES module hoặc UMD) kèm fallback thông báo rõ ràng nếu mất mạng.
- **Assumption A2:** "Lưu ảnh quẻ" được vẽ trực tiếp bằng HTML5 Canvas 2D thuần để đảm bảo không dùng thư viện ngoài (`html2canvas`, v.v.).
- **Assumption A3:** Chức năng chia sẻ ảnh trên mobile ưu tiên `navigator.share` (nếu hỗ trợ) và fallback tải file PNG trực tiếp.
