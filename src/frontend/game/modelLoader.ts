import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";

export interface LoadGlbOptions {
  /** Chiều cao mong muốn theo đơn vị Three.js (1 = 1m). Nếu có, model tự scale đều theo chiều cao này. */
  targetHeight?: number;
  /** Tự căn đáy model nằm sát mặt đất (y = 0) và căn giữa X/Z. Mặc định: true (chuẩn cho model xuất từ Tripo 3D). */
  alignToGround?: boolean;
  /** Bật đổ bóng và nhận bóng cho toàn bộ mesh con. Mặc định: true. */
  enableShadows?: boolean;
  /** Vị trí đặt trong scene/zone. */
  position?: [number, number, number];
  /** Góc xoay quanh trục Y (radian). */
  rotationY?: number;
  /** Tên định danh cho group. */
  name?: string;
}

export interface PropPlacement extends LoadGlbOptions {
  /** Đường dẫn public, ví dụ: "/models/incense-burner.glb" */
  url: string;
  /** Object tạm (procedural mesh) hiển thị trước khi .glb tải xong hoặc khi file chưa tồn tại. */
  fallback?: THREE.Object3D;
}

const loader = new GLTFLoader();
const templateCache = new Map<string, Promise<THREE.Group | null>>();

/**
 * Chuẩn hóa model 3D (đặc biệt các file .glb xuất từ Tripo 3D / Blender):
 * - Bật castShadow / receiveShadow cho mọi Mesh con
 * - Scale đồng nhất theo `targetHeight` (nếu có)
 * - Căn giữa trục X, Z và đặt đáy (min.y) chạm đúng mặt đất y = 0
 */
export function normalizeModel(
  root: THREE.Object3D,
  options: Pick<LoadGlbOptions, "targetHeight" | "alignToGround" | "enableShadows"> = {},
): THREE.Group {
  const { targetHeight, alignToGround = true, enableShadows = true } = options;

  if (enableShadows) {
    root.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        child.castShadow = true;
        child.receiveShadow = true;
      }
    });
  }

  const wrapper = new THREE.Group();
  wrapper.add(root);

  wrapper.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(root);
  if (box.isEmpty()) {
    return wrapper;
  }

  const size = new THREE.Vector3();
  box.getSize(size);

  let scaleFactor = 1;
  if (targetHeight !== undefined && targetHeight > 0 && size.y > 0) {
    scaleFactor = targetHeight / size.y;
    root.scale.multiplyScalar(scaleFactor);
  }

  if (alignToGround) {
    wrapper.updateMatrixWorld(true);
    const scaledBox = new THREE.Box3().setFromObject(root);
    const center = new THREE.Vector3();
    scaledBox.getCenter(center);

    root.position.x -= center.x;
    root.position.z -= center.z;
    root.position.y -= scaledBox.min.y;
  }

  return wrapper;
}

function loadTemplate(url: string): Promise<THREE.Group | null> {
  const cached = templateCache.get(url);
  if (cached) return cached;

  const pending = new Promise<THREE.Group | null>((resolve) => {
    loader.load(
      url,
      (gltf) => {
        resolve(gltf.scene);
      },
      undefined,
      () => {
        resolve(null);
      },
    );
  });

  templateCache.set(url, pending);
  return pending;
}

/**
 * Tải file .glb từ `public/models/...`, tự chuẩn hóa kích thước & chạm đất,
 * có cache để dùng lại nhiều lần không phải fetch lại.
 * Trả về `null` nếu file chưa tồn tại hoặc lỗi tải (không làm crash scene 3D).
 */
export async function loadGlbModel(
  url: string,
  options: LoadGlbOptions = {},
): Promise<THREE.Group | null> {
  const template = await loadTemplate(url);
  if (!template) return null;

  const clone = template.clone(true);
  const normalized = normalizeModel(clone, options);

  if (options.position) {
    normalized.position.set(...options.position);
  }
  if (options.rotationY !== undefined) {
    normalized.rotation.y = options.rotationY;
  }
  if (options.name) {
    normalized.name = options.name;
  }

  return normalized;
}

/**
 * Gắn một đồ vật .glb vào scene/zone. Nếu có `fallback`, sẽ hiển thị fallback ngay lập tức
 * và tự động thay bằng model .glb khi tải thành công.
 */
export async function mountPropModel(
  parent: THREE.Object3D,
  placement: PropPlacement,
): Promise<THREE.Group | null> {
  if (placement.fallback && !placement.fallback.parent) {
    parent.add(placement.fallback);
  }

  const model = await loadGlbModel(placement.url, placement);
  if (!model) return null;

  if (placement.fallback && placement.fallback.parent === parent) {
    parent.remove(placement.fallback);
  }
  parent.add(model);
  return model;
}

export function clearModelCache(): void {
  templateCache.clear();
}
