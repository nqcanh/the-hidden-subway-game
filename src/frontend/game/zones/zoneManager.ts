import * as THREE from "three";
import type { SeasonTheme } from "@/shared/types/game";
import { buildDowntownZone } from "./downtownZone";
import { buildFptCampusZone } from "./fptCampusZone";
import { buildSubwayZone } from "./subwayZone";
import type { CircleObstacle } from "../types";
import type { ZoneBuildResult, ZoneId, ZoneInteractable } from "./types";

export const HERITAGE_INTERACTABLES: ZoneInteractable[] = [
  {
    id: "heritage-to-subway",
    label: "🚇 Xuống Ga Tàu Điện Ngầm Ẩn",
    kind: "subway-portal",
    x: -14,
    z: 25.0,
    radius: 2.6,
    targetZone: "subway",
  },
];

export class ZoneManager {
  private currentZoneId: ZoneId = "heritage";
  private activeDynamicZone: ZoneBuildResult | null = null;
  private heritageObjects: THREE.Object3D[] = [];
  private currentHour = 9;
  private currentSeasonTheme: SeasonTheme = "festive-blend";

  constructor(
    private readonly scene: THREE.Scene,
    private readonly playerGroup: THREE.Object3D,
    private readonly heritageObstacles: CircleObstacle[],
    private readonly heritageOccludables: THREE.Object3D[],
    private readonly heritageColliders: THREE.Object3D[],
    private readonly heritageBounds: { minX: number; maxX: number; minZ: number; maxZ: number },
  ) {
    this.heritageObjects = this.scene.children.filter((obj) => obj !== this.playerGroup);
  }

  public getZoneId(): ZoneId {
    return this.currentZoneId;
  }

  public switchZone(nextZone: ZoneId): { x: number; z: number } {
    if (this.activeDynamicZone) {
      this.scene.remove(this.activeDynamicZone.group);
      this.activeDynamicZone.dispose();
      this.activeDynamicZone = null;
    }

    this.currentZoneId = nextZone;
    const isHeritage = nextZone === "heritage";
    for (const obj of this.heritageObjects) {
      obj.visible = isHeritage;
    }

    if (isHeritage) {
      const spawn = { x: -11.5, z: 24.0 };
      this.playerGroup.position.set(spawn.x, 0, spawn.z);
      return spawn;
    }

    const built =
      nextZone === "subway"
        ? buildSubwayZone()
        : nextZone === "fpt-campus"
          ? buildFptCampusZone()
          : buildDowntownZone();
    built.setTimeOfDay?.(this.currentHour);
    built.setSeasonTheme?.(this.currentSeasonTheme);
    this.activeDynamicZone = built;
    this.scene.add(built.group);
    this.playerGroup.position.set(built.spawnPoint.x, 0, built.spawnPoint.z);
    return built.spawnPoint;
  }

  public setTimeOfDay(hour: number): void {
    this.currentHour = hour;
    this.activeDynamicZone?.setTimeOfDay?.(hour);
  }

  public setSeasonTheme(theme: SeasonTheme): void {
    this.currentSeasonTheme = theme;
    this.activeDynamicZone?.setSeasonTheme?.(theme);
  }

  public getObstacles(): CircleObstacle[] {
    return this.activeDynamicZone ? this.activeDynamicZone.obstacles : this.heritageObstacles;
  }

  public getOccludables(): THREE.Object3D[] {
    return this.activeDynamicZone ? this.activeDynamicZone.occludables : this.heritageOccludables;
  }

  public getColliders(): THREE.Object3D[] {
    return this.activeDynamicZone ? this.activeDynamicZone.colliders : this.heritageColliders;
  }

  public getBounds(): { minX: number; maxX: number; minZ: number; maxZ: number } {
    return this.activeDynamicZone ? this.activeDynamicZone.bounds : this.heritageBounds;
  }

  public getNearestInteractable(pos: THREE.Vector3): ZoneInteractable | null {
    const list = this.activeDynamicZone ? this.activeDynamicZone.interactables : HERITAGE_INTERACTABLES;
    let best: ZoneInteractable | null = null;
    let bestDist = Infinity;
    for (const item of list) {
      const d = Math.hypot(pos.x - item.x, pos.z - item.z);
      if (d <= item.radius && d < bestDist) {
        best = item;
        bestDist = d;
      }
    }
    return best;
  }

  public update(elapsed: number, dt: number, reducedMotion: boolean): void {
    this.activeDynamicZone?.update(elapsed, dt, reducedMotion);
  }
}
