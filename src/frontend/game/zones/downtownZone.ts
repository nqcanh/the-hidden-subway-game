import * as THREE from "three";
import type { SeasonTheme, VenueId } from "@/shared/types/game";
import { ChibiCharacter } from "../chibiCharacter";
import { createSeasonalDecor } from "../festivals/seasonalDecor";
import { applyDayNightLighting, type DayNightLights } from "../lighting/dayNightCycle";
import { createFloatingSignSprite } from "../templeScene";
import type { CircleObstacle, OutfitId } from "../types";
import type { ZoneBuildResult, ZoneInteractable } from "./types";

interface StorefrontSpec {
  id: string;
  venueId: VenueId;
  title: string;
  subtitle: string;
  interactLabel: string;
  x: number;
  z: number;
  w: number;
  h: number;
  d: number;
  wallColor: number;
  awningColor: number;
  interactOffsetX: number;
  interactOffsetZ: number;
  npcName: string;
  npcRole: string;
  npcOutfit: OutfitId;
}

const STOREFRONTS: StorefrontSpec[] = [
  {
    id: "venue-vegan-bistro",
    venueId: "vegan-bistro",
    title: '🥗 Quán Ăn Chay "An Nhiên"',
    subtitle: "Đồ chay & Matcha kem muối • Khách / Nhân viên",
    interactLabel: '🥗 Vào Quán Ăn Chay "An Nhiên"',
    x: -20,
    z: -7,
    w: 7,
    h: 5.2,
    d: 7,
    wallColor: 0x4f772d,
    awningColor: 0x90a955,
    interactOffsetX: 4.5,
    interactOffsetZ: 0,
    npcName: "Bếp An",
    npcRole: "Chủ Quán Chay",
    npcOutfit: "ao-ba-ba-xanh",
  },
  {
    id: "venue-acne-spa",
    venueId: "acne-spa",
    title: '🫧 Spa Nặn Mụn "Làn Da Mây"',
    subtitle: "Chăm sóc da & Mụn đầu đen • Khách / KTV Spa",
    interactLabel: '🫧 Vào Spa Nặn Mụn "Làn Da Mây"',
    x: -20,
    z: 7,
    w: 7,
    h: 5.0,
    d: 7,
    wallColor: 0x3b8ea5,
    awningColor: 0x99d9ea,
    interactOffsetX: 4.5,
    interactOffsetZ: 0,
    npcName: "Chị Mây",
    npcRole: "Chuyên viên Spa",
    npcOutfit: "ao-lam",
  },
  {
    id: "venue-art-gallery",
    venueId: "art-gallery",
    title: '🖼️ Triển Lãm Tranh "Hầm Nghệ Thuật"',
    subtitle: "Bán vé phòng tranh Noel & Tết • Hướng dẫn viên",
    interactLabel: '🖼️ Vào Triển Lãm Tranh',
    x: -9,
    z: -18,
    w: 9,
    h: 6.2,
    d: 6.5,
    wallColor: 0x4a4e69,
    awningColor: 0xc9ada7,
    interactOffsetX: 0,
    interactOffsetZ: 4.6,
    npcName: "Họa sĩ Lâm",
    npcRole: "Giám tuyển Tranh",
    npcOutfit: "ao-lam",
  },
  {
    id: "venue-pottery-workshop",
    venueId: "pottery-workshop",
    title: '🏺 Workshop Làm Gốm "Đất & Lửa"',
    subtitle: "Nhào đất • Chuốt bàn xoay • Tráng men & Nung",
    interactLabel: '🏺 Vào Workshop Làm Gốm',
    x: 9,
    z: -18,
    w: 9,
    h: 5.5,
    d: 6.5,
    wallColor: 0xb5654d,
    awningColor: 0xe6a173,
    interactOffsetX: 0,
    interactOffsetZ: 4.6,
    npcName: "Nghệ nhân Gốm",
    npcRole: "Thầy Workshop",
    npcOutfit: "ao-vang-dau-troc",
  },
  {
    id: "venue-coworking-hub",
    venueId: "coworking-hub",
    title: "💻 Khu Làm Việc Co-working Hub",
    subtitle: "Bàn làm việc giả lập • Nhận lương (+Ca tối)",
    interactLabel: "💻 Ngồi Bàn Làm Việc (+Xu)",
    x: 20,
    z: -7,
    w: 7.5,
    h: 7.4,
    d: 7.5,
    wallColor: 0x2b4162,
    awningColor: 0x56cfe1,
    interactOffsetX: -4.8,
    interactOffsetZ: 0,
    npcName: "Anh Khoa",
    npcRole: "Quản lý Co-working",
    npcOutfit: "ao-lam",
  },
  {
    id: "venue-photobooth",
    venueId: "photobooth",
    title: "📸 Photobooth 4-Cut Noel & Tết",
    subtitle: "Chụp ảnh Chibi • Khung lễ hội • Tải PNG",
    interactLabel: "📸 Vào Buồng Chụp Photobooth",
    x: 20,
    z: 7,
    w: 6.5,
    h: 4.8,
    d: 6.5,
    wallColor: 0x7b2cbf,
    awningColor: 0xff70a6,
    interactOffsetX: -4.4,
    interactOffsetZ: 0,
    npcName: "Bé Nhi",
    npcRole: "Chủ Photobooth",
    npcOutfit: "ao-dai-do",
  },
  {
    id: "venue-fashion-cosmetics",
    venueId: "fashion-cosmetics",
    title: "👗 Boutique Quần Áo & Mỹ Phẩm",
    subtitle: "Áo len Noel • Áo dài Tết • Mỹ phẩm & Stylist",
    interactLabel: "👗 Vào Boutique Thời Trang & Mỹ Phẩm",
    x: 11,
    z: 15,
    w: 7.2,
    h: 5.2,
    d: 5.5,
    wallColor: 0xa44a6c,
    awningColor: 0xf4acb7,
    interactOffsetX: 0,
    interactOffsetZ: -4.2,
    npcName: "Cô Vy",
    npcRole: "Stylist Boutique",
    npcOutfit: "ao-dai-do",
  },
];

export function buildDowntownZone(): ZoneBuildResult {
  const group = new THREE.Group();
  const obstacles: CircleObstacle[] = [];
  const occludables: THREE.Object3D[] = [];
  const colliders: THREE.Object3D[] = [];
  const interactables: ZoneInteractable[] = [];
  const nightGlowMaterials: THREE.MeshStandardMaterial[] = [];
  const npcs: ChibiCharacter[] = [];

  // City asphalt & pedestrian plaza
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(76, 68),
    new THREE.MeshStandardMaterial({ color: 0x2c303a, roughness: 0.92 }),
  );
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  group.add(ground);

  const plaza = new THREE.Mesh(
    new THREE.BoxGeometry(34, 0.12, 30),
    new THREE.MeshStandardMaterial({ color: 0x525866, roughness: 0.82 }),
  );
  plaza.position.set(0, 0.06, -1);
  plaza.receiveShadow = true;
  group.add(plaza);

  // Lighting (driven dynamically by DayNightLightingRig)
  const ambient = new THREE.AmbientLight(0xd8e2f0, 0.95);
  group.add(ambient);
  const sun = new THREE.DirectionalLight(0xfff1d6, 1.4);
  sun.position.set(16, 28, 14);
  group.add(sun);

  const lightingRig: DayNightLights = {
    ambient,
    sun,
    nightGlowMaterials,
    skyColor: new THREE.Color(0x9bd0f5),
  };

  // Warm streetlamps around the plaza
  const poleMat = new THREE.MeshStandardMaterial({ color: 0x22262e, roughness: 0.6 });
  const lampPositions: Array<[number, number]> = [
    [-12, -10],
    [12, -10],
    [-12, 8],
    [12, 8],
  ];
  for (const [lx, lz] of lampPositions) {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.11, 4.2, 8), poleMat);
    pole.position.set(lx, 2.1, lz);
    group.add(pole);

    const bulbMat = new THREE.MeshStandardMaterial({
      color: 0xfff3c4,
      emissive: 0xffca28,
      emissiveIntensity: 0.4,
    });
    nightGlowMaterials.push(bulbMat);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 8), bulbMat);
    bulb.position.set(lx, 4.3, lz);
    group.add(bulb);
    obstacles.push({ x: lx, z: lz, radius: 0.4 });
  }

  // Festive Noel & Tết Plaza Centerpiece
  const seasonalDecor = createSeasonalDecor(obstacles);
  group.add(seasonalDecor.group);
  const festivalSign = createFloatingSignSprite("🎄🧧 Quảng Trường Lễ Hội", "Noel & Tết Sớm — Nhận Lì Xì mỗi ngày");
  festivalSign.position.set(0.4, 5.8, -0.5);
  group.add(festivalSign);
  interactables.push({
    id: "downtown-festival-lucky",
    label: "🧧 Nhận Bao Lì Xì / Quà Noel (+Xu)",
    kind: "festival-lucky",
    x: 0.4,
    z: 2.2,
    radius: 3.0,
  });

  // Build all 7 Living City Storefronts + NPC Greeters
  for (const s of STOREFRONTS) {
    const body = new THREE.Mesh(
      new THREE.BoxGeometry(s.w, s.h, s.d),
      new THREE.MeshStandardMaterial({ color: s.wallColor, roughness: 0.68 }),
    );
    body.position.set(s.x, s.h / 2, s.z);
    body.castShadow = true;
    body.receiveShadow = true;
    group.add(body);
    occludables.push(body);
    colliders.push(body);
    obstacles.push({ x: s.x, z: s.z, radius: Math.max(s.w, s.d) * 0.56 });

    // Colorful awning & warm glowing shop window
    const awning = new THREE.Mesh(
      new THREE.BoxGeometry(s.w + 0.5, 0.45, s.d + 0.5),
      new THREE.MeshStandardMaterial({ color: s.awningColor, roughness: 0.45 }),
    );
    awning.position.set(s.x, 3.2, s.z);
    group.add(awning);

    const winMat = new THREE.MeshStandardMaterial({
      color: 0xfff8e1,
      emissive: 0xffd54f,
      emissiveIntensity: 0.35,
      roughness: 0.25,
    });
    nightGlowMaterials.push(winMat);
    const windowMesh = new THREE.Mesh(
      new THREE.BoxGeometry(s.w * 0.62, 1.4, s.d + 0.08),
      winMat,
    );
    windowMesh.position.set(s.x, 1.8, s.z);
    group.add(windowMesh);

    const sign = createFloatingSignSprite(s.title, s.subtitle);
    sign.position.set(s.x, s.h + 1.15, s.z);
    group.add(sign);

    const ix = s.x + s.interactOffsetX;
    const iz = s.z + s.interactOffsetZ;
    interactables.push({
      id: s.id,
      label: s.interactLabel,
      kind: "venue",
      venueId: s.venueId,
      x: ix,
      z: iz,
      radius: 3.1,
    });

    // Friendly NPC standing near the storefront entrance
    const npc = new ChibiCharacter(s.npcName, s.npcOutfit, s.npcRole);
    const nx = s.x + s.interactOffsetX * 0.85;
    const nz = s.z + s.interactOffsetZ * 0.85;
    npc.group.position.set(nx, 0, nz);
    npc.faceTowards(0, 0);
    group.add(npc.group);
    npcs.push(npc);
  }

  // Subway Return Portal
  const subwayPortal = new THREE.Mesh(
    new THREE.BoxGeometry(3.8, 3.2, 1.5),
    new THREE.MeshStandardMaterial({ color: 0x1d3557, roughness: 0.45 }),
  );
  subwayPortal.position.set(0, 1.6, 20);
  group.add(subwayPortal);
  const subwaySign = createFloatingSignSprite("🚇 Xuống Ga Tàu Ngầm Ẩn", "Quay lại Ga Ngầm / Khu Di Sản");
  subwaySign.position.set(0, 4.1, 20);
  group.add(subwaySign);
  interactables.push({
    id: "downtown-to-subway",
    label: "🚇 Xuống Ga Tàu Điện Ngầm",
    kind: "subway-portal",
    x: 0,
    z: 18.0,
    radius: 2.5,
    targetZone: "subway",
  });

  // Classic Job Kiosk (kept for quick access)
  const jobBooth = new THREE.Mesh(
    new THREE.BoxGeometry(2.8, 2.6, 2.2),
    new THREE.MeshStandardMaterial({ color: 0xf37021, roughness: 0.5 }),
  );
  jobBooth.position.set(-11, 1.3, 15);
  group.add(jobBooth);
  obstacles.push({ x: -11, z: 15, radius: 1.8 });
  const jobSign = createFloatingSignSprite("💼 Trạm Việc Làm Nhanh", "Giao hàng / Barista / Danh sách nghề");
  jobSign.position.set(-11, 3.6, 15);
  group.add(jobSign);
  interactables.push({
    id: "downtown-job-kiosk",
    label: "💼 Mở Trạm Việc Làm",
    kind: "job-kiosk",
    x: -11,
    z: 12.6,
    radius: 2.8,
  });

  applyDayNightLighting(lightingRig, 9);

  return {
    id: "downtown",
    group,
    obstacles,
    occludables,
    colliders,
    bounds: { minX: -30, maxX: 30, minZ: -23, maxZ: 22 },
    spawnPoint: { x: 0, z: 14.5 },
    interactables,
    setTimeOfDay(hour: number) {
      applyDayNightLighting(lightingRig, hour);
    },
    setSeasonTheme(theme: SeasonTheme) {
      seasonalDecor.setTheme(theme);
    },
    update(elapsed, dt, reducedMotion) {
      seasonalDecor.update(elapsed, dt, reducedMotion);
      if (!reducedMotion) {
        for (let i = 0; i < npcs.length; i++) {
          npcs[i].group.position.y = Math.sin(elapsed * 2.1 + i * 0.9) * 0.025;
        }
      }
    },
    dispose() {
      seasonalDecor.dispose();
      group.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry.dispose();
          const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
          mats.forEach((m) => m.dispose());
        }
      });
    },
  };
}
