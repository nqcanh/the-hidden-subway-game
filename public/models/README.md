# Thư mục Model 3D (`.glb` từ Tripo 3D / Blender / Blockbench)

Thả các file `.glb` tải từ **Tripo 3D** (`tripo3d.ai`) vào thư mục này, ví dụ:
- `public/models/lu-huong.glb`
- `public/models/den-long.glb`
- `public/models/cong-soat-ve.glb`

## Thiết lập khuyên dùng khi xuất từ Tripo 3D cho Web Three.js
- **Định dạng**: `GLB` (đóng gói sẵn texture trong 1 file duy nhất).
- **Độ chi tiết (Polycount)**: ưu tiên Low-Poly / ~5,000–15,000 faces để game chạy mượt 60 FPS trên trình duyệt.
- **Kích thước & chạm đất**: không cần lo lệch tâm hay sai kích thước — hàm `loadGlbModel` / `mountPropModel` trong `src/frontend/game/modelLoader.ts` sẽ tự động scale theo `targetHeight` và đặt đáy model chạm đúng mặt đất (`y = 0`).

## Ví dụ gắn vào Scene / Zone
```ts
import { mountPropModel } from "@/frontend/game/modelLoader";

void mountPropModel(zoneGroup, {
  url: "/models/lu-huong.glb",
  position: [0, 0, -4],
  targetHeight: 1.6,
  rotationY: 0,
  fallback: existingProceduralMesh, // giữ bản cũ nếu file .glb chưa có
});
```
