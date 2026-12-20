"use client";
import Link from "next/link";
import { useCallback, useEffect, useId, useRef, useState, type FormEvent } from "react";
import * as THREE from "three";
import { ChatPanel, type ChatMessageItem } from "./ChatPanel";
import { InventoryModal, type InventoryItemView } from "./InventoryModal";
import { PlayerHud, type ZoneSummary } from "./PlayerHud";
import { QuestLogModal } from "./QuestLogModal";
import { ShopJobModal, type CityJobOption, type ShopCatalogItem } from "./ShopJobModal";
import { SubwayMapModal } from "./SubwayMapModal";
import { VenueModal } from "./VenueModal";
import { FptClassroomGame, type FptSubjectId } from "./minigames/FptClassroomGame";
import {
  computeClientGameClock,
  countClaimableQuests,
  incrementClientQuest,
  loadQuestProgress,
  saveQuestProgress,
} from "@/frontend/lib/cityClock";
import type {
  CityJobEntry,
  EconomyCatalogEntry,
  GameClockMode,
  QuestEntry,
  QuestProgressState,
  SeasonTheme,
  VenueId,
} from "@/shared/types/game";
import { getTrainState } from "@/frontend/game/zones/subwaySchedule";
import type { ZoneInteractable } from "@/frontend/game/zones/types";
import { ZoneManager } from "@/frontend/game/zones/zoneManager";
import { Disclaimer } from "@/frontend/components/reading/Disclaimer";
import { HistoryClient } from "@/frontend/components/reading/HistoryClient";
import { FORTUNE_TITLES, HOURS, HOUR_VALUE } from "@/frontend/components/reading/ReadingClient";
import { getStampLabel, ResultView } from "@/frontend/components/reading/ResultView";
import { TarotDeckPicker } from "@/frontend/components/reading/TarotDeckPicker";
import {
  ACCESSORY_OPTIONS,
  ChibiCharacter,
  DEFAULT_CUSTOMIZATION,
  HAIR_COLORS,
  HAIR_STYLES,
  OUTFIT_PRESETS,
  PANTS_COLORS,
  SHIRT_COLORS,
  SKIN_COLORS,
} from "@/frontend/game/chibiCharacter";
import { createExteriorScene } from "@/frontend/game/exteriorScene";
import { OrbitCameraController } from "@/frontend/game/cameraController";
import { computeCameraRelativeMove } from "@/frontend/game/movement";
import { createNpcManager } from "@/frontend/game/npcManager";
import { RemotePlayerManager } from "@/frontend/game/remotePlayerManager";
import { ensureAnonymousSession } from "@/frontend/services/supabase-client";
import { SupabaseRealtimeService } from "@/frontend/services/realtime";
import { getAnimDuration, prefersReducedMotion } from "@/frontend/game/reducedMotion";
import { createStationManager, type StationManager } from "@/frontend/game/stations/stationManager";
import { createTempleScene, type TempleSceneContext } from "@/frontend/game/templeScene";
import type { CharacterCustomization, StationId } from "@/frontend/game/types";
import { useReadingStream } from "@/frontend/hooks/useReadingStream";
import { useSpeech } from "@/frontend/hooks/useSpeech";
import { loadHistory, saveReadingToHistory } from "@/frontend/lib/history";
import { ZODIAC_NAMES, type FortuneType } from "@/shared/constants/fortune";
import type { ReadingRequestDto } from "@/shared/types/api";

const CUSTOMIZATION_STORAGE_KEY = "chua-linh-customization";
type WardrobeTab = "toc" | "ao" | "quan" | "phu-kien" | "mau-da";

const WARDROBE_TABS: Array<{ id: WardrobeTab; label: string }> = [
  { id: "toc", label: "Tóc" },
  { id: "ao", label: "Áo" },
  { id: "quan", label: "Quần" },
  { id: "phu-kien", label: "Phụ kiện" },
  { id: "mau-da", label: "Màu da" },
];

const STATION_PILLS: Array<{ id: StationId; label: string }> = [
  { id: "xin-que", label: "🎋 Xin quẻ" },
  { id: "tu-vi", label: "📜 Tử vi / Bát tự" },
  { id: "can-xuong", label: "⚖️ Cân xương" },
  { id: "tarot", label: "🃏 Tarot" },
  { id: "hoang-dao", label: "✨ Hoàng đạo / Thần số" },
];

export function TempleGameClient() {
  const formId = useId();
  const canvasRootRef = useRef<HTMLDivElement | null>(null);
  const joyZoneRef = useRef<HTMLDivElement | null>(null);
  const joyKnobRef = useRef<HTMLDivElement | null>(null);

  const { text, computed, status, blocked, error, start: startReading, retry } = useReadingStream();
  const speech = useSpeech();

  // Character & Game UI state
  const [customization, setCustomization] = useState<CharacterCustomization>(DEFAULT_CUSTOMIZATION);
  const [wardrobeTab, setWardrobeTab] = useState<WardrobeTab>("toc");
  const [started, setStarted] = useState(false);
  const [setupOpen, setSetupOpen] = useState(true);
  const playerName = customization.name;
  const [nearbyStation, setNearbyStation] = useState<{ id: StationId; name: string } | null>(null);
  const [busyAnim, setBusyAnim] = useState(false);
  const [resultOpen, setResultOpen] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [mapOpen, setMapOpen] = useState(false);
  const [inventoryOpen, setInventoryOpen] = useState(false);
  const [historyCount, setHistoryCount] = useState(0);
  const [overviewMode, setOverviewMode] = useState(false);
  const [zoneId, setZoneId] = useState<ZoneSummary["id"]>("heritage");
  const [nearbyInteractable, setNearbyInteractable] = useState<ZoneInteractable | null>(null);
  const [shopJobMode, setShopJobMode] = useState<"shop" | "job" | null>(null);
  const [trainModalOpen, setTrainModalOpen] = useState(false);
  const [economyBusy, setEconomyBusy] = useState(false);
  const [coins, setCoins] = useState(50);
  const [energy, setEnergy] = useState(100);
  const [jobTitle, setJobTitle] = useState("Cư dân mới");
  const [clockMode, setClockMode] = useState<GameClockMode>("accelerated");
  const [clockEpochMs] = useState(() => Date.now());
  const [gameClock, setGameClock] = useState(() =>
    computeClientGameClock(Date.now(), "accelerated", Date.now()),
  );
  const [seasonTheme, setSeasonTheme] = useState<SeasonTheme>("festive-blend");
  const [activeVenueId, setActiveVenueId] = useState<VenueId | null>(null);
  const [fptClassSubject, setFptClassSubject] = useState<FptSubjectId | null>(null);
  const [skillLevel, setSkillLevel] = useState(0);
  const [questLogOpen, setQuestLogOpen] = useState(false);
  const [questProgress, setQuestProgress] = useState<QuestProgressState>(() => loadQuestProgress());
  const [visitedVenues, setVisitedVenues] = useState<VenueId[]>([]);
  const [luckyClaimedToday, setLuckyClaimedToday] = useState(false);
  const [inventory, setInventory] = useState<InventoryItemView[]>([]);
  const [onlineCount, setOnlineCount] = useState(1);
  const [isOfflineMode, setIsOfflineMode] = useState(true);
  const [chatMessages, setChatMessages] = useState<ChatMessageItem[]>([]);
  const [toast, setToast] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  // Active reading type (drives ResultView + API)
  const [activeFortuneType, setActiveFortuneType] = useState<FortuneType>("xin-que");

  // Station form states
  const [xinQueTopic, setXinQueTopic] = useState("tinh-duyen");
  const [tuViSubTab, setTuViSubTab] = useState<"tu-vi" | "bat-tu">("tu-vi");
  const [zodiacSubTab, setZodiacSubTab] = useState<"zodiac" | "than-so-hoc">("zodiac");
  const [gender, setGender] = useState<"nam" | "nu">("nam");
  const [tuViTopic, setTuViTopic] = useState("tong-quan");
  const [targetYear, setTargetYear] = useState(new Date().getFullYear());
  const [birthDate, setBirthDate] = useState("1995-08-20");
  const [hourIdx, setHourIdx] = useState("4");
  const [zodiacMode, setZodiacMode] = useState<"horoscope" | "compatibility">("horoscope");
  const [period, setPeriod] = useState("day");
  const [signA, setSignA] = useState<string>(ZODIAC_NAMES[0]);
  const [signB, setSignB] = useState<string>(ZODIAC_NAMES[4]);
  const [spread, setSpread] = useState<"single" | "three" | "celtic">("three");
  const [selectedIndices, setSelectedIndices] = useState<number[]>([]);
  const [question, setQuestion] = useState("");
  const [followUp, setFollowUp] = useState("");

  // Mutable refs for 60fps Three.js loop
  const templeRef = useRef<TempleSceneContext | null>(null);
  const stationsRef = useRef<StationManager | null>(null);
  const playerRef = useRef<ChibiCharacter | null>(null);
  const startedRef = useRef(false);
  const busyRef = useRef(false);
  const modalOpenRef = useRef(true);
  const setupOpenRef = useRef(true);
  const previewYawRef = useRef(0);
  const dragSetupRef = useRef(false);
  const orbitCamRef = useRef<OrbitCameraController | null>(null);
  const zoneManagerRef = useRef<ZoneManager | null>(null);
  const remotePlayersRef = useRef<RemotePlayerManager | null>(null);
  const realtimeRef = useRef<SupabaseRealtimeService | null>(null);
  const accessTokenRef = useRef<string | null>(null);
  const userIdRef = useRef<string | null>(null);
  const zoomRef = useRef(4.6);
  const keysRef = useRef(new Set<string>());
  const joystickRef = useRef({ x: 0, y: 0 });
  const joyPointerRef = useRef<number | null>(null);
  const lastPayloadRef = useRef<ReadingRequestDto | null>(null);
  const savedRunRef = useRef(false);
  const activeFortuneRef = useRef<FortuneType>("xin-que");
  const overviewRef = useRef(false);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast((cur) => (cur === msg ? null : cur)), 2500);
  }, []);

  const travelToZone = useCallback(
    (nextZone: ZoneSummary["id"], toastMsg: string) => {
      orbitCamRef.current?.resetOccludables();
      remotePlayersRef.current?.clear();
      const spawn = zoneManagerRef.current?.switchZone(nextZone) ?? { x: 0, z: 0 };
      setZoneId(nextZone);
      setNearbyInteractable(null);
      if (userIdRef.current && realtimeRef.current) {
        void realtimeRef.current.joinZone(nextZone, {
          userId: userIdRef.current,
          name: customization.name,
          jobTitle,
          customization,
          x: spawn.x,
          z: spawn.z,
          rotY: playerRef.current?.getYaw() ?? 0,
        });
      }
      showToast(toastMsg);
    },
    [customization, jobTitle, showToast],
  );

  useEffect(() => {
    startedRef.current = started;
  }, [started]);

  useEffect(() => {
    overviewRef.current = overviewMode;
  }, [overviewMode]);

  useEffect(() => {
    modalOpenRef.current =
      setupOpen ||
      resultOpen ||
      historyOpen ||
      mapOpen ||
      inventoryOpen ||
      shopJobMode !== null ||
      trainModalOpen ||
      activeVenueId !== null ||
      fptClassSubject !== null ||
      questLogOpen;
    setupOpenRef.current = setupOpen;
  }, [
    activeVenueId,
    fptClassSubject,
    historyOpen,
    inventoryOpen,
    mapOpen,
    questLogOpen,
    resultOpen,
    setupOpen,
    shopJobMode,
    trainModalOpen,
  ]);

  useEffect(() => {
    const tick = () => {
      const next = computeClientGameClock(Date.now(), clockMode, clockEpochMs);
      setGameClock(next);
      zoneManagerRef.current?.setTimeOfDay(next.hour + next.minute / 60);
    };
    tick();
    const id = window.setInterval(tick, 2000);
    return () => window.clearInterval(id);
  }, [clockEpochMs, clockMode]);

  useEffect(() => {
    zoneManagerRef.current?.setSeasonTheme(seasonTheme);
  }, [seasonTheme]);

  const updateCustomization = useCallback((patch: Partial<CharacterCustomization>) => {
    setCustomization((prev) => {
      const next: CharacterCustomization = { ...prev, ...patch };
      playerRef.current?.applyCustomization(next);
      try {
        window.localStorage.setItem(CUSTOMIZATION_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage quota / privacy mode errors
      }
      return next;
    });
  }, []);

  const randomizeCustomization = useCallback(() => {
    const pick = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];
    updateCustomization({
      hairStyle: pick(HAIR_STYLES).id,
      hairColor: pick(HAIR_COLORS).hex,
      shirtColor: pick(SHIRT_COLORS).hex,
      pantsColor: pick(PANTS_COLORS).hex,
      accessory: pick(ACCESSORY_OPTIONS).id,
      skinColor: pick(SKIN_COLORS).hex,
    });
  }, [updateCustomization]);

  const resetCustomization = useCallback(() => {
    updateCustomization({ ...DEFAULT_CUSTOMIZATION });
  }, [updateCustomization]);

  useEffect(() => {
    setHistoryCount(loadHistory().length);
  }, [historyOpen, resultOpen]);

  // Feed completed sentences to TTS as stream arrives
  useEffect(() => {
    if (status === "streaming" || status === "done") {
      speech.feed(text, status === "done");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text, status]);

  // Save completed reading to local encrypted history
  useEffect(() => {
    if (status === "done" && text && computed && !blocked && !savedRunRef.current) {
      savedRunRef.current = true;
      saveReadingToHistory({
        type: activeFortuneRef.current,
        title: FORTUNE_TITLES[activeFortuneRef.current],
        question: question || undefined,
        computed,
        text,
      });
      setHistoryCount(loadHistory().length);
    }
  }, [blocked, computed, question, status, text]);

  // Mount Three.js 3D Temple Scene
  useEffect(() => {
    const root = canvasRootRef.current;
    if (!root) return;

    let initialCfg = DEFAULT_CUSTOMIZATION;
    try {
      const raw = window.localStorage.getItem(CUSTOMIZATION_STORAGE_KEY);
      if (raw) {
        initialCfg = { ...DEFAULT_CUSTOMIZATION, ...(JSON.parse(raw) as Partial<CharacterCustomization>) };
        setCustomization(initialCfg);
      }
    } catch {
      // Ignore invalid localStorage payload
    }

    const temple = createTempleScene(root);
    createExteriorScene(temple.scene, temple.obstacles);
    const stations = createStationManager(temple.scene, temple.obstacles);
    const npcManager = createNpcManager(temple.scene, temple.obstacles);
    const player = new ChibiCharacter(initialCfg, "Khách hành hương");
    player.group.position.set(0, 0, 7.2);
    temple.scene.add(player.group);

    templeRef.current = temple;
    stationsRef.current = stations;
    playerRef.current = player;
    const zoneManager = new ZoneManager(
      temple.scene,
      player.group,
      temple.obstacles,
      temple.occludables,
      temple.colliders,
      temple.bounds,
    );
    zoneManagerRef.current = zoneManager;
    const remotePlayers = new RemotePlayerManager(temple.scene);
    remotePlayersRef.current = remotePlayers;
    const orbitCam = new OrbitCameraController();
    orbitCam.distance = zoomRef.current;
    orbitCamRef.current = orbitCam;

    const clampZoom = (val: number) => THREE.MathUtils.clamp(val, 2.2, 11.0);
    const applyZoomFov = () => {
      orbitCam.distance = zoomRef.current;
      const targetFov = THREE.MathUtils.clamp(38 + zoomRef.current * 3.2, 42, 74);
      if (Math.abs(temple.camera.fov - targetFov) > 0.1) {
        temple.camera.fov = targetFov;
        temple.camera.updateProjectionMatrix();
      }
    };

    const onWheel = (e: WheelEvent) => {
      if (!startedRef.current || modalOpenRef.current) return;
      e.preventDefault();
      zoomRef.current = clampZoom(zoomRef.current + e.deltaY * 0.004);
      applyZoomFov();
    };

    let lastPinchDist = 0;
    const onTouchStart = (e: TouchEvent) => {
      if (e.touches.length === 2) {
        lastPinchDist = Math.hypot(
          e.touches[0].clientX - e.touches[1].clientX,
          e.touches[0].clientY - e.touches[1].clientY,
        );
      }
    };
    const onTouchMove = (e: TouchEvent) => {
      if (!startedRef.current || modalOpenRef.current || e.touches.length !== 2) return;
      e.preventDefault();
      const dist = Math.hypot(
        e.touches[0].clientX - e.touches[1].clientX,
        e.touches[0].clientY - e.touches[1].clientY,
      );
      if (lastPinchDist > 0) {
        zoomRef.current = clampZoom(zoomRef.current - (dist - lastPinchDist) * 0.02);
        applyZoomFov();
      }
      lastPinchDist = dist;
    };

    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && ["INPUT", "SELECT", "TEXTAREA"].includes(target.tagName)) return;
      const k = e.key.toLowerCase();
      if (["w", "a", "s", "d", "arrowup", "arrowdown", "arrowleft", "arrowright"].includes(k)) {
        keysRef.current.add(k);
        if (startedRef.current && !modalOpenRef.current) e.preventDefault();
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      keysRef.current.delete(e.key.toLowerCase());
    };
    const onResize = () => temple.resize();

    let dragLastX = 0;
    let dragLastY = 0;
    let draggingOrbit = false;
    const onPointerDown = (e: PointerEvent) => {
      if (setupOpenRef.current) {
        dragSetupRef.current = true;
        dragLastX = e.clientX;
      } else if (startedRef.current && !modalOpenRef.current) {
        draggingOrbit = true;
        dragLastX = e.clientX;
        dragLastY = e.clientY;
      }
    };
    const onPointerMove = (e: PointerEvent) => {
      if (dragSetupRef.current && setupOpenRef.current) {
        previewYawRef.current += (e.clientX - dragLastX) * 0.014;
        dragLastX = e.clientX;
      } else if (draggingOrbit && startedRef.current && !modalOpenRef.current) {
        orbitCam.handleDrag(e.clientX - dragLastX, e.clientY - dragLastY);
        dragLastX = e.clientX;
        dragLastY = e.clientY;
      }
    };
    const onPointerUp = () => {
      dragSetupRef.current = false;
      draggingOrbit = false;
    };

    root.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);
    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("touchstart", onTouchStart);
    window.addEventListener("touchmove", onTouchMove, { passive: false });
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    window.addEventListener("resize", onResize);

    const clock = new THREE.Clock();
    let rafId = 0;
    let lastNearId: StationId | null = null;
    let lastInteractId: string | null = null;
    let wasMovingPrev = false;

    void (async () => {
      const session = await ensureAnonymousSession();
      if (!session) return;
      accessTokenRef.current = session.accessToken;
      userIdRef.current = session.userId;
      setIsOfflineMode(false);

      try {
        const res = await fetch("/api/player", {
          headers: { Authorization: `Bearer ${session.accessToken}` },
        });
        if (res.ok) {
          const data = (await res.json()) as {
            offline?: boolean;
            player?: { coins: number; job_title: string };
            inventory?: Array<{
              item_id: string;
              name: string;
              kind: "wearable" | "collectible" | "consumable";
              quantity: number;
              wearable_id?: string | null;
            }>;
          };
          if (!data.offline && data.player) {
            setCoins(data.player.coins);
            setJobTitle(data.player.job_title);
          }
          if (data.inventory) {
            setInventory(
              data.inventory.map((i) => ({
                id: i.item_id,
                name: i.name,
                kind: i.kind,
                quantity: i.quantity,
                wearableId: (i.wearable_id as InventoryItemView["wearableId"]) ?? undefined,
              })),
            );
          }
        }
      } catch {
        // Keep local defaults if API fails
      }

      const rt = new SupabaseRealtimeService(session.client, session.userId, {
        onPresenceSync: (players) => {
          setOnlineCount(players.length + 1);
          remotePlayers.syncPresence(players);
        },
        onRemoteMove: (p) => remotePlayers.handleMove(p.userId, p.x, p.z, p.rotY, p.moving),
        onRemoteEmote: (p) => remotePlayers.handleEmote(p.userId, p.emote),
        onRemoteChat: (msg) => {
          remotePlayers.handleChat(msg.userId, msg.text);
          setChatMessages((prev) => [
            ...prev.slice(-40),
            { id: msg.id, sender: msg.sender, text: msg.text, channel: msg.channel, ts: msg.ts },
          ]);
        },
      });
      realtimeRef.current = rt;
      await rt.connectGlobal();
      await rt.joinZone(zoneManager.getZoneId(), {
        userId: session.userId,
        name: customization.name,
        jobTitle: "Cư dân mới",
        customization,
        x: player.group.position.x,
        z: player.group.position.z,
        rotY: player.getYaw(),
      });
    })();

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const dt = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.getElapsedTime();
      const reduced = prefersReducedMotion();

      const curZone = zoneManager.getZoneId();
      if (curZone === "heritage") {
        temple.update(elapsed, player.group.position, reduced);
        npcManager.update(elapsed, reduced);
      } else {
        zoneManager.update(elapsed, dt, reduced);
      }

      if (!startedRef.current || setupOpenRef.current) {
        if (!dragSetupRef.current && !reduced) {
          previewYawRef.current += dt * 0.55;
        }
        player.group.rotation.y = previewYawRef.current;
        const px = player.group.position.x;
        const pz = player.group.position.z;
        temple.camera.position.lerp(new THREE.Vector3(px + 1.0, 1.82, pz + 2.85), reduced ? 1 : 0.14);
        temple.camera.lookAt(px - 0.35, 1.25, pz);
      } else {
        if (!modalOpenRef.current && !busyRef.current) {
          const joy = joystickRef.current;
          const keys = keysRef.current;
          let rawX = joy.x;
          let rawZ = joy.y;
          if (keys.has("a") || keys.has("arrowleft")) rawX -= 1;
          if (keys.has("d") || keys.has("arrowright")) rawX += 1;
          if (keys.has("w") || keys.has("arrowup")) rawZ -= 1;
          if (keys.has("s") || keys.has("arrowdown")) rawZ += 1;

          const { dx, dz } = computeCameraRelativeMove(rawX, rawZ, orbitCam.yaw);
          const isMoving = player.moveWithCollision(
            dx,
            dz,
            dt,
            zoneManager.getObstacles(),
            zoneManager.getBounds(),
            reduced,
          );
          if (isMoving || wasMovingPrev) {
            realtimeRef.current?.sendMove(
              player.group.position.x,
              player.group.position.z,
              player.getYaw(),
              isMoving,
            );
          }
          wasMovingPrev = isMoving;
          remotePlayers.update(dt, reduced);

          const near = curZone === "heritage" ? stations.getNearestStation(player.group.position) : null;
          const nextNearId = near?.id ?? null;
          if (nextNearId !== lastNearId) {
            lastNearId = nextNearId;
            setNearbyStation(near ? { id: near.id, name: near.name } : null);
          }

          const nearInteract = zoneManager.getNearestInteractable(player.group.position);
          const nextInteractId = nearInteract?.id ?? null;
          if (nextInteractId !== lastInteractId) {
            lastInteractId = nextInteractId;
            setNearbyInteractable(nearInteract);
          }
        }

        const finishedStation = stations.updateAnimations(dt, reduced);
        if (finishedStation) {
          busyRef.current = false;
          setBusyAnim(false);
          setResultOpen(true);
        }

        if (overviewRef.current) {
          orbitCam.resetOccludables();
          const highCam = new THREE.Vector3(10, 22, 42);
          temple.camera.position.lerp(highCam, reduced ? 1 : 0.08);
          temple.camera.lookAt(8, 3.0, 10);
        } else {
          orbitCam.update(
            temple.camera,
            player.group.position,
            zoneManager.getOccludables(),
            zoneManager.getColliders(),
            dt,
            reduced,
          );
        }
      }

      temple.renderer.render(temple.scene, temple.camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(rafId);
      void realtimeRef.current?.dispose();
      remotePlayers.clear();
      root.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("resize", onResize);
      temple.dispose();
    };
  }, []);

  const adjustZoom = (delta: number) => {
    const temple = templeRef.current;
    if (!temple) return;
    zoomRef.current = THREE.MathUtils.clamp(zoomRef.current + delta, 2.2, 11.0);
    temple.camera.fov = THREE.MathUtils.clamp(38 + zoomRef.current * 3.2, 42, 74);
    temple.camera.updateProjectionMatrix();
  };

  const teleportToStation = (stationId: StationId) => {
    const player = playerRef.current;
    const stations = stationsRef.current;
    if (!player || !stations || busyRef.current) return;
    const entry = stations.getStationById(stationId);
    if (!entry) return;
    player.group.position.copy(entry.interactPos);
    player.faceTowards(entry.lookTarget.x, entry.lookTarget.z);
    setNearbyStation({ id: entry.id, name: entry.name });
  };

  // Virtual Joystick handlers
  const updateJoy = (cx: number, cy: number) => {
    const zone = joyZoneRef.current;
    const knob = joyKnobRef.current;
    if (!zone || !knob) return;
    const rect = zone.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    const maxR = rect.width * 0.34;
    let dx = cx - centerX;
    let dy = cy - centerY;
    const d = Math.hypot(dx, dy);
    if (d > maxR) {
      dx = (dx / d) * maxR;
      dy = (dy / d) * maxR;
    }
    knob.style.transform = `translate(${dx}px, ${dy}px)`;
    joystickRef.current = { x: dx / maxR, y: dy / maxR };
  };

  const resetJoy = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerId === joyPointerRef.current) {
      joyPointerRef.current = null;
      if (joyKnobRef.current) joyKnobRef.current.style.transform = "translate(0px, 0px)";
      joystickRef.current = { x: 0, y: 0 };
    }
  };

  const handleSetupSubmit = (e: FormEvent) => {
    e.preventDefault();
    const clean = customization.name.trim().slice(0, 16) || "Minh An";
    updateCustomization({ name: clean });
    setSetupOpen(false);
    if (playerRef.current) playerRef.current.group.rotation.y = 0;
    if (!started) {
      setStarted(true);
    } else {
      showToast(`Đã cập nhật: ${clean}`);
    }
  };

  const toggleTarotCard = (idx: number) => {
    const reqCount = spread === "single" ? 1 : spread === "three" ? 3 : 10;
    setSelectedIndices((prev) => {
      if (prev.includes(idx)) return prev.filter((x) => x !== idx);
      if (prev.length >= reqCount) return [...prev.slice(1), idx];
      return [...prev, idx];
    });
  };

  const triggerStationReading = (e: FormEvent) => {
    e.preventDefault();
    if (!nearbyStation || busyRef.current) return;
    const stations = stationsRef.current;
    const player = playerRef.current;
    if (!stations || !player) return;

    const [y, m, d] = birthDate.split("-").map(Number);
    const hour = hourIdx === "unknown" ? null : HOUR_VALUE[Number(hourIdx)];

    let fortuneType: FortuneType = "xin-que";
    let input: Record<string, unknown> = {};

    if (nearbyStation.id === "xin-que") {
      fortuneType = "xin-que";
      input = { topic: xinQueTopic };
    } else if (nearbyStation.id === "can-xuong") {
      fortuneType = "can-xuong";
      input = { y, m, d, hour };
    } else if (nearbyStation.id === "tarot") {
      fortuneType = "tarot";
      input = { spread, selectedIndices };
    } else if (nearbyStation.id === "hoang-dao") {
      if (zodiacSubTab === "than-so-hoc") {
        fortuneType = "than-so-hoc";
        input = { y, m, d, fullName: playerName, targetYear };
      } else {
        fortuneType = "zodiac";
        input =
          zodiacMode === "compatibility"
            ? { mode: "compatibility", signA, signB }
            : { m, d, period };
      }
    } else {
      if (tuViSubTab === "bat-tu") {
        fortuneType = "bat-tu";
        input = { y, m, d, hour };
      } else {
        fortuneType = "tu-vi";
        input = { name: playerName, gender, y, m, d, hour, topic: tuViTopic, targetYear };
      }
    }

    speech.reset();
    savedRunRef.current = false;
    setCopied(false);
    setActiveFortuneType(fortuneType);
    activeFortuneRef.current = fortuneType;

    const payload: ReadingRequestDto = {
      type: fortuneType,
      input,
      question: question || undefined,
    };
    lastPayloadRef.current = payload;

    const entry = stations.getStationById(nearbyStation.id);
    if (entry) player.faceTowards(entry.lookTarget.x, entry.lookTarget.z);

    busyRef.current = true;
    setBusyAnim(true);

    const dur = getAnimDuration(1.5);
    if (nearbyStation.id === "xin-que") stations.xinQue.startAnim(dur);
    else if (nearbyStation.id === "can-xuong") stations.canXuong.startAnim(dur);
    else if (nearbyStation.id === "tarot") stations.tarot.startAnim(dur);
    else if (nearbyStation.id === "hoang-dao") stations.zodiac.startAnim(dur);
    else stations.tuVi.startAnim(dur);

    void startReading(payload);
  };

  const handleFollowUp = (e: FormEvent) => {
    e.preventDefault();
    if (!followUp.trim() || !lastPayloadRef.current) return;
    speech.reset();
    savedRunRef.current = false;
    setCopied(false);
    const tarotData =
      activeFortuneType === "tarot"
        ? (computed as { cards?: Array<{ position: string; name: string; reversed: boolean }> } | null)
        : null;
    void startReading({
      ...lastPayloadRef.current,
      question: followUp.trim(),
      followUpContext: {
        previousExcerpt: text.slice(0, 600),
        tarotCards: tarotData?.cards,
      },
    });
    setFollowUp("");
  };

  const handleCopyResult = async () => {
    const shareText = `[Chùa Linh - ${FORTUNE_TITLES[activeFortuneType]}]\n\n${text}\n\n(Nội dung mang tính giải trí và tham khảo)`;
    try {
      await navigator.clipboard.writeText(shareText);
      setCopied(true);
      showToast("Đã chép kết quả vào bộ nhớ tạm!");
    } catch {
      showToast("Không thể tự động chép trên trình duyệt này.");
    }
  };

  const closeResultModal = () => {
    speech.stop();
    setResultOpen(false);
  };

  const requiredTarotCount = spread === "single" ? 1 : spread === "three" ? 3 : 10;
  const busyAi = status === "loading" || status === "streaming";

  return (
    <div className="temple-viewport">
      <div id="canvas-root" ref={canvasRootRef} aria-label="Không gian 3D Chùa Linh" />

      {toast && (
        <div className="toast show" role="status" aria-live="polite">
          {toast}
        </div>
      )}

      {/* Setup Character Modal */}
      {setupOpen && (
        <div id="setup-overlay" role="dialog" aria-modal="true" aria-labelledby="setup-heading">
          <div className="glass-panel setup-card">
            <h1 id="setup-heading" className="setup-title">
              🏮 Chùa Linh — Huyền Học AI
            </h1>
            <p style={{ margin: "0 0 12px", fontSize: "0.92rem" }}>
              Nhập vai khách hành hương dạo bước trong chùa 3D: Xin quẻ, Tử vi 12 cung, Cân xương,
              Tarot, Cung hoàng đạo, Bát tự &amp; Thần số học với AI Gemini và giọng đọc tiếng Việt.
            </p>

            <form onSubmit={handleSetupSubmit}>
              <div className="form-field">
                <label className="form-label" htmlFor={`${formId}-player-name`}>
                  Tên nhân vật (tối đa 16 ký tự)
                </label>
                <input
                  id={`${formId}-player-name`}
                  className="input-control"
                  type="text"
                  maxLength={16}
                  value={customization.name}
                  onChange={(e) => updateCustomization({ name: e.target.value })}
                  placeholder="Nhập tên của bạn"
                  required
                />
              </div>

              <div className="form-field">
                <span className="form-label">Bộ trang phục dựng sẵn</span>
                <div className="preset-row">
                  {OUTFIT_PRESETS.map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      className="mini-pill"
                      onClick={() => updateCustomization(preset.config)}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="form-field">
                <span className="form-label">Tùy chỉnh tủ đồ 5 mục (kéo nhân vật để xoay 360°)</span>
                <div className="tab-row" role="tablist" aria-label="Tùy chỉnh nhân vật">
                  {WARDROBE_TABS.map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      role="tab"
                      className="mini-pill"
                      aria-selected={wardrobeTab === t.id}
                      onClick={() => setWardrobeTab(t.id)}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>

                {wardrobeTab === "toc" && (
                  <div style={{ marginTop: 8 }}>
                    <div className="preset-row">
                      {HAIR_STYLES.map((st) => (
                        <button
                          key={st.id}
                          type="button"
                          className="mini-pill"
                          aria-pressed={customization.hairStyle === st.id}
                          onClick={() => updateCustomization({ hairStyle: st.id })}
                        >
                          {st.label}
                        </button>
                      ))}
                    </div>
                    <div className="swatch-grid">
                      {HAIR_COLORS.map((c) => (
                        <button
                          key={c.hex}
                          type="button"
                          className="swatch-btn"
                          aria-pressed={customization.hairColor === c.hex}
                          onClick={() => updateCustomization({ hairColor: c.hex })}
                        >
                          <span
                            className="swatch-dot"
                            style={{ background: `#${c.hex.toString(16).padStart(6, "0")}` }}
                          />
                          <span>{c.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {wardrobeTab === "ao" && (
                  <div className="swatch-grid">
                    {SHIRT_COLORS.map((c) => (
                      <button
                        key={c.hex}
                        type="button"
                        className="swatch-btn"
                        aria-pressed={customization.shirtColor === c.hex}
                        onClick={() => updateCustomization({ shirtColor: c.hex })}
                      >
                        <span
                          className="swatch-dot"
                          style={{ background: `#${c.hex.toString(16).padStart(6, "0")}` }}
                        />
                        <span>{c.label}</span>
                      </button>
                    ))}
                  </div>
                )}

                {wardrobeTab === "quan" && (
                  <div className="swatch-grid">
                    {PANTS_COLORS.map((c) => (
                      <button
                        key={c.hex}
                        type="button"
                        className="swatch-btn"
                        aria-pressed={customization.pantsColor === c.hex}
                        onClick={() => updateCustomization({ pantsColor: c.hex })}
                      >
                        <span
                          className="swatch-dot"
                          style={{ background: `#${c.hex.toString(16).padStart(6, "0")}` }}
                        />
                        <span>{c.label}</span>
                      </button>
                    ))}
                  </div>
                )}

                {wardrobeTab === "phu-kien" && (
                  <div className="swatch-grid">
                    {ACCESSORY_OPTIONS.map((a) => (
                      <button
                        key={a.id}
                        type="button"
                        className="mini-pill"
                        aria-pressed={customization.accessory === a.id}
                        onClick={() => updateCustomization({ accessory: a.id })}
                      >
                        {a.label}
                      </button>
                    ))}
                  </div>
                )}

                {wardrobeTab === "mau-da" && (
                  <div className="swatch-grid">
                    {SKIN_COLORS.map((c) => (
                      <button
                        key={c.hex}
                        type="button"
                        className="swatch-btn"
                        aria-pressed={customization.skinColor === c.hex}
                        onClick={() => updateCustomization({ skinColor: c.hex })}
                      >
                        <span
                          className="swatch-dot"
                          style={{ background: `#${c.hex.toString(16).padStart(6, "0")}` }}
                        />
                        <span>{c.label}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div className="wardrobe-actions">
                <button type="button" className="btn btn-secondary" onClick={randomizeCustomization}>
                  🎲 Ngẫu nhiên
                </button>
                <button type="button" className="btn btn-secondary" onClick={resetCustomization}>
                  ↺ Mặc định
                </button>
              </div>

              <button type="submit" className="btn btn-primary" style={{ width: "100%" }}>
                {started ? "Cập nhật & Tiếp tục" : "Vào chùa"}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* HUD Layer */}
      {started && (
        <div id="hud-layer" className="active">
          <PlayerHud
            playerName={playerName}
            jobTitle={jobTitle}
            coins={coins}
            energy={energy}
            clock={gameClock}
            clockMode={clockMode}
            seasonTheme={seasonTheme}
            claimableQuestCount={countClaimableQuests(questProgress)}
            zoneId={zoneId}
            onlineCount={onlineCount}
            isOfflineMode={isOfflineMode}
            busyAnim={busyAnim}
            nearbyLabel={nearbyStation?.name ?? null}
            nearbyStationId={nearbyStation?.id ?? null}
            stationPills={STATION_PILLS}
            overviewMode={overviewMode}
            historyCount={historyCount}
            inventoryCount={inventory.reduce((sum, i) => sum + i.quantity, 0)}
            onTeleportStation={teleportToStation}
            onAdjustZoom={adjustZoom}
            onToggleOverview={() => setOverviewMode((v) => !v)}
            onOpenSetup={() => setSetupOpen(true)}
            onOpenHistory={() => setHistoryOpen(true)}
            onOpenMap={() => setMapOpen(true)}
            onOpenInventory={() => setInventoryOpen(true)}
            onOpenQuests={() => setQuestLogOpen(true)}
            onToggleClockMode={() =>
              setClockMode((m) => (m === "accelerated" ? "realtime" : "accelerated"))
            }
            onCycleSeasonTheme={() =>
              setSeasonTheme((cur) =>
                cur === "festive-blend" ? "christmas" : cur === "christmas" ? "tet" : "festive-blend",
              )
            }
            onTriggerEmote={(em) => {
              playerRef.current?.triggerEmote(em);
              realtimeRef.current?.sendEmote(em);
            }}
          />

          <div className="hud-bottom">
            <div
              id="joystick-zone"
              ref={joyZoneRef}
              aria-label="Joystick điều khiển di chuyển"
              onPointerDown={(e) => {
                joyPointerRef.current = e.pointerId;
                e.currentTarget.setPointerCapture(e.pointerId);
                updateJoy(e.clientX, e.clientY);
              }}
              onPointerMove={(e) => {
                if (e.pointerId === joyPointerRef.current) updateJoy(e.clientX, e.clientY);
              }}
              onPointerUp={resetJoy}
              onPointerCancel={resetJoy}
            >
              <div id="joystick-knob" ref={joyKnobRef} />
            </div>

            {nearbyInteractable && !nearbyStation && !busyAnim && !resultOpen && (
              <div className="glass-panel" style={{ padding: "10px 14px", pointerEvents: "auto" }}>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => {
                    if (nearbyInteractable.kind === "subway-portal" && nearbyInteractable.targetZone) {
                      travelToZone(
                        nearbyInteractable.targetZone,
                        `Đã đến ${nearbyInteractable.targetZone === "subway" ? "Ga Tàu Ngầm Ẩn" : nearbyInteractable.targetZone === "downtown" ? "Phố Trung Tâm" : "Khu Di Sản"}`,
                      );
                    } else if (nearbyInteractable.kind === "subway-train") {
                      setTrainModalOpen(true);
                    } else if (nearbyInteractable.kind === "job-kiosk") {
                      setShopJobMode("job");
                    } else if (nearbyInteractable.kind === "city-shop") {
                      setShopJobMode("shop");
                    } else if (nearbyInteractable.kind === "venue" && nearbyInteractable.venueId) {
                      const vId = nearbyInteractable.venueId;
                      if (vId === "fpt-classroom") {
                        const subj: FptSubjectId =
                          nearbyInteractable.id === "fpt-class-english"
                            ? "english"
                            : nearbyInteractable.id === "fpt-class-business"
                              ? "business"
                              : "coding";
                        setFptClassSubject(subj);
                      } else {
                        setActiveVenueId(vId);
                        if (!visitedVenues.includes(vId)) {
                          setVisitedVenues((prev) => [...prev, vId]);
                          setQuestProgress((prev) => incrementClientQuest(prev, "quest-explore-downtown"));
                        }
                      }
                    } else if (nearbyInteractable.kind === "festival-lucky") {
                      if (luckyClaimedToday) {
                        showToast("🎄🧧 Bạn đã nhận Bao Lì Xì hôm nay rồi! Hãy dạo phố thêm nhé.");
                      } else {
                        setLuckyClaimedToday(true);
                        setCoins((c) => c + 35);
                        setEnergy((en) => Math.min(100, en + 20));
                        setQuestProgress((prev) => incrementClientQuest(prev, "quest-festive-luck"));
                        showToast("🧧 Chúc mừng Giáng Sinh & Năm Mới! +35 Xu & +20 Năng lượng!");
                      }
                    } else if (nearbyInteractable.kind === "lore-npc") {
                      showToast("Trưởng Ga: 'Chuyến tàu ngầm này nối quá khứ Chùa Linh với Phố Trung Tâm!'");
                    }
                  }}
                >
                  {nearbyInteractable.label}
                </button>
              </div>
            )}

            {!nearbyStation && !busyAnim && !resultOpen && (
              <ChatPanel
                messages={chatMessages}
                onSendMessage={(msgText, channel) => {
                  playerRef.current?.setChatBubble(msgText);
                  realtimeRef.current?.sendChat(playerName, msgText, channel);
                  setChatMessages((prev) => [
                    ...prev.slice(-40),
                    {
                      id: `${Date.now()}-${Math.random()}`,
                      sender: playerName,
                      text: msgText,
                      channel,
                      ts: Date.now(),
                    },
                  ]);
                }}
              />
            )}

            {nearbyStation && !busyAnim && !resultOpen && (
              <form
                id="station-box"
                className="glass-panel visible"
                aria-live="polite"
                onSubmit={triggerStationReading}
              >
                <div className="station-header">
                  <h3>{nearbyStation.name}</h3>
                  <Link
                    href={
                      nearbyStation.id === "xin-que"
                        ? "/tu-vi"
                        : nearbyStation.id === "hoang-dao"
                          ? "/cung-hoang-dao"
                          : `/${nearbyStation.id}`
                    }
                    className="station-ext-link"
                  >
                    Mở trang riêng ↗
                  </Link>
                </div>

                {nearbyStation.id === "xin-que" && (
                  <div className="pill-row" role="group" aria-label="Chủ đề xin quẻ">
                    {[
                      ["tinh-duyen", "Tình duyên"],
                      ["su-nghiep", "Sự nghiệp"],
                      ["tai-loc", "Tài lộc"],
                      ["suc-khoe", "Sức khỏe"],
                    ].map(([val, lbl]) => (
                      <button
                        key={val}
                        type="button"
                        className="topic-btn"
                        aria-pressed={xinQueTopic === val}
                        onClick={() => setXinQueTopic(val)}
                      >
                        {lbl}
                      </button>
                    ))}
                  </div>
                )}

                {nearbyStation.id === "tu-vi" && (
                  <>
                    <div className="pill-row" role="group" aria-label="Chọn bộ môn Đông phương">
                      <button
                        type="button"
                        className="topic-btn"
                        aria-pressed={tuViSubTab === "tu-vi"}
                        onClick={() => setTuViSubTab("tu-vi")}
                      >
                        Tử vi 12 cung
                      </button>
                      <button
                        type="button"
                        className="topic-btn"
                        aria-pressed={tuViSubTab === "bat-tu"}
                        onClick={() => setTuViSubTab("bat-tu")}
                      >
                        Bát tự Tứ trụ
                      </button>
                    </div>
                    <div className="grid-2">
                      <div>
                        <label className="form-label" htmlFor={`${formId}-gdate`}>
                          Ngày sinh
                        </label>
                        <input
                          id={`${formId}-gdate`}
                          className="input-control"
                          type="date"
                          required
                          value={birthDate}
                          onChange={(e) => setBirthDate(e.target.value)}
                        />
                      </div>
                      <div>
                        <label className="form-label" htmlFor={`${formId}-ghour`}>
                          Giờ sinh
                        </label>
                        <select
                          id={`${formId}-ghour`}
                          className="select-control"
                          value={hourIdx}
                          onChange={(e) => setHourIdx(e.target.value)}
                        >
                          <option value="unknown">Không biết</option>
                          {HOURS.map((h, i) => (
                            <option key={h} value={i}>
                              {h}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                    {tuViSubTab === "tu-vi" && (
                      <div className="grid-3">
                        <select
                          aria-label="Giới tính"
                          className="select-control"
                          value={gender}
                          onChange={(e) => setGender(e.target.value as "nam" | "nu")}
                        >
                          <option value="nam">Nam</option>
                          <option value="nu">Nữ</option>
                        </select>
                        <select
                          aria-label="Chủ đề Tử vi"
                          className="select-control"
                          value={tuViTopic}
                          onChange={(e) => setTuViTopic(e.target.value)}
                        >
                          <option value="tong-quan">Tổng quan</option>
                          <option value="su-nghiep">Sự nghiệp</option>
                          <option value="tinh-duyen">Tình duyên</option>
                          <option value="tai-loc">Tài lộc</option>
                        </select>
                        <input
                          aria-label="Năm xem hạn"
                          className="input-control"
                          type="number"
                          min={1950}
                          max={2099}
                          value={targetYear}
                          onChange={(e) =>
                            setTargetYear(Number(e.target.value) || new Date().getFullYear())
                          }
                        />
                      </div>
                    )}
                  </>
                )}

                {nearbyStation.id === "can-xuong" && (
                  <div className="grid-2">
                    <div>
                      <label className="form-label" htmlFor={`${formId}-cxdate`}>
                        Ngày sinh (dương)
                      </label>
                      <input
                        id={`${formId}-cxdate`}
                        className="input-control"
                        type="date"
                        required
                        value={birthDate}
                        onChange={(e) => setBirthDate(e.target.value)}
                      />
                    </div>
                    <div>
                      <label className="form-label" htmlFor={`${formId}-cxhour`}>
                        Giờ sinh
                      </label>
                      <select
                        id={`${formId}-cxhour`}
                        className="select-control"
                        value={hourIdx}
                        onChange={(e) => setHourIdx(e.target.value)}
                      >
                        <option value="unknown">Không biết</option>
                        {HOURS.map((h, i) => (
                          <option key={h} value={i}>
                            {h}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                )}

                {nearbyStation.id === "tarot" && (
                  <>
                    <select
                      aria-label="Kiểu trải bài Tarot"
                      className="select-control"
                      value={spread}
                      onChange={(e) => {
                        setSpread(e.target.value as "single" | "three" | "celtic");
                        setSelectedIndices([]);
                      }}
                    >
                      <option value="single">1 lá (Thông điệp)</option>
                      <option value="three">3 lá (Quá khứ – Hiện tại – Tương lai)</option>
                      <option value="celtic">Celtic Cross (10 lá)</option>
                    </select>
                    <TarotDeckPicker
                      requiredCount={requiredTarotCount}
                      selectedIndices={selectedIndices}
                      onToggle={toggleTarotCard}
                      onClear={() => setSelectedIndices([])}
                    />
                  </>
                )}

                {nearbyStation.id === "hoang-dao" && (
                  <>
                    <div className="pill-row" role="group" aria-label="Chọn bộ môn Tây phương">
                      <button
                        type="button"
                        className="topic-btn"
                        aria-pressed={zodiacSubTab === "zodiac"}
                        onClick={() => setZodiacSubTab("zodiac")}
                      >
                        Cung hoàng đạo
                      </button>
                      <button
                        type="button"
                        className="topic-btn"
                        aria-pressed={zodiacSubTab === "than-so-hoc"}
                        onClick={() => setZodiacSubTab("than-so-hoc")}
                      >
                        Thần số học
                      </button>
                    </div>
                    {zodiacSubTab === "zodiac" ? (
                      <>
                        <div className="pill-row">
                          <button
                            type="button"
                            className="topic-btn"
                            aria-pressed={zodiacMode === "horoscope"}
                            onClick={() => setZodiacMode("horoscope")}
                          >
                            Vận trình cung
                          </button>
                          <button
                            type="button"
                            className="topic-btn"
                            aria-pressed={zodiacMode === "compatibility"}
                            onClick={() => setZodiacMode("compatibility")}
                          >
                            Hợp 2 cung
                          </button>
                        </div>
                        {zodiacMode === "horoscope" ? (
                          <div className="grid-2">
                            <input
                              aria-label="Ngày sinh"
                              className="input-control"
                              type="date"
                              required
                              value={birthDate}
                              onChange={(e) => setBirthDate(e.target.value)}
                            />
                            <select
                              aria-label="Khoảng thời gian"
                              className="select-control"
                              value={period}
                              onChange={(e) => setPeriod(e.target.value)}
                            >
                              <option value="day">Hôm nay</option>
                              <option value="week">Tuần này</option>
                              <option value="month">Tháng này</option>
                            </select>
                          </div>
                        ) : (
                          <div className="grid-2">
                            <select
                              aria-label="Cung thứ nhất"
                              className="select-control"
                              value={signA}
                              onChange={(e) => setSignA(e.target.value)}
                            >
                              {ZODIAC_NAMES.map((s) => (
                                <option key={s} value={s}>
                                  {s}
                                </option>
                              ))}
                            </select>
                            <select
                              aria-label="Cung thứ hai"
                              className="select-control"
                              value={signB}
                              onChange={(e) => setSignB(e.target.value)}
                            >
                              {ZODIAC_NAMES.map((s) => (
                                <option key={s} value={s}>
                                  {s}
                                </option>
                              ))}
                            </select>
                          </div>
                        )}
                      </>
                    ) : (
                      <input
                        aria-label="Ngày sinh Thần số học"
                        className="input-control"
                        type="date"
                        required
                        value={birthDate}
                        onChange={(e) => setBirthDate(e.target.value)}
                      />
                    )}
                  </>
                )}

                <input
                  aria-label="Câu hỏi gửi AI (tùy chọn)"
                  className="input-control"
                  type="text"
                  maxLength={300}
                  value={question}
                  onChange={(e) => setQuestion(e.target.value)}
                  placeholder="Nhập câu hỏi riêng (không bắt buộc)..."
                />

                <button type="submit" className="btn btn-primary">
                  ✨ Thực hiện &amp; Nghe AI luận giải
                </button>
              </form>
            )}

            <div className="glass-panel controls-note">
              Di chuyển: <strong>WASD</strong> hoặc <strong>Phím mũi tên</strong>
            </div>
          </div>
        </div>
      )}

      {/* Antique Paper Result Modal */}
      {resultOpen && (
        <div
          id="result-modal"
          className="modal-backdrop open"
          role="dialog"
          aria-modal="true"
          aria-labelledby="result-title"
        >
          <div className="modal-shell modal-shell-wide">
            <div className="paper-sheet">
              <div id="result-stamp" className="paper-stamp" aria-hidden="true">
                {getStampLabel(activeFortuneType, computed)}
              </div>
              <p id="result-station" className="paper-station">
                Chùa Linh · {FORTUNE_TITLES[activeFortuneType]}
              </p>
              <h2 id="result-title" className="paper-title">
                Lời Luận Giải Cho {playerName}
              </h2>

              <div className="paper-body">
                <ResultView type={activeFortuneType} data={computed} />

                {(status === "loading" || (status === "streaming" && !text)) && (
                  <p className="paper-line">
                    <em>Thầy đang khai bút luận giải…</em>
                  </p>
                )}

                {status === "error" && (
                  <div className="error-box" role="alert">
                    <p>{error}</p>
                    <button type="button" className="btn btn-primary" onClick={retry}>
                      Thử lại
                    </button>
                  </div>
                )}

                {text && (
                  <div className={blocked ? "crisis-box" : ""} aria-live="polite">
                    <div className="player" style={{ marginTop: 8 }}>
                      {speech.supported ? (
                        speech.enabled ? (
                          <>
                            <button
                              type="button"
                              className="btn btn-primary"
                              onClick={speech.togglePause}
                            >
                              {speech.paused ? "▶ Tiếp tục" : "⏸ Tạm dừng"}
                            </button>
                            <button
                              type="button"
                              className="btn btn-secondary"
                              onClick={speech.rewindOne}
                            >
                              ⏮ Tua lại 1 câu
                            </button>
                            <button
                              type="button"
                              className="btn btn-secondary"
                              onClick={speech.stop}
                            >
                              ⏹ Dừng
                            </button>
                            <select
                              value={speech.rate}
                              onChange={(e) => speech.setRate(Number(e.target.value))}
                              aria-label="Tốc độ đọc"
                            >
                              <option value={0.8}>0.8x Chậm</option>
                              <option value={1}>1.0x Vừa</option>
                              <option value={1.25}>1.25x Nhanh</option>
                            </select>
                            {speech.voices.length > 0 && (
                              <select
                                value={speech.selectedVoiceId}
                                onChange={(e) => speech.setVoiceId(e.target.value)}
                                aria-label="Chọn giọng đọc"
                              >
                                <option value="auto">Giọng mặc định</option>
                                {speech.voices.map((v) => (
                                  <option key={v.id} value={v.id}>
                                    {v.label}
                                  </option>
                                ))}
                              </select>
                            )}
                          </>
                        ) : (
                          <button
                            type="button"
                            className="btn btn-gold"
                            onClick={() => speech.start(text, status === "done")}
                          >
                            🔊 Nghe đọc
                          </button>
                        )
                      ) : (
                        <small>Trình duyệt chưa hỗ trợ đọc thành tiếng.</small>
                      )}
                    </div>

                    {speech.enabled && speech.sentences.length > 0 ? (
                      <p className="paper-line text">
                        {speech.sentences.map((s, idx) => (
                          <span
                            key={`${idx}-${s.slice(0, 12)}`}
                            className={idx === speech.activeIndex ? "spoken-active" : undefined}
                          >
                            {s}{" "}
                          </span>
                        ))}
                      </p>
                    ) : (
                      <p className="paper-line text">{text}</p>
                    )}

                    {status === "done" && !blocked && (
                      <form onSubmit={handleFollowUp} className="followup-form">
                        <label htmlFor={`${formId}-paper-followup`}>
                          Hỏi tiếp về lá số / quẻ vừa xem
                        </label>
                        <div className="followup-row">
                          <input
                            id={`${formId}-paper-followup`}
                            type="text"
                            maxLength={300}
                            value={followUp}
                            onChange={(e) => setFollowUp(e.target.value)}
                            placeholder="Ví dụ: Nửa cuối năm cần lưu ý gì?"
                          />
                          <button
                            type="submit"
                            className="btn btn-primary"
                            disabled={busyAi || !followUp.trim()}
                          >
                            Hỏi tiếp
                          </button>
                        </div>
                      </form>
                    )}
                  </div>
                )}
              </div>

              <Disclaimer />
            </div>

            <div className="modal-actions">
              {text && !blocked && (
                <button type="button" className="btn btn-gold" onClick={handleCopyResult}>
                  {copied ? "✓ Đã chép" : "📋 Chép kết quả"}
                </button>
              )}
              <button type="button" className="btn btn-primary" onClick={closeResultModal}>
                Đóng
              </button>
            </div>
          </div>
        </div>
      )}

      {/* History Modal */}
      {historyOpen && (
        <div
          id="history-modal"
          className="modal-backdrop open"
          role="dialog"
          aria-modal="true"
          aria-labelledby="history-heading"
        >
          <div className="glass-panel modal-shell modal-shell-wide">
            <div className="station-header" style={{ marginBottom: 10 }}>
              <h2 id="history-heading" style={{ margin: 0, color: "var(--gold)" }}>
                📜 Lịch sử hành hương
              </h2>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setHistoryOpen(false)}
              >
                Đóng
              </button>
            </div>
            <HistoryClient />
          </div>
        </div>
      )}
      <SubwayMapModal
        open={mapOpen}
        currentZone={zoneId}
        onClose={() => setMapOpen(false)}
      />

      <InventoryModal
        open={inventoryOpen}
        coins={coins}
        items={inventory}
        equippedWearables={customization.equippedWearables ?? []}
        onToggleWearable={(id) => {
          const cur = customization.equippedWearables ?? [];
          const next = cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id];
          updateCustomization({ equippedWearables: next });
        }}
        onClose={() => setInventoryOpen(false)}
      />
      <ShopJobModal
        mode={shopJobMode}
        coins={coins}
        ownedItemIds={inventory.map((i) => i.id)}
        busy={economyBusy}
        onBuyItem={async (item: ShopCatalogItem) => {
          if (accessTokenRef.current) {
            setEconomyBusy(true);
            try {
              const res = await fetch("/api/economy", {
                method: "POST",
                headers: {
                  "Content-Type": "application/json",
                  Authorization: `Bearer ${accessTokenRef.current}`,
                },
                body: JSON.stringify({ action: "buy", itemId: item.id }),
              });
              const data = (await res.json()) as {
                ok?: boolean;
                error?: string;
                coins?: number;
                inventory?: Array<{
                  item_id: string;
                  name: string;
                  kind: "wearable" | "collectible" | "consumable";
                  quantity: number;
                  wearable_id?: string | null;
                }>;
              };
              if (!res.ok || !data.ok) {
                showToast(data.error ?? "Không thể mua vật phẩm.");
                return;
              }
              if (typeof data.coins === "number") setCoins(data.coins);
              if (data.inventory) {
                setInventory(
                  data.inventory.map((i) => ({
                    id: i.item_id,
                    name: i.name,
                    kind: i.kind,
                    quantity: i.quantity,
                    wearableId: (i.wearable_id as InventoryItemView["wearableId"]) ?? undefined,
                  })),
                );
              }
            } finally {
              setEconomyBusy(false);
            }
          } else {
            if (coins < item.price) return;
            setCoins((c) => c - item.price);
            setInventory((prev) => {
              const existing = prev.find((i) => i.id === item.id);
              if (existing) {
                return prev.map((i) => (i.id === item.id ? { ...i, quantity: i.quantity + 1 } : i));
              }
              return [
                ...prev,
                {
                  id: item.id,
                  name: item.name,
                  kind: item.kind,
                  quantity: 1,
                  wearableId: item.wearableId,
                },
              ];
            });
          }
          if (item.wearableId) {
            const cur = customization.equippedWearables ?? [];
            if (!cur.includes(item.wearableId)) {
              updateCustomization({ equippedWearables: [...cur, item.wearableId] });
            }
          }
          if (item.id === "fashion-noel-sweater") {
            updateCustomization({ shirtColor: 0xc0392b });
          } else if (item.id === "fashion-tet-aodai") {
            updateCustomization({ shirtColor: 0xd9381e, pantsColor: 0xf4c430 });
          }
          showToast(`Đã mua ${item.name}!`);
        }}
        onCompleteJob={async (job: CityJobOption) => {
          if (accessTokenRef.current) {
            setEconomyBusy(true);
            try {
              const res = await fetch("/api/economy", {
                method: "POST",
                headers: {
                  "Content-Type": "application/json",
                  Authorization: `Bearer ${accessTokenRef.current}`,
                },
                body: JSON.stringify({ action: "job", jobId: job.id }),
              });
              const data = (await res.json()) as {
                ok?: boolean;
                error?: string;
                coins?: number;
                jobTitle?: string;
                reward?: number;
              };
              if (!res.ok || !data.ok) {
                showToast(data.error ?? "Chưa thể nhận việc lúc này.");
                return;
              }
              if (typeof data.coins === "number") setCoins(data.coins);
              if (data.jobTitle) setJobTitle(data.jobTitle);
            } finally {
              setEconomyBusy(false);
            }
          } else {
            setCoins((c) => c + job.reward);
            setJobTitle(job.id === "delivery" ? "Nhân viên Giao hàng" : "Barista Downtown");
          }
          showToast(`Hoàn thành ${job.title}! +${job.reward} Xu`);
          setShopJobMode(null);
        }}
        onClose={() => setShopJobMode(null)}
      />

      <VenueModal
        venueId={activeVenueId}
        playerName={playerName}
        shirtHex={customization.shirtColor}
        hairHex={customization.hairColor}
        skillLevel={skillLevel}
        coins={coins}
        energy={energy}
        clock={gameClock}
        ownedItemIds={inventory.map((i) => i.id)}
        busy={economyBusy}
        onBuyVenueItem={async (item: EconomyCatalogEntry) => {
          if (coins < item.price) {
            showToast("Không đủ Xu!");
            return;
          }
          if (accessTokenRef.current) {
            setEconomyBusy(true);
            try {
              const res = await fetch("/api/economy", {
                method: "POST",
                headers: {
                  "Content-Type": "application/json",
                  Authorization: `Bearer ${accessTokenRef.current}`,
                },
                body: JSON.stringify({ action: "buy", itemId: item.id }),
              });
              const data = (await res.json()) as {
                ok?: boolean;
                error?: string;
                coins?: number;
              };
              if (!res.ok || !data.ok) {
                showToast(data.error ?? "Không thể mua lúc này.");
                return;
              }
              if (typeof data.coins === "number") setCoins(data.coins);
            } finally {
              setEconomyBusy(false);
            }
          } else {
            setCoins((c) => c - item.price);
          }

          setInventory((prev) => {
            const idx = prev.findIndex((x) => x.id === item.id);
            if (idx >= 0) {
              return prev.map((x, i) => (i === idx ? { ...x, quantity: x.quantity + 1 } : x));
            }
            return [
              ...prev,
              {
                id: item.id,
                name: item.name,
                kind: item.kind === "wearable" ? "wearable" : "collectible",
                quantity: 1,
                wearableId: item.wearableId,
              },
            ];
          });

          if (item.wearableId) {
            const cur = customization.equippedWearables ?? [];
            if (!cur.includes(item.wearableId)) {
              updateCustomization({ equippedWearables: [...cur, item.wearableId] });
            }
          }
          if (item.id === "fashion-noel-sweater") {
            updateCustomization({ shirtColor: 0xc0392b });
          } else if (item.id === "fashion-tet-aodai") {
            updateCustomization({ shirtColor: 0xd9381e, pantsColor: 0xf4c430 });
          }
          if (item.energyRestore) {
            setEnergy((en) => Math.min(100, en + item.energyRestore!));
          }
          if (item.venueId === "vegan-bistro") {
            setQuestProgress((prev) => incrementClientQuest(prev, "quest-vegan-taste"));
          }
          showToast(
            item.energyRestore
              ? `Đã dùng ${item.name}! (+${item.energyRestore} Năng lượng)`
              : `Đã mua ${item.name}!`,
          );
        }}
        onWorkVenueShift={async (job: CityJobEntry, effectiveReward: number) => {
          const cost = job.energyCost ?? 10;
          if (energy < cost) {
            showToast("Bạn hơi mệt rồi, hãy ghé Quán Chay ăn uống hồi năng lượng nhé!");
            return;
          }
          if (accessTokenRef.current) {
            setEconomyBusy(true);
            try {
              const res = await fetch("/api/economy", {
                method: "POST",
                headers: {
                  "Content-Type": "application/json",
                  Authorization: `Bearer ${accessTokenRef.current}`,
                },
                body: JSON.stringify({ action: "job", jobId: job.id }),
              });
              const data = (await res.json()) as {
                ok?: boolean;
                error?: string;
                coins?: number;
                jobTitle?: string;
              };
              if (!res.ok || !data.ok) {
                showToast(data.error ?? "Chưa thể nhận ca làm lúc này.");
                return;
              }
              if (typeof data.coins === "number") setCoins(data.coins);
              if (data.jobTitle) setJobTitle(data.jobTitle);
            } finally {
              setEconomyBusy(false);
            }
          } else {
            setCoins((c) => c + effectiveReward);
            setJobTitle(job.roleTitle);
          }

          setEnergy((en) => Math.max(0, en - cost));
          setQuestProgress((prev) => incrementClientQuest(prev, "quest-first-shift"));
          showToast(`Hoàn thành ca ${job.roleTitle}! +${effectiveReward} Xu`);
          setActiveVenueId(null);
        }}
        onClose={() => setActiveVenueId(null)}
      />

      <QuestLogModal
        open={questLogOpen}
        progress={questProgress}
        onClaim={(quest: QuestEntry) => {
          if (questProgress.claimed.includes(quest.id)) return;
          const next: QuestProgressState = {
            counts: { ...questProgress.counts },
            claimed: [...questProgress.claimed, quest.id],
          };
          setQuestProgress(next);
          saveQuestProgress(next);
          setCoins((c) => c + quest.rewardCoins);
          setJobTitle(quest.rewardTitle);
          showToast(`🎉 Nhận thưởng "${quest.title}": +${quest.rewardCoins} Xu • 🏷️ ${quest.rewardTitle}`);
        }}
        onClose={() => setQuestLogOpen(false)}
      />

      <FptClassroomGame
        open={fptClassSubject !== null}
        initialSubject={fptClassSubject ?? "coding"}
        skillLevel={skillLevel}
        onCompleteClass={(res) => {
          setCoins((c) => c + res.bonusCoins);
          if (res.levelUp) {
            setSkillLevel((lv) => Math.min(5, lv + 1));
          }
          setEnergy((en) => Math.max(0, en - 8));
          showToast(
            res.levelUp
              ? `🎓 Lên cấp Kỹ năng Lv.${Math.min(5, skillLevel + 1)} (+10% Lương) & +${res.bonusCoins} Xu học bổng!`
              : `📚 Hoàn thành tiết học (${res.score}/${res.total})! +${res.bonusCoins} Xu`,
          );
          setFptClassSubject(null);
        }}
        onClose={() => setFptClassSubject(null)}
      />

      {trainModalOpen && (() => {
        const trainState = getTrainState(Date.now());
        return (
          <div className="modal-backdrop open" role="dialog" aria-modal="true" aria-label="Lên Tàu Điện Ngầm">
            <div className="glass-panel modal-shell" style={{ maxWidth: 440 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
                <h2 style={{ margin: 0 }}>🚆 Tàu Điện Ngầm Ẩn</h2>
                <button type="button" className="btn btn-secondary" onClick={() => setTrainModalOpen(false)}>
                  Đóng
                </button>
              </div>
              <p style={{ fontSize: "0.88rem", opacity: 0.9 }}>
                {trainState.canBoard
                  ? `Tàu đang mở cửa đón khách! (Còn ${trainState.secondsRemaining}s)`
                  : trainState.phase === "arriving"
                    ? `Tàu đang vào ga... (${trainState.secondsRemaining}s)`
                    : `Chuyến tàu tiếp theo sẽ tới sau ${trainState.secondsRemaining}s.`}
              </p>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 12 }}>
                <button
                  type="button"
                  className="btn btn-secondary"
                  disabled={!trainState.canBoard}
                  onClick={() => {
                    setTrainModalOpen(false);
                    travelToZone("heritage", "Tàu đã đưa bạn về Khu Di Sản!");
                  }}
                >
                  🏮 Về Khu Di Sản
                </button>
                <button
                  type="button"
                  className="btn btn-primary"
                  disabled={!trainState.canBoard}
                  onClick={() => {
                    setTrainModalOpen(false);
                    travelToZone("downtown", "Chào mừng đến Phố Trung Tâm (Downtown)!");
                  }}
                >
                  🏙️ Sang Phố Trung Tâm
                </button>
                <button
                  type="button"
                  className="btn btn-primary"
                  disabled={!trainState.canBoard}
                  onClick={() => {
                    setTrainModalOpen(false);
                    travelToZone("fpt-campus", "Chào mừng đến Khu Giảng Đường Đại Học FPT!");
                  }}
                >
                  🎓 Sang Đại Học FPT
                </button>
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
}
