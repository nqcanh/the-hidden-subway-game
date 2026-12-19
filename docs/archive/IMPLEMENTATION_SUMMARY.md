---
status: archived
archived_at: 2026-12-19
superseded_by: STATUS.md
---

> [!WARNING]
> **TÀI LIỆU LỊCH SỬ (ARCHIVED / SUPERSEDED)** — Tài liệu này đã cũ và không còn là nguồn chân lý hiện hành. AI Agent **không đọc** file này trừ khi người dùng yêu cầu rõ xem lại lịch sử. Xem tài liệu hiện hành tại [docs/INDEX.md](../INDEX.md).
# Tổng kết Nâng cấp Kiến trúc Chùa Linh v3

## 1. Các thay đổi đã thực hiện
1. **Mái chùa Việt Nam 2 tầng chồng diêm 4 dốc** ([roofBuilder.ts](../../src/frontend/game/roofBuilder.ts)):
   - `curvedRoofGeometry`: Mái hip 4 dốc võng nhẹ ở giữa, 4 góc hiên vút lên thành **đầu đao**.
   - `createTileTexture`: Texture ngói nâu cam xen kẽ đậm nhạt chạy dọc dốc mái, bật đổ bóng.
   - `createRoofTier`: Viền gỗ dày dưới mép mái, hàng **đấu củng** (`InstancedMesh`), đường nóc vàng đồng, kìm nóc 2 đầu và chỏm trang trí giữa nóc.
   - `buildTempleRoof`: Mái 2 tầng kèm **thân gác đỏ** có cửa sổ tròn vàng ở giữa; `buildGateRoof` cho **Cổng Tam Quan**.
2. **Mặt tiền, tường vàng kem & hiên chùa** ([templeScene.ts](../../src/frontend/game/templeScene.ts)):
   - Hạ chiều cao tường xuống `6.0` đơn vị cho cân đối với mái; đổi tường sang **vàng kem** (`#efe2c8`), giữ đỏ son cho cột/khung/cửa.
   - Thêm hệ **cột tròn đỏ đế đá** ở hiên trước, **cửa chính gỗ nâu đỏ** mở rộng với **chấm đinh vàng**, cửa sổ gỗ hai bên, **bậc thềm đá 3 bậc**, **đôi nghê đá**, đèn lồng hiên và **bảng hiệu gỗ "Chùa Linh"**.
3. **Sân gạch, Lư hương, Cây tán tròn & Tam Quan** ([exteriorScene.ts](../../src/frontend/game/exteriorScene.ts), trước đây ghép tại `src/main.ts`):
   - Lát gạch ô vuông cho sân chùa, thêm lối đi lát đá và **lư hương đá lớn** giữa sân (có collision).
   - Thay cây thông nón bằng **cây tán tròn mềm** (`InstancedMesh` thân nâu + tán 3 cụm).
   - Thêm **tường rào thấp** quanh sân và **Cổng Tam Quan** mái cong ở `z = 22.2`; giữ nguyên **Đại học FPT** hài hòa bên cạnh.

## 2. Thông số dễ tinh chỉnh (trong `src/frontend/game/roofBuilder.ts`)
- `ROOF_PARAMS.overhangTier1` (`2.6`) / `overhangTier2` (`2.0`): độ vươn hiên.
- `ROOF_PARAMS.curveSag` (`0.42`): độ võng giữa dốc mái.
- `ROOF_PARAMS.cornerLift` (`1.05`): độ vút lên của 4 góc đầu đao.
- `ROOF_PARAMS.tileColorA` (`#a84b2a`) / `tileColorB` (`#87361b`): màu ngói nâu cam.

## 3. Cách chạy & Kiểm tra
```bash
npm run build   # Kiểm tra TypeScript (0 lỗi) và build Vite
npm run dev     # Chạy tại http://localhost:5174/
```
Mở `http://localhost:5174/` → bấm **Vào chùa** → đi thẳng ra cổng để xem mặt tiền, mái ngói 2 tầng đầu đao, lư hương, Cổng Tam Quan và bấm **🔭 Toàn cảnh**. *(Lưu ý: chụp ảnh màn hình tự động qua `chrome_devtools` MCP không khả dụng trong phiên này.)*
