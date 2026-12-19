# Tài liệu Dự án — Index & Source of Truth

> Bản đồ trung tâm giúp con người và AI Agent phân biệt nhanh đâu là **tài liệu chuẩn hiện hành (Active Source of Truth)** và đâu là **tài liệu lịch sử (Historical Archive)** qua các giai đoạn phát triển.

## 1. Active Source of Truth (Ưu tiên đọc)
| Tài liệu | Vai trò |
| --- | --- |
| [AGENTS.md](../AGENTS.md) | Bản đồ gốc & nguyên tắc bất biến cho agent |
| [STATUS.md](../STATUS.md) | Ảnh chụp tiến độ hiện hành (đọc đầu phiên để nắm tiến độ mà không quét lại repo) |
| [docs/harness.md](./harness.md) | Kiến trúc Harness Engineering, bảng boundary rules & quality gates |
| [docs/product/the-hidden-subway-srs.md](./product/the-hidden-subway-srs.md) | PRD / SRS hiện hành của *The Hidden Subway Game* |
| [docs/superpowers/specs/2026-12-03-the-hidden-subway-game-design.md](./superpowers/specs/2026-12-03-the-hidden-subway-game-design.md) | Design Spec kiến trúc 3D Multi-Zone, Economy & Multiplayer |
| [docs/api-contract.md](./api-contract.md) | Hợp đồng HTTP cho toàn bộ API routes (`/api/*`) |
| [docs/prompts-spec.md](./prompts-spec.md) | Quy ước thiết kế Prompt 3 phần & Guardrails cho Gemini |

## 2. QA, Nghiệm thu & User Stories
| Tài liệu | Vai trò |
| --- | --- |
| [docs/user-stories.md](./user-stories.md) | 25 User Stories nền tảng cho mô-đun Huyền học & TTS |
| [docs/qa/mvp-acceptance.md](./qa/mvp-acceptance.md) | Bảng nghiệm thu MVP Chùa Linh 3D |
| [user_story.md](../user_story.md) | Tài liệu user story gốc ở thư mục root (tham khảo lịch sử) |

## 3. Historical Archive (`docs/archive/` — Chỉ lưu trữ lịch sử, AI không tự đọc)
Mọi tài liệu cũ/đã bị thay thế đều nằm tập trung tại `docs/archive/` và có cảnh báo `status: archived` ở đầu file. **AI Agent không đọc thư mục này** trừ khi người dùng yêu cầu rõ xem lại lịch sử. Khi thay đổi plan/business mới, dùng skill [doc-lifecycle](../.agent/skills/doc-lifecycle/SKILL.md).

- [docs/archive/2026-12-03-the-hidden-subway-game-plan.md](./archive/2026-12-03-the-hidden-subway-game-plan.md) — Kế hoạch triển khai chi tiết The Hidden Subway Game *(đã hoàn tất)*
- [docs/archive/chua-linh-srs.md](./archive/chua-linh-srs.md) — SRS giai đoạn Chùa Linh 3D *(thay thế bởi `docs/product/the-hidden-subway-srs.md`)*
- [docs/archive/xin-que-dau-nam-srs.md](./archive/xin-que-dau-nam-srs.md) — SRS mô-đun Xin quẻ đầu năm 3D *(thay thế bởi `docs/product/the-hidden-subway-srs.md`)*
- [docs/archive/2026-12-02-chua-linh-mvp-design.md](./archive/2026-12-02-chua-linh-mvp-design.md) — Thiết kế MVP Chùa Linh v1
- [docs/archive/2026-12-02-chua-linh-v2-upgrade.md](./archive/2026-12-02-chua-linh-v2-upgrade.md) — Kế hoạch nâng cấp Chùa Linh v2
- [docs/archive/2026-12-02-chua-linh-v3-architecture.md](./archive/2026-12-02-chua-linh-v3-architecture.md) — Kế hoạch nâng cấp kiến trúc Chùa Linh v3
- [docs/archive/IMPLEMENTATION_SUMMARY.md](./archive/IMPLEMENTATION_SUMMARY.md) — Tổng kết triển khai Chùa Linh v3
- [docs/archive/development-report.md](./archive/development-report.md) — Báo cáo quá trình phát triển giai đoạn đầu
