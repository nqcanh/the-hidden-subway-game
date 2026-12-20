import * as THREE from "three";

export interface DayNightLights {
  ambient: THREE.AmbientLight;
  sun: THREE.DirectionalLight;
  nightGlowMaterials: THREE.MeshStandardMaterial[];
  skyColor: THREE.Color;
}

const SKY_MORNING = new THREE.Color(0x9bd0f5);
const SKY_NOON = new THREE.Color(0x87ceeb);
const SKY_SUNSET = new THREE.Color(0xe07a5f);
const SKY_NIGHT = new THREE.Color(0x11172a);

const SUN_DAY = new THREE.Color(0xfff4d6);
const SUN_SUNSET = new THREE.Color(0xff9e64);
const SUN_MOON = new THREE.Color(0x8fa8ff);

/**
 * Cập nhật ánh sáng, hướng nắng/trăng và độ sáng đèn phố theo giờ trong ngày (0..24).
 */
export function applyDayNightLighting(rig: DayNightLights, hourFloat: number): void {
  const h = ((hourFloat % 24) + 24) % 24;

  // Sun arc from 6:00 -> 18:00
  const dayT = THREE.MathUtils.clamp((h - 6) / 12, 0, 1);
  const sunAngle = dayT * Math.PI;
  const sunX = Math.cos(sunAngle) * 26;
  const sunY = Math.max(8, Math.sin(sunAngle) * 32);
  rig.sun.position.set(sunX, sunY, 14);

  let nightFactor = 0;

  if (h >= 5 && h < 8) {
    const t = (h - 5) / 3;
    rig.skyColor.copy(SKY_NIGHT).lerp(SKY_MORNING, t);
    rig.sun.color.copy(SUN_SUNSET).lerp(SUN_DAY, t);
    rig.ambient.intensity = THREE.MathUtils.lerp(0.45, 0.95, t);
    rig.sun.intensity = THREE.MathUtils.lerp(0.55, 1.35, t);
    nightFactor = 1 - t;
  } else if (h >= 8 && h < 16) {
    const t = (h - 8) / 8;
    rig.skyColor.copy(SKY_MORNING).lerp(SKY_NOON, Math.sin(t * Math.PI));
    rig.sun.color.copy(SUN_DAY);
    rig.ambient.intensity = 1.0;
    rig.sun.intensity = 1.45;
    nightFactor = 0;
  } else if (h >= 16 && h < 19.5) {
    const t = (h - 16) / 3.5;
    if (t < 0.5) {
      rig.skyColor.copy(SKY_NOON).lerp(SKY_SUNSET, t * 2);
      rig.sun.color.copy(SUN_DAY).lerp(SUN_SUNSET, t * 2);
    } else {
      rig.skyColor.copy(SKY_SUNSET).lerp(SKY_NIGHT, (t - 0.5) * 2);
      rig.sun.color.copy(SUN_SUNSET).lerp(SUN_MOON, (t - 0.5) * 2);
    }
    rig.ambient.intensity = THREE.MathUtils.lerp(0.95, 0.45, t);
    rig.sun.intensity = THREE.MathUtils.lerp(1.35, 0.55, t);
    nightFactor = t;
  } else {
    rig.skyColor.copy(SKY_NIGHT);
    rig.sun.color.copy(SUN_MOON);
    rig.ambient.intensity = 0.45;
    rig.sun.intensity = 0.52;
    nightFactor = 1;
  }

  for (const mat of rig.nightGlowMaterials) {
    mat.emissiveIntensity = 0.25 + nightFactor * 1.35;
  }
}
