---
name: doc-lifecycle
description: >-
  Manage active vs archived plans, business specs (SRS/PRD), and architecture docs in this repository.
  Use whenever creating a new plan or business spec that replaces an older one, superseding or deprecating
  existing documentation, promoting a draft to active, or cleaning up outdated docs so AI agents never read
  obsolete specs and humans can immediately distinguish latest vs archived documents.
---

# Document Lifecycle — Active vs Archive

Giữ khu vực tài liệu chính (`docs/`) **sạch 100% bản đang có hiệu lực (Active)** để:
- Con người nhìn vào thư mục là biết ngay đâu là bản mới nhất, đâu là bản cũ.
- AI Agent **không bao giờ đọc nhầm** hay tốn token vào các plan/business đã lỗi thời.

## Quy ước vùng lưu trữ

| Vùng | Mục đích | Quyền đọc của AI |
| --- | --- | --- |
| `docs/product/` | SRS / PRD / Business specs **đang có hiệu lực** | Đọc khi làm việc liên quan |
| `docs/plans/` (hoặc `docs/superpowers/specs/`) | Plan & Design Spec **đang thực thi / hiệu lực** | Đọc khi làm việc liên quan |
| `docs/api-contract.md`, `docs/prompts-spec.md`, `docs/harness.md` | Hợp đồng kỹ thuật chuẩn hiện hành | Đọc khi làm việc liên quan |
| `docs/archive/` | Mọi plan, business spec, báo cáo **đã cũ hoặc bị thay thế** | **CẤM đọc/search** trừ khi user yêu cầu rõ *"xem lịch sử"* |

## Quy trình 5 bước khi thay đổi Plan / Business Spec

### Bước 1: Lưu trữ (Archive) bản cũ
1. Di chuyển file cũ vào `docs/archive/` (nếu tên chưa có ngày, thêm tiền tố `YYYY-MM-DD-` hoặc giữ tên rõ ràng, tránh trùng).
2. Chèn YAML frontmatter và cảnh báo ở **đầu file cũ**:
```markdown
---
status: archived
archived_at: YYYY-MM-DD
superseded_by: docs/<duong-dan-file-moi>.md
---

> [!WARNING]
> **TÀI LIỆU LỊCH SỬ (ARCHIVED / SUPERSEDED)** — Tài liệu này đã cũ và không còn là nguồn chân lý hiện hành. AI Agent **không đọc** file này trừ khi người dùng yêu cầu rõ xem lại lịch sử. Xem tài liệu hiện hành tại [docs/INDEX.md](../INDEX.md).
```
3. Cập nhật mọi link tương đối bên trong file vừa chuyển (vì độ sâu thư mục đổi sang `docs/archive/`).

### Bước 2: Đặt bản mới vào đúng khu vực Active
- Business / SRS / PRD mới → `docs/product/<ten>.md`
- Plan đang chạy → `docs/plans/YYYY-MM-DD-<ten>.md`
- Design Spec mới → `docs/superpowers/specs/YYYY-MM-DD-<ten>.md`
- Đảm bảo trong thư mục Active **chỉ còn duy nhất phiên bản mới nhất** cho cùng một chủ đề/nghiệp vụ.

### Bước 3: Cập nhật các điểm điều hướng
1. Cập nhật [docs/INDEX.md](../../../docs/INDEX.md):
   - Đưa bản mới vào bảng **1. Active Source of Truth**.
   - Chuyển bản cũ xuống mục **3. Historical Archive (`docs/archive/`)** và ghi rõ bị thay thế bởi bản nào.
2. Cập nhật [STATUS.md](../../../STATUS.md) nếu thay đổi ảnh hưởng tới kế hoạch hiện tại hoặc bước tiếp theo.
3. Rà soát các file khác (`README.md`, `AGENTS.md`, `.agent/rules/`) xem còn link nào trỏ tới đường dẫn cũ hay không và cập nhật.

### Bước 4: Kiểm chứng tự động (Bắt buộc)
Chạy:
```bash
npm run check:docs
```
Cổng kiểm tra sẽ xác minh:
- Không có link Markdown nào bị gãy sau khi di chuyển file.
- Mọi file `.md` trong `docs/` đều được khai báo trong `docs/INDEX.md`.
- Mọi file trong `docs/archive/` đều có frontmatter `status: archived` hoặc `status: superseded`.

### Bước 5: Báo cáo ngắn gọn cho người dùng
Tóm tắt rõ: file nào đã chuyển sang `docs/archive/`, file nào là bản Active mới, và kết quả `npm run check:docs`.
