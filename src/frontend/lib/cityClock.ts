import {
  OPTIONAL_QUESTS,
  type GameClockMode,
  type GameClockSnapshot,
  type QuestId,
  type QuestProgressState,
  type TimeOfDayPhase,
} from "@/shared/types/game";

const GAME_DAY_REAL_SECONDS = 720;
const WEEKDAYS_VI = ["Chủ Nhật", "Thứ Hai", "Thứ Ba", "Thứ Tư", "Thứ Năm", "Thứ Sáu", "Thứ Bảy"];
const QUEST_STORAGE_KEY = "hidden-subway-quests-v1";

export function computeClientGameClock(
  nowMs: number,
  mode: GameClockMode,
  epochMs: number,
): GameClockSnapshot {
  let hour: number;
  let minute: number;
  let dayIndex: number;
  let weekdayIdx: number;

  if (mode === "realtime") {
    const d = new Date(nowMs);
    hour = d.getHours();
    minute = d.getMinutes();
    dayIndex = Math.floor(nowMs / 86_400_000) + 1;
    weekdayIdx = d.getDay();
  } else {
    const elapsedSec = Math.max(0, (nowMs - epochMs) / 1000);
    const totalGameMinutes = Math.floor((elapsedSec / GAME_DAY_REAL_SECONDS) * 1440) + 8 * 60 + 30;
    dayIndex = Math.floor(totalGameMinutes / 1440) + 1;
    const minuteOfDay = totalGameMinutes % 1440;
    hour = Math.floor(minuteOfDay / 60);
    minute = minuteOfDay % 60;
    weekdayIdx = dayIndex % 7;
  }

  let phase: TimeOfDayPhase = "night";
  let phaseLabel = "Phố đêm";
  let phaseIcon = "🌙";
  let isNight = true;

  if (hour >= 5 && hour < 7) {
    phase = "dawn";
    phaseLabel = "Bình minh";
    phaseIcon = "🌅";
    isNight = false;
  } else if (hour >= 7 && hour < 11) {
    phase = "morning";
    phaseLabel = "Buổi sáng";
    phaseIcon = "☀️";
    isNight = false;
  } else if (hour >= 11 && hour < 14) {
    phase = "noon";
    phaseLabel = "Buổi trưa";
    phaseIcon = "🌤️";
    isNight = false;
  } else if (hour >= 14 && hour < 17) {
    phase = "afternoon";
    phaseLabel = "Buổi chiều";
    phaseIcon = "🌇";
    isNight = false;
  } else if (hour >= 17 && hour < 20) {
    phase = "evening";
    phaseLabel = "Hoàng hôn";
    phaseIcon = "🌆";
    isNight = true;
  }

  return {
    hour,
    minute,
    dayIndex,
    dayOfWeekLabel: WEEKDAYS_VI[weekdayIdx] ?? "Thứ Hai",
    formattedTime: `${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`,
    phase,
    phaseLabel,
    phaseIcon,
    isNight,
    isHappyHour: hour >= 14 && hour < 17,
    nightShiftBonusPct: hour >= 19 || hour < 5 ? 15 : 0,
  };
}

export function createEmptyQuestProgress(): QuestProgressState {
  return {
    counts: {
      "quest-explore-downtown": 0,
      "quest-first-shift": 0,
      "quest-vegan-taste": 0,
      "quest-festive-luck": 0,
      "quest-city-vip": 0,
    },
    claimed: [],
  };
}

export function loadQuestProgress(): QuestProgressState {
  if (typeof window === "undefined") return createEmptyQuestProgress();
  try {
    const raw = window.localStorage.getItem(QUEST_STORAGE_KEY);
    if (!raw) return createEmptyQuestProgress();
    const parsed = JSON.parse(raw) as Partial<QuestProgressState>;
    return {
      counts: { ...createEmptyQuestProgress().counts, ...(parsed.counts ?? {}) },
      claimed: Array.isArray(parsed.claimed) ? parsed.claimed : [],
    };
  } catch {
    return createEmptyQuestProgress();
  }
}

export function saveQuestProgress(state: QuestProgressState): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(QUEST_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage errors
  }
}

export function incrementClientQuest(state: QuestProgressState, questId: QuestId): QuestProgressState {
  const def = OPTIONAL_QUESTS.find((q) => q.id === questId);
  if (!def) return state;
  const cur = state.counts[questId] ?? 0;
  const next = Math.min(def.targetCount, cur + 1);
  if (next === cur) return state;
  const updated: QuestProgressState = {
    counts: { ...state.counts, [questId]: next },
    claimed: [...state.claimed],
  };
  saveQuestProgress(updated);
  return updated;
}

export function countClaimableQuests(state: QuestProgressState): number {
  return OPTIONAL_QUESTS.filter(
    (q) => !state.claimed.includes(q.id) && (state.counts[q.id] ?? 0) >= q.targetCount,
  ).length;
}
