import { describe, expect, it } from "vitest";
import {
  calculateJobPayout,
  validateJobCompletion,
  validatePurchase,
} from "../../src/backend/domain/economy";

describe("Server-authoritative city economy rules", () => {
  it("rejects purchase when coins are insufficient or wearable already owned", () => {
    const poor = validatePurchase(20, "item-subway-cap", []);
    expect(poor.ok).toBe(false);

    const dup = validatePurchase(200, "item-subway-cap", ["item-subway-cap"]);
    expect(dup.ok).toBe(false);

    const ok = validatePurchase(100, "item-subway-cap", []);
    expect(ok.ok).toBe(true);
    if (ok.ok) expect(ok.nextCoins).toBe(40);
  });

  it("supports purchasing new city venue services, pottery blanks, and vegan food", () => {
    const spa = validatePurchase(100, "service-spa-blackhead", []);
    expect(spa.ok).toBe(true);
    if (spa.ok) expect(spa.nextCoins).toBe(55);

    const pottery = validatePurchase(100, "craft-pottery-cup", []);
    expect(pottery.ok).toBe(true);
    if (pottery.ok) expect(pottery.nextCoins).toBe(50);
  });

  it("enforces job cooldowns before minting coins", () => {
    const first = validateJobCompletion("delivery", null, 100_000);
    expect(first.ok).toBe(true);

    const tooFast = validateJobCompletion("delivery", 100_000, 105_000);
    expect(tooFast.ok).toBe(false);
    if (!tooFast.ok) expect(tooFast.retryAfterSec).toBe(10);

    const afterCooldown = validateJobCompletion("delivery", 100_000, 120_000);
    expect(afterCooldown.ok).toBe(true);
  });

  it("calculates job payout with skill level, night shift bonus, and clamped performance", () => {
    expect(calculateJobPayout(40)).toBe(40);
    expect(calculateJobPayout(40, { skillLevel: 2, nightShiftBonusPct: 15 })).toBe(55);
    expect(calculateJobPayout(40, { performanceMultiplier: 5 })).toBe(60); // clamped at 1.5x
    expect(calculateJobPayout(40, { performanceMultiplier: 0.1 })).toBe(30); // clamped at 0.75x
  });
});
