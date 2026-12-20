import { describe, expect, it } from "vitest";
import {
  evaluateBistroPerformance,
  evaluatePotteryShapeMatch,
  evaluateSpaPerformance,
  POTTERY_TARGET_PROFILES,
} from "../../src/frontend/lib/minigameLogic";

describe("Phase 2 mini-game scoring logic", () => {
  it("evaluates Acne Spa extraction cleanliness, redness penalty, and multiplier", () => {
    const perfect = evaluateSpaPerformance(8, 8, 0);
    expect(perfect.cleanPct).toBe(100);
    expect(perfect.grade).toBe("Xuất sắc");
    expect(perfect.performanceMultiplier).toBe(1.35);

    const rough = evaluateSpaPerformance(4, 8, 60);
    expect(rough.cleanPct).toBe(50);
    expect(rough.grade).toBe("Cần nhẹ tay hơn");
    expect(rough.performanceMultiplier).toBe(0.85);
  });

  it("evaluates Pottery wheel shape matching accurately", () => {
    const exact = evaluatePotteryShapeMatch(
      POTTERY_TARGET_PROFILES.vase,
      POTTERY_TARGET_PROFILES.vase,
    );
    expect(exact).toBe(100);

    const off = evaluatePotteryShapeMatch([0.2, 0.2, 0.2, 0.9, 0.9], POTTERY_TARGET_PROFILES.vase);
    expect(off).toBeLessThan(40);
  });

  it("evaluates Vegan Bistro order accuracy and tips", () => {
    const great = evaluateBistroPerformance(4, 4, 0);
    expect(great.accuracyPct).toBe(100);
    expect(great.tipCoins).toBe(20);
    expect(great.performanceMultiplier).toBe(1.35);

    const sloppy = evaluateBistroPerformance(2, 4, 3);
    expect(sloppy.accuracyPct).toBe(20);
    expect(sloppy.tipCoins).toBe(1);
    expect(sloppy.performanceMultiplier).toBe(0.85);
  });
});
