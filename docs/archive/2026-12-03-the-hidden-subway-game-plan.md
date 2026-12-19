---
status: archived
archived_at: 2026-12-19
superseded_by: docs/superpowers/specs/2026-12-03-the-hidden-subway-game-design.md
---

> [!WARNING]
> **TÀI LIỆU LỊCH SỬ (ARCHIVED / SUPERSEDED)** — Tài liệu này đã cũ và không còn là nguồn chân lý hiện hành. AI Agent **không đọc** file này trừ khi người dùng yêu cầu rõ xem lại lịch sử. Xem tài liệu hiện hành tại [docs/INDEX.md](../INDEX.md).
# The Hidden Subway Game Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Transform the "Chùa Linh" Next.js + Three.js prototype into **The Hidden Subway Game** — a multi-zone 3D city roleplay game with fixed Chibi character/camera ergonomics, a full roleplay HUD, Supabase Realtime multiplayer + Postgres economy, rewritten README/repo branding, and live Vercel deployment.

**Architecture:** Modular Three.js `ZoneManager` (`heritage` ↔ `subway` ↔ `downtown`) with physical Hidden Subway travel, `CameraController` (360° orbit + raycast pull-in + occludable fade), `ChibiCharacter` articulated shoulder-pivot arms + remote player interpolation, React roleplay HUD components, and Next.js API routes + Supabase Anonymous Auth/Realtime/Postgres.

**Tech Stack:** Next.js 15, React 19, TypeScript 5.6, Three.js 0.160, `@supabase/supabase-js`, `@google/genai`, Vitest, Vercel, GitHub Projects (`gh` CLI).

**Spec:** [2026-12-03-the-hidden-subway-game-design.md](file:///d:/AI_THUC_CHIEN_2_12_2026/Game/Game/docs/superpowers/specs/2026-12-03-the-hidden-subway-game-design.md)

## Global Constraints

- Preserve existing AI fortune-telling routes (`/tarot`, `/tu-vi`, `/can-xuong`, `/cung-hoang-dao`, `/bat-tu`, `/than-so-hoc`, `/history`, `/api/reading`, `/api/tts`) and keep them **separate** from the Coin economy.
- Respect `scripts/check-boundaries.mjs` (`frontend` must not import `backend`, `backend/domain` must stay pure, `shared` must not import `frontend` or `backend`).
- Players must **physically enter The Hidden Subway** and board the train to travel between districts (HUD map is read-only).
- Every commit must be clean, concise, and contain **zero** AI agent attribution.
- Mark each GitHub Project #10 item `Done` as its feature is completed and pushed.

## Review Focus

- Missing Supabase env vars in local dev or CI: game must gracefully fall back to single-player `localStorage` mode without crashing.
- Camera inside tight temple/subway geometry: raycast pull-in + occludable opacity fade must never clip below ground (`y >= 0.45`) or leave meshes permanently transparent on zone switch.
- Zone transitions (`heritage` → `subway` → `downtown`): old zone meshes, geometries, materials, and event listeners must be disposed cleanly with no memory leaks or stuck input keys.
- Economy tampering: `/api/economy` must validate Supabase JWT + server-side job cooldowns and item prices so client requests cannot mint arbitrary coins.
- Realtime rate limits: `move` broadcasts throttled (~100ms) and rooms sharded at 20 players max per zone instance.

---

### Task 1: Rename Repository & Rewrite README
**Files:**
- Modify: `package.json`, `src/app/layout.tsx`, `README.md`, `.env.example`
- GitHub: Rename `nqcanh/Game` → `nqcanh/the-hidden-subway-game` (or `The-Hidden-Subway-Game`) and update local `origin`.

- [ ] **Step 1:** Rename GitHub repository via `gh repo rename the-hidden-subway-game --yes` and update git remote URL if needed.
- [ ] **Step 2:** Update `package.json` `"name": "the-hidden-subway-game"`, `src/app/layout.tsx` metadata, and `.env.example` with Supabase variables.
- [ ] **Step 3:** Rewrite `README.md` with accurate Next.js 15 + Three.js + Supabase + Gemini AI + Vercel architecture, structure, scripts, and setup guide.
- [ ] **Step 4:** Run `npm run typecheck && npm run check:boundaries && npm run test`.
- [ ] **Step 5:** Commit & push (`chore: rename repository to The Hidden Subway Game and update README`), mark Project #10 item Done.

### Task 2: Rebuild Chibi Character Rig, Emotes & Chat Bubbles
**Files:**
- Modify: `src/frontend/game/types.ts`, `src/frontend/game/chibiCharacter.ts`
- Test: `tests/frontend/chibi-rig.test.ts`

- [ ] **Step 1:** Write unit tests for Chibi customization/accessory config & animation state helpers (`wave`, `cheer`, `sit`, `dance`, `idle`, `walk`).
- [ ] **Step 2:** Replace single-capsule `leftArm`/`rightArm` in `chibiCharacter.ts` with `THREE.Group` shoulder pivots (`leftArmPivot`, `rightArmPivot`) containing upper sleeve, forearm, and skin-toned sphere hand (`skinMat`), plus wearable 3D accessories (`subway-cap`, `backpack`, `barista-apron`).
- [ ] **Step 3:** Add overhead chat bubble sprite (`setChatBubble(text)`) with auto-clear timer and emote animation state machine.
- [ ] **Step 4:** Run `npm run test && npm run typecheck`.
- [ ] **Step 5:** Commit & push (`feat: rebuild chibi arm rig, add emotes and chat bubbles`), mark Project #10 item Done.

### Task 3: 360° Orbit Camera, Occlusion Handling & Camera-Relative Movement
**Files:**
- Create: `src/frontend/game/cameraController.ts`, `src/frontend/game/movement.ts`
- Modify: `src/frontend/components/game/TempleGameClient.tsx`, `src/frontend/game/templeScene.ts`, `src/frontend/game/exteriorScene.ts`
- Test: `tests/frontend/movement.test.ts`

- [ ] **Step 1:** Write unit tests for `computeCameraRelativeMove(inputX, inputY, cameraYaw)` and `resolveCircleCollisions` sliding behavior.
- [ ] **Step 2:** Implement `CameraController` with yaw/pitch orbit (mouse drag + touch swipe), zoom clamping, raycast pull-in against structural colliders, and `occludable` mesh opacity fading (`0.25` when between camera and player, restored to `1.0` otherwise).
- [ ] **Step 3:** Tag temple pillars, roofs, and tall structures as `occludable` and integrate `CameraController` + `computeCameraRelativeMove` into `TempleGameClient.tsx`.
- [ ] **Step 4:** Run `npm run test && npm run typecheck && npm run build`.
- [ ] **Step 5:** Commit & push (`feat: add 360 orbit camera, occlusion fade, and camera-relative movement`), mark Project #10 item Done.

### Task 4: Modular Roleplay Player HUD
**Files:**
- Create: `src/frontend/components/game/PlayerHud.tsx`, `src/frontend/components/game/SubwayMapModal.tsx`, `src/frontend/components/game/InventoryModal.tsx`, `src/frontend/components/game/ChatPanel.tsx`, `src/frontend/components/game/ShopJobModal.tsx`
- Modify: `src/frontend/components/game/TempleGameClient.tsx`

- [ ] **Step 1:** Extract top-left Player Card (name, job badge, coin wallet, wardrobe button) and top-right Utility Bar (City/Subway Map, Inventory, History, Overview, Online count) into `PlayerHud.tsx`.
- [ ] **Step 2:** Build `SubwayMapModal.tsx` (read-only route map showing Heritage ↔ Hidden Subway ↔ Downtown), `InventoryModal.tsx`, `ChatPanel.tsx` (Zone / Global tabs), and Emote Bar (`Wave`, `Cheer`, `Sit`, `Dance`).
- [ ] **Step 3:** Run `npm run typecheck && npm run lint && npm run check:boundaries`.
- [ ] **Step 4:** Commit & push (`feat: add modular roleplay player HUD, chat, map, and inventory`), mark Project #10 item Done.

### Task 5: Multi-Zone City & The Hidden Subway
**Files:**
- Create: `src/frontend/game/zones/types.ts`, `src/frontend/game/zones/heritageZone.ts`, `src/frontend/game/zones/subwayZone.ts`, `src/frontend/game/zones/downtownZone.ts`, `src/frontend/game/zones/zoneManager.ts`
- Modify: `src/frontend/components/game/TempleGameClient.tsx`
- Test: `tests/frontend/subway-schedule.test.ts`

- [ ] **Step 1:** Write unit tests for deterministic clock-based train schedule (`getTrainState(nowMs)` returning `arriving` | `boarding` | `departing` | `away` and countdown seconds).
- [ ] **Step 2:** Implement `ZoneManager` and wrap existing temple + FPT plaza into `heritageZone.ts` with a **Hidden Subway Entrance** portal at the plaza edge.
- [ ] **Step 3:** Implement `subwayZone.ts` (underground tiled platform, occludable pillars, route signs, lore NPCs, deterministic animated subway train with boarding doors to Heritage or Downtown).
- [ ] **Step 4:** Implement `downtownZone.ts` (city buildings, streetlights, park/cafe, **Job Kiosk** for Delivery/Barista tasks, **City Shop** for 3D accessories/items, and Subway return entrance).
- [ ] **Step 5:** Run `npm run test && npm run typecheck && npm run build`.
- [ ] **Step 6:** Commit & push (`feat: add multi-zone city with Hidden Subway and Downtown district`), mark Project #10 item Done.

### Task 6: Supabase Multiplayer, Persistence & Economy API
**Files:**
- Create: `supabase/migrations/001_init_game.sql`, `src/shared/types/game.ts`, `src/backend/lib/supabase.ts`, `src/backend/services/economy.service.ts`, `src/app/api/player/route.ts`, `src/app/api/economy/route.ts`, `src/frontend/services/supabase-client.ts`, `src/frontend/services/realtime.ts`, `src/frontend/game/remotePlayerManager.ts`
- Modify: `package.json`, `src/frontend/components/game/TempleGameClient.tsx`
- Test: `tests/domain/economy.test.ts`

- [ ] **Step 1:** Install `@supabase/supabase-js` and write unit tests for server-side economy rules (job reward validation, cooldown check, shop purchase balance check).
- [ ] **Step 2:** Write `supabase/migrations/001_init_game.sql` (`players`, `inventory_items`, `job_logs`, RLS policies for `auth.uid()`).
- [ ] **Step 3:** Implement `/api/player` and `/api/economy` (JWT-verified, server-authoritative coins/items/jobs) and `RemotePlayerManager` + `SupabaseRealtimeService` (20-player room sharding, 10–12 Hz throttled `move`, `emote`, `zone` + `city:global` chat, offline fallback).
- [ ] **Step 4:** Run `npm run test && npm run typecheck && npm run check:boundaries && npm run build`.
- [ ] **Step 5:** Commit & push (`feat: add Supabase multiplayer realtime and persistent city economy`), mark Project #10 item Done.

### Task 7: Live Supabase & Vercel Provisioning and Production Verification
**Files:**
- Modify: `Game/README.md` (add live production URL if applicable)

- [ ] **Step 1:** Provision/link live Supabase project (via Supabase MCP/CLI), push `001_init_game.sql`, enable Anonymous Auth & Realtime.
- [ ] **Step 2:** Link & deploy to Vercel (`vercel link`, set `GEMINI_API_KEY`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `vercel --prod`).
- [ ] **Step 3:** Verify production health (`/api/health`), 3D city load, subway travel, and multiplayer sync; mark final Project #10 item Done and push any final polish commit.
