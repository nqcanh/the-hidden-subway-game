import { describe, expect, it } from "vitest";
import {
  advanceQuestProgress,
  canClaimQuest,
  claimQuestReward,
  createInitialQuestState,
} from "../../src/backend/domain/quests";

describe("Optional quests & progression domain rules", () => {
  it("tracks optional exploration progress and allows claiming reward once", () => {
    let state = createInitialQuestState();
    expect(canClaimQuest(state, "quest-explore-downtown")).toBe(false);

    state = advanceQuestProgress(state, "quest-explore-downtown", 1);
    state = advanceQuestProgress(state, "quest-explore-downtown", 1);
    expect(canClaimQuest(state, "quest-explore-downtown")).toBe(false);

    state = advanceQuestProgress(state, "quest-explore-downtown", 1);
    expect(canClaimQuest(state, "quest-explore-downtown")).toBe(true);

    const claim = claimQuestReward(state, "quest-explore-downtown");
    expect(claim.ok).toBe(true);
    if (claim.ok) {
      expect(claim.quest.rewardCoins).toBeGreaterThan(0);
      expect(canClaimQuest(claim.nextState, "quest-explore-downtown")).toBe(false);

      const dup = claimQuestReward(claim.nextState, "quest-explore-downtown");
      expect(dup.ok).toBe(false);
    }
  });
});
