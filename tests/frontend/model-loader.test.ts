import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { normalizeModel } from "@/frontend/game/modelLoader";

describe("modelLoader.normalizeModel", () => {
  it("căn giữa X/Z, đặt đáy chạm y = 0 và scale đúng theo targetHeight", () => {
    // Giả lập model Tripo 3D bị lệch tâm và cao 4 đơn vị
    const mesh = new THREE.Mesh(
      new THREE.BoxGeometry(2, 4, 2),
      new THREE.MeshStandardMaterial(),
    );
    mesh.position.set(5, -1, -3);

    const normalized = normalizeModel(mesh, { targetHeight: 2 });
    normalized.updateMatrixWorld(true);

    const box = new THREE.Box3().setFromObject(normalized);
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);

    expect(size.y).toBeCloseTo(2, 4);
    expect(size.x).toBeCloseTo(1, 4);
    expect(size.z).toBeCloseTo(1, 4);
    expect(box.min.y).toBeCloseTo(0, 4);
    expect(center.x).toBeCloseTo(0, 4);
    expect(center.z).toBeCloseTo(0, 4);
    expect(mesh.castShadow).toBe(true);
    expect(mesh.receiveShadow).toBe(true);
  });

  it("xử lý an toàn group rỗng mà không phát sinh NaN", () => {
    const empty = new THREE.Group();
    const normalized = normalizeModel(empty, { targetHeight: 1.5 });

    expect(Number.isNaN(normalized.position.y)).toBe(false);
    expect(Number.isNaN(normalized.scale.x)).toBe(false);
  });

  it("tôn trọng cờ enableShadows = false", () => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1));
    mesh.castShadow = false;
    mesh.receiveShadow = false;

    normalizeModel(mesh, { enableShadows: false });

    expect(mesh.castShadow).toBe(false);
    expect(mesh.receiveShadow).toBe(false);
  });
});
