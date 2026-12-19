---
status: archived
archived_at: 2026-12-19
superseded_by: docs/superpowers/specs/2026-12-03-the-hidden-subway-game-design.md
---

> [!WARNING]
> **TÀI LIỆU LỊCH SỬ (ARCHIVED / SUPERSEDED)** — Tài liệu này đã cũ và không còn là nguồn chân lý hiện hành. AI Agent **không đọc** file này trừ khi người dùng yêu cầu rõ xem lại lịch sử. Xem tài liệu hiện hành tại [docs/INDEX.md](../INDEX.md).
# Kế hoạch Nâng cấp Kiến trúc Chùa Linh v3 (Mái cong Việt Nam, Mặt tiền & Cảnh quan)

**Ngày:** 2026-12-02

## 1. Kế hoạch sửa đổi các file
| File | Vai trò |
|---|---|
| `src/scene/roofBuilder.ts` *(mới)* | Dựng mái chùa Việt Nam 2 tầng chồng diêm 4 dốc (`curvedRoofGeometry`, `createRoofTier`, `buildTempleRoof`, `buildGateRoof`), texture ngói canvas nâu cam, đầu đao vút, đường nóc vàng đồng, kìm nóc/lân, thân gác giữa 2 tầng và hàng đấu củng `InstancedMesh`. |
| `src/scene/templeScene.ts` | Hạ chiều cao tường xuống `6.0` đơn vị, đổi tường ngoài/trong sang vàng kem (`#efe2c8`) giữ đỏ son cho cột/khung/cửa, thêm hiên trước có cột tròn đế đá, cửa gỗ chấm đinh vàng (mở rộng lối vào), cửa sổ gỗ, bậc thềm đá 3 bậc, đôi nghê đá và bảng hiệu gỗ "Chùa Linh". |
| `src/scene/exteriorScene.ts` | Lát gạch ô vuông cho sân chùa, thêm lối đi lát đá, lư hương đá lớn giữa sân, tường rào thấp quanh chùa, cổng Tam Quan mái cong ở `z = 22.0`, cây tán tròn mềm (`InstancedMesh`) thay cây thông nón, giữ nguyên khu Đại học FPT hài hòa bên cạnh. |
| `src/characters/npcManager.ts` & `src/main.ts` | Điều chỉnh tọa độ tuần tra/camera toàn cảnh khớp với cổng Tam Quan & sân mới, đảm bảo không che khuất lối vào và nội thất. |

## 2. Các thông số chính dễ tinh chỉnh (trong `roofBuilder.ts`)
- `ROOF_PARAMS.overhang`: Độ vươn hiên ra ngoài tường (`2.6` tầng dưới, `2.0` tầng trên).
- `ROOF_PARAMS.curveSag`: Độ võng nhẹ ở giữa mái (`0.38`).
- `ROOF_PARAMS.cornerLift`: Độ vút lên ở 4 góc đầu đao (`0.95`).
- `ROOF_PARAMS.tileColorA / tileColorB`: Màu ngói nâu cam xen kẽ đậm nhạt (`#a84b2a`, `#8a381d`).
