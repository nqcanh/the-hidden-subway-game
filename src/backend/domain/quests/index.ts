import { OPTIONAL_QUESTS, type QuestEntry, type QuestId, type QuestProgressState } from "@/shared/types/game";

export function createInitialQuestState(): QuestProgressState {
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

export function advanceQuestProgress(
  state: QuestProgressState,
  questId: QuestId,
  delta = 1,
): QuestProgressState {
  const quest = OPTIONAL_QUESTS.find((q) => q.id === questId);
  if (!quest || delta <= 0) return state;

  const current = state.counts[questId] ?? 0;
  const next = Math.min(quest.targetCount, current + delta);
  if (next === current) return state;

  return {
    counts: { ...state.counts, [questId]: next },
    claimed: [...state.claimed],
  };
}

export function canClaimQuest(state: QuestProgressState, questId: QuestId): boolean {
  const quest = OPTIONAL_QUESTS.find((q) => q.id === questId);
  if (!quest) return false;
  if (state.claimed.includes(questId)) return false;
  return (state.counts[questId] ?? 0) >= quest.targetCount;
}

export function claimQuestReward(
  state: QuestProgressState,
  questId: QuestId,
): { ok: true; quest: QuestEntry; nextState: QuestProgressState } | { ok: false; error: string } {
  const quest = OPTIONAL_QUESTS.find((q) => q.id === questId);
  if (!quest) return { ok: false, error: "Nhiệm vụ không tồn tại." };
  if (state.claimed.includes(questId)) {
    return { ok: false, error: "Bạn đã nhận thưởng nhiệm vụ này rồi." };
  }
  if ((state.counts[questId] ?? 0) < quest.targetCount) {
    return { ok: false, error: "Nhiệm vụ chưa đủ tiến độ để nhận thưởng." };
  }

  return {
    ok: true,
    quest,
    nextState: {
      counts: { ...state.counts },
      claimed: [...state.claimed, questId],
    },
  };
}
