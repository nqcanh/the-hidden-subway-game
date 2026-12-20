import * as THREE from "three";
import { ChibiCharacter } from "../chibiCharacter";
import { applyDayNightLighting, type DayNightLights } from "../lighting/dayNightCycle";
import { createFloatingSignSprite } from "../templeScene";
import type { CircleObstacle, OutfitId } from "../types";
import type { ZoneBuildResult, ZoneInteractable } from "./types";

interface ClassroomSpec {
  id: string;
  label: string;
  signTitle: string;
  signSub: string;
  x: number;
  z: number;
  color: number;
  teacherName: string;
  teacherRole: string;
  teacherOutfit: OutfitId;
}

const CLASSROOMS: ClassroomSpec[] = [
  {
    id: "fpt-class-coding",
    label: "💻 Vào Lớp Lập Trình & Logic (Thầy Hùng)",
    signTitle: "💻 Phòng 101 — Lập Trình & Logic",
    signSub: "Học tập nâng Kỹ năng (+10% Lương/cấp)",
    x: -14,
    z: -10,
    color: 0xf37021,
    teacherName: "Thầy Hùng",
    teacherRole: "Giảng viên CNTT",
    teacherOutfit: "ao-lam",
  },
  {
    id: "fpt-class-english",
    label: "🗣️ Vào Lớp Tiếng Anh Giao Tiếp (Cô Linh)",
    signTitle: "🗣️ Phòng 102 — Tiếng Anh FPT",
    signSub: "Luyện phản xạ giao tiếp & nhận học bổng",
    x: 0,
    z: -12,
    color: 0x0b7285,
    teacherName: "Cô Linh",
    teacherRole: "Giảng viên Ngoại ngữ",
    teacherOutfit: "ao-dai-do",
  },
  {
    id: "fpt-class-business",
    label: "📈 Vào Lớp Kinh Doanh & Marketing (Thầy Quang)",
    signTitle: "📈 Phòng 103 — Kinh Doanh & Sáng Tạo",
    signSub: "Chiến lược cửa hàng & quản trị thành phố",
    x: 14,
    z: -10,
    color: 0x2b8a3e,
    teacherName: "Thầy Quang",
    teacherRole: "Giảng viên Kinh tế",
    teacherOutfit: "ao-vang-dau-troc",
  },
];

export function buildFptCampusZone(): ZoneBuildResult {
  const group = new THREE.Group();
  const obstacles: CircleObstacle[] = [];
  const occludables: THREE.Object3D[] = [];
  const colliders: THREE.Object3D[] = [];
  const interactables: ZoneInteractable[] = [];
  const nightGlowMaterials: THREE.MeshStandardMaterial[] = [];
  const npcs: ChibiCharacter[] = [];

  // Campus lawn & walkway courtyard
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(64, 56),
    new THREE.MeshStandardMaterial({ color: 0x3b6e4c, roughness: 0.92 }),
  );
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  group.add(ground);

  const courtyard = new THREE.Mesh(
    new THREE.BoxGeometry(36, 0.12, 26),
    new THREE.MeshStandardMaterial({ color: 0xd9dee3, roughness: 0.85 }),
  );
  courtyard.position.set(0, 0.06, -1);
  courtyard.receiveShadow = true;
  group.add(courtyard);

  // Lighting
  const ambient = new THREE.AmbientLight(0xe4edf8, 1.0);
  group.add(ambient);
  const sun = new THREE.DirectionalLight(0xfff4d6, 1.4);
  sun.position.set(16, 26, 14);
  group.add(sun);

  const lightingRig: DayNightLights = {
    ambient,
    sun,
    nightGlowMaterials,
    skyColor: new THREE.Color(0x9bd0f5),
  };

  // Signature FPT University Orange Banner Arch
  const archMat = new THREE.MeshStandardMaterial({ color: 0xf37021, roughness: 0.45 });
  const leftP = new THREE.Mesh(new THREE.BoxGeometry(0.6, 4.4, 0.6), archMat);
  leftP.position.set(-4.2, 2.2, 6);
  const rightP = new THREE.Mesh(new THREE.BoxGeometry(0.6, 4.4, 0.6), archMat);
  rightP.position.set(4.2, 2.2, 6);
  const topB = new THREE.Mesh(new THREE.BoxGeometry(9.2, 0.9, 0.7), archMat);
  topB.position.set(0, 4.4, 6);
  group.add(leftP, rightP, topB);
  obstacles.push({ x: -4.2, z: 6, radius: 0.6 }, { x: 4.2, z: 6, radius: 0.6 });

  const campusBanner = createFloatingSignSprite("🎓 Đại Học FPT — Khu Giảng Đường", "Học tập cùng Giảng viên • Nâng Kỹ Năng (+Lương)");
  campusBanner.position.set(0, 5.7, 6);
  group.add(campusBanner);

  // Build 3 Classrooms + Lecturer NPCs
  for (const c of CLASSROOMS) {
    const hall = new THREE.Mesh(
      new THREE.BoxGeometry(9, 5.6, 7),
      new THREE.MeshStandardMaterial({ color: 0xf1f3f5, roughness: 0.7 }),
    );
    hall.position.set(c.x, 2.8, c.z);
    hall.castShadow = true;
    hall.receiveShadow = true;
    group.add(hall);
    occludables.push(hall);
    colliders.push(hall);
    obstacles.push({ x: c.x, z: c.z, radius: 5.0 });

    const roof = new THREE.Mesh(
      new THREE.BoxGeometry(9.4, 0.55, 7.4),
      new THREE.MeshStandardMaterial({ color: c.color, roughness: 0.45 }),
    );
    roof.position.set(c.x, 5.7, c.z);
    group.add(roof);

    const winMat = new THREE.MeshStandardMaterial({
      color: 0xe3f2fd,
      emissive: 0x90caf9,
      emissiveIntensity: 0.3,
    });
    nightGlowMaterials.push(winMat);
    const windowStrip = new THREE.Mesh(new THREE.BoxGeometry(6.4, 1.8, 7.08), winMat);
    windowStrip.position.set(c.x, 2.6, c.z);
    group.add(windowStrip);

    const sign = createFloatingSignSprite(c.signTitle, c.signSub);
    sign.position.set(c.x, 7.0, c.z);
    group.add(sign);

    const teacher = new ChibiCharacter(c.teacherName, c.teacherOutfit, c.teacherRole);
    teacher.group.position.set(c.x, 0, c.z + 4.4);
    teacher.faceTowards(c.x, c.z + 8);
    group.add(teacher.group);
    npcs.push(teacher);

    interactables.push({
      id: c.id,
      label: c.label,
      kind: "venue",
      venueId: "fpt-classroom",
      x: c.x,
      z: c.z + 5.0,
      radius: 3.0,
    });
  }

  // Return Subway Portal
  const subwayPortal = new THREE.Mesh(
    new THREE.BoxGeometry(3.8, 3.2, 1.5),
    new THREE.MeshStandardMaterial({ color: 0x1d3557, roughness: 0.45 }),
  );
  subwayPortal.position.set(0, 1.6, 15);
  group.add(subwayPortal);
  const subwaySign = createFloatingSignSprite("🚇 Về Ga Tàu Ngầm Ẩn", "Đi Chùa Linh / Phố Trung Tâm");
  subwaySign.position.set(0, 4.1, 15);
  group.add(subwaySign);
  interactables.push({
    id: "fpt-to-subway",
    label: "🚇 Xuống Ga Tàu Điện Ngầm",
    kind: "subway-portal",
    x: 0,
    z: 13.0,
    radius: 2.5,
    targetZone: "subway",
  });

  applyDayNightLighting(lightingRig, 9);

  return {
    id: "fpt-campus",
    group,
    obstacles,
    occludables,
    colliders,
    bounds: { minX: -24, maxX: 24, minZ: -19, maxZ: 18 },
    spawnPoint: { x: 0, z: 10.5 },
    interactables,
    setTimeOfDay(hour: number) {
      applyDayNightLighting(lightingRig, hour);
    },
    update(elapsed, _dt, reducedMotion) {
      if (reducedMotion) return;
      for (let i = 0; i < npcs.length; i++) {
        npcs[i].group.position.y = Math.sin(elapsed * 2.1 + i * 1.1) * 0.025;
      }
    },
    dispose() {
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
