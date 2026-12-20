import { describe, expect, it } from "vitest";
import {
  computeGameClock,
  GAME_DAY_REAL_SECONDS,
  getNightShiftBonusPct,
  getTimeOfDayPhase,
  isHappyHourAt,
  isVenueOpenAt,
} from "../../src/backend/domain/clock";

describe("Living city clock & day/night domain rules", () => {
  it("computes accelerated day progression starting at 08:30", () => {
    const start = computeGameClock(1_000_000, "accelerated", 1_000_000);
    expect(start.formattedTime).toBe("08:30");
    expect(start.phase).toBe("morning");
    expect(start.isNight).toBe(false);

    // Advance half a game day (12 game hours -> 20:30 night)
    const halfDayMs = (GAME_DAY_REAL_SECONDS / 2) * 1000;
    const night = computeGameClock(1_000_000 + halfDayMs, "accelerated", 1_000_000);
    expect(night.formattedTime).toBe("20:30");
    expect(night.phase).toBe("night");
    expect(night.isNight).toBe(true);
    expect(night.nightShiftBonusPct).toBe(15);
  });

  it("classifies phases, happy hour, night shift bonus, and venue opening hours", () => {
    expect(getTimeOfDayPhase(6).phase).toBe("dawn");
    expect(getTimeOfDayPhase(12).phase).toBe("noon");
    expect(getTimeOfDayPhase(15).phase).toBe("afternoon");
    expect(getTimeOfDayPhase(18).phase).toBe("evening");
    expect(getTimeOfDayPhase(22).phase).toBe("night");

    expect(isHappyHourAt(15)).toBe(true);
    expect(isHappyHourAt(10)).toBe(false);

    expect(getNightShiftBonusPct(21)).toBe(15);
    expect(getNightShiftBonusPct(2)).toBe(15);
    expect(getNightShiftBonusPct(14)).toBe(0);

    expect(isVenueOpenAt(9, 21, 10)).toBe(true);
    expect(isVenueOpenAt(9, 21, 22)).toBe(false);
    expect(isVenueOpenAt(0, 24, 3)).toBe(true);
  });
});
