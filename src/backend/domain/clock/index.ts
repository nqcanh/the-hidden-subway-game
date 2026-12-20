import type { GameClockMode, GameClockSnapshot, TimeOfDayPhase } from "@/shared/types/game";

/** 1 ngày game = 12 phút thực tế (720 giây) ở chế độ accelerated */
export const GAME_DAY_REAL_SECONDS = 720;

const WEEKDAYS_VI = ["Chủ Nhật", "Thứ Hai", "Thứ Ba", "Thứ Tư", "Thứ Năm", "Thứ Sáu", "Thứ Bảy"];

export function getTimeOfDayPhase(hour: number): {
  phase: TimeOfDayPhase;
  label: string;
  icon: string;
  isNight: boolean;
} {
  const h = ((hour % 24) + 24) % 24;
  if (h >= 5 && h < 7) return { phase: "dawn", label: "Bình minh", icon: "🌅", isNight: false };
  if (h >= 7 && h < 11) return { phase: "morning", label: "Buổi sáng", icon: "☀️", isNight: false };
  if (h >= 11 && h < 14) return { phase: "noon", label: "Buổi trưa", icon: "🌤️", isNight: false };
  if (h >= 14 && h < 17) return { phase: "afternoon", label: "Buổi chiều", icon: "🌇", isNight: false };
  if (h >= 17 && h < 20) return { phase: "evening", label: "Hoàng hôn", icon: "🌆", isNight: true };
  return { phase: "night", label: "Phố đêm", icon: "🌙", isNight: true };
}

/** Happy Hour quán nước/ăn chay: 14:00 - 17:00 */
export function isHappyHourAt(hour: number): boolean {
  return hour >= 14 && hour < 17;
}

/** Phụ cấp ca tối (19:00 - 05:00): +15% Xu */
export function getNightShiftBonusPct(hour: number): number {
  const h = ((hour % 24) + 24) % 24;
  return h >= 19 || h < 5 ? 15 : 0;
}

export function isVenueOpenAt(openHour: number, closeHour: number, currentHour: number): boolean {
  if (openHour === 0 && closeHour === 24) return true;
  const h = ((currentHour % 24) + 24) % 24;
  if (openHour <= closeHour) {
    return h >= openHour && h < closeHour;
  }
  return h >= openHour || h < closeHour;
}

export function computeGameClock(
  nowMs: number,
  mode: GameClockMode = "accelerated",
  epochMs = 0,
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
    // Khởi đầu lúc 08:30 sáng để người chơi vào là thấy nắng đẹp rồi dần chuyển chiều/tối
    const elapsedSec = Math.max(0, (nowMs - epochMs) / 1000);
    const totalGameMinutes = Math.floor((elapsedSec / GAME_DAY_REAL_SECONDS) * 1440) + 8 * 60 + 30;
    dayIndex = Math.floor(totalGameMinutes / 1440) + 1;
    const minuteOfDay = totalGameMinutes % 1440;
    hour = Math.floor(minuteOfDay / 60);
    minute = minuteOfDay % 60;
    weekdayIdx = dayIndex % 7;
  }

  const phaseInfo = getTimeOfDayPhase(hour);
  const formattedTime = `${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`;

  return {
    hour,
    minute,
    dayIndex,
    dayOfWeekLabel: WEEKDAYS_VI[weekdayIdx] ?? "Thứ Hai",
    formattedTime,
    phase: phaseInfo.phase,
    phaseLabel: phaseInfo.label,
    phaseIcon: phaseInfo.icon,
    isNight: phaseInfo.isNight,
    isHappyHour: isHappyHourAt(hour),
    nightShiftBonusPct: getNightShiftBonusPct(hour),
  };
}
