import * as THREE from "three";
import type { SeasonTheme } from "@/shared/types/game";
import type { CircleObstacle } from "../types";

export interface SeasonalDecorController {
  group: THREE.Group;
  setTheme: (theme: SeasonTheme) => void;
  update: (elapsed: number, dt: number, reducedMotion: boolean) => void;
  dispose: () => void;
}

function createBlossomTree(trunkColor: number, blossomColor: number): THREE.Group {
  const tree = new THREE.Group();
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.16, 0.24, 1.8, 8),
    new THREE.MeshStandardMaterial({ color: trunkColor, roughness: 0.9 }),
  );
  trunk.position.y = 0.9;
  tree.add(trunk);

  const blossomMat = new THREE.MeshStandardMaterial({
    color: blossomColor,
    emissive: blossomColor,
    emissiveIntensity: 0.16,
    roughness: 0.65,
  });
  const puffs = [
    [0, 2.2, 0, 1.05],
    [-0.65, 1.9, 0.35, 0.72],
    [0.65, 1.95, -0.3, 0.75],
    [0.15, 2.55, 0.4, 0.65],
  ];
  for (const [x, y, z, r] of puffs) {
    const puff = new THREE.Mesh(new THREE.SphereGeometry(r, 10, 8), blossomMat);
    puff.position.set(x, y, z);
    tree.add(puff);
  }
  return tree;
}

/**
 * Tạo cụm trang trí lễ hội Giáng Sinh (cây thông, quà, tuyết rơi) & Tết Sớm (hoa mai, hoa đào, lồng đèn).
 */
export function createSeasonalDecor(obstacles: CircleObstacle[]): SeasonalDecorController {
  const group = new THREE.Group();
  const christmasGroup = new THREE.Group();
  const tetGroup = new THREE.Group();

  // === CHRISTMAS: Giant Tree + Gifts + Snow ===
  const treeBase = new THREE.Group();
  treeBase.position.set(-2.2, 0, -1.5);
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.32, 0.42, 1.0, 8),
    new THREE.MeshStandardMaterial({ color: 0x5c3a21, roughness: 0.9 }),
  );
  trunk.position.y = 0.5;
  treeBase.add(trunk);

  const pineMat = new THREE.MeshStandardMaterial({ color: 0x1b5e37, roughness: 0.75 });
  const tiers = [
    { y: 1.8, r: 2.1, h: 2.2 },
    { y: 3.1, r: 1.6, h: 1.9 },
    { y: 4.2, r: 1.1, h: 1.6 },
  ];
  for (const t of tiers) {
    const cone = new THREE.Mesh(new THREE.ConeGeometry(t.r, t.h, 12), pineMat);
    cone.position.y = t.y;
    cone.castShadow = true;
    treeBase.add(cone);
  }

  const starMat = new THREE.MeshStandardMaterial({
    color: 0xffd54f,
    emissive: 0xffc107,
    emissiveIntensity: 0.9,
  });
  const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.42, 0), starMat);
  star.position.y = 5.25;
  treeBase.add(star);

  const ornamentColors = [0xe53935, 0xffd54f, 0x4fc3f7, 0xff80ab];
  const ornamentMats: THREE.MeshStandardMaterial[] = [];
  for (let i = 0; i < 14; i++) {
    const angle = (i / 14) * Math.PI * 2 * 2;
    const h = 1.2 + (i / 14) * 3.1;
    const r = 1.95 - (h - 1.2) * 0.42;
    const col = ornamentColors[i % ornamentColors.length];
    const mat = new THREE.MeshStandardMaterial({
      color: col,
      emissive: col,
      emissiveIntensity: 0.6,
    });
    ornamentMats.push(mat);
    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 8), mat);
    ball.position.set(Math.cos(angle) * r, h, Math.sin(angle) * r);
    treeBase.add(ball);
  }

  // Wrapped gift boxes under the tree
  const gifts = [
    { x: -1.1, z: 1.1, c: 0xd32f2f, s: 0.55 },
    { x: 0.95, z: 1.0, c: 0x1976d2, s: 0.48 },
    { x: 0.2, z: 1.45, c: 0xfbc02d, s: 0.42 },
  ];
  for (const g of gifts) {
    const box = new THREE.Mesh(
      new THREE.BoxGeometry(g.s, g.s, g.s),
      new THREE.MeshStandardMaterial({ color: g.c, roughness: 0.5 }),
    );
    box.position.set(g.x, g.s / 2, g.z);
    treeBase.add(box);
  }

  christmasGroup.add(treeBase);
  obstacles.push({ x: -2.2, z: -1.5, radius: 1.9 });

  // Gentle Snow Particles
  const snowCount = 160;
  const snowPositions = new Float32Array(snowCount * 3);
  for (let i = 0; i < snowCount; i++) {
    snowPositions[i * 3] = (Math.random() - 0.5) * 44;
    snowPositions[i * 3 + 1] = Math.random() * 14 + 0.5;
    snowPositions[i * 3 + 2] = (Math.random() - 0.5) * 40;
  }
  const snowGeo = new THREE.BufferGeometry();
  snowGeo.setAttribute("position", new THREE.BufferAttribute(snowPositions, 3));
  const snowMat = new THREE.PointsMaterial({
    color: 0xffffff,
    size: 0.16,
    transparent: true,
    opacity: 0.78,
  });
  const snowPoints = new THREE.Points(snowGeo, snowMat);
  christmasGroup.add(snowPoints);

  // === TẾT SỚM: Cây Mai Vàng, Cây Đào Hồng & Lồng Đèn Đỏ ===
  const maiTree = createBlossomTree(0x5d4037, 0xffd600);
  maiTree.position.set(2.8, 0, -2.0);
  tetGroup.add(maiTree);
  obstacles.push({ x: 2.8, z: -2.0, radius: 1.1 });

  const daoTree = createBlossomTree(0x4e342e, 0xff80ab);
  daoTree.position.set(3.2, 0, 1.5);
  tetGroup.add(daoTree);
  obstacles.push({ x: 3.2, z: 1.5, radius: 1.1 });

  // Red Lantern Archway
  const archMat = new THREE.MeshStandardMaterial({ color: 0xb71c1c, roughness: 0.55 });
  const pillarL = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 3.4, 8), archMat);
  pillarL.position.set(1.2, 1.7, 3.0);
  const pillarR = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 3.4, 8), archMat);
  pillarR.position.set(4.6, 1.7, 3.0);
  const beam = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.28, 0.28), archMat);
  beam.position.set(2.9, 3.4, 3.0);
  tetGroup.add(pillarL, pillarR, beam);

  const lanternMat = new THREE.MeshStandardMaterial({
    color: 0xe53935,
    emissive: 0xff5252,
    emissiveIntensity: 0.85,
  });
  const lanterns: THREE.Mesh[] = [];
  for (const lx of [1.8, 2.9, 4.0]) {
    const lantern = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 8), lanternMat);
    lantern.scale.set(1, 1.25, 1);
    lantern.position.set(lx, 2.95, 3.0);
    tetGroup.add(lantern);
    lanterns.push(lantern);
  }

  group.add(christmasGroup);
  group.add(tetGroup);

  const setTheme = (theme: SeasonTheme) => {
    christmasGroup.visible = theme === "christmas" || theme === "festive-blend";
    tetGroup.visible = theme === "tet" || theme === "festive-blend";
  };

  setTheme("festive-blend");

  return {
    group,
    setTheme,
    update(elapsed, dt, reducedMotion) {
      if (reducedMotion) return;

      if (christmasGroup.visible) {
        star.rotation.y = elapsed * 1.4;
        for (let i = 0; i < ornamentMats.length; i++) {
          ornamentMats[i].emissiveIntensity = 0.45 + Math.sin(elapsed * 3.2 + i) * 0.35;
        }
        const posAttr = snowGeo.getAttribute("position") as THREE.BufferAttribute;
        for (let i = 0; i < snowCount; i++) {
          let y = posAttr.getY(i) - dt * 1.45;
          if (y < 0.2) y = 14.5;
          posAttr.setY(i, y);
        }
        posAttr.needsUpdate = true;
      }

      if (tetGroup.visible) {
        for (let i = 0; i < lanterns.length; i++) {
          lanterns[i].position.y = 2.95 + Math.sin(elapsed * 2.2 + i) * 0.05;
        }
      }
    },
    dispose() {
      snowGeo.dispose();
      snowMat.dispose();
    },
  };
}
