export type PimpleKind = "blackhead" | "whitehead" | "deep";

export interface PimpleSpot {
  id: number;
  x: number;
  y: number;
  radius: number;
  kind: PimpleKind;
  progress: number; // 0..100
  extracted: boolean;
}

export interface SpaScoreSummary {
  extractedCount: number;
  totalCount: number;
  cleanPct: number;
  rednessPct: number;
  performanceMultiplier: number;
  grade: "Xuất sắc" | "Khéo tay" | "Cần nhẹ tay hơn";
}

export function evaluateSpaPerformance(
  extractedCount: number,
  totalCount: number,
  rednessPct: number,
): SpaScoreSummary {
  const safeTotal = Math.max(1, totalCount);
  const cleanPct = Math.round((Math.min(extractedCount, safeTotal) / safeTotal) * 100);
  const clampedRed = Math.min(100, Math.max(0, Math.round(rednessPct)));
  const netScore = Math.max(0, cleanPct - clampedRed * 0.45);

  const performanceMultiplier =
    netScore >= 85 ? 1.35 : netScore >= 65 ? 1.15 : netScore >= 40 ? 1.0 : 0.85;
  const grade: SpaScoreSummary["grade"] =
    netScore >= 85 ? "Xuất sắc" : netScore >= 60 ? "Khéo tay" : "Cần nhẹ tay hơn";

  return {
    extractedCount,
    totalCount: safeTotal,
    cleanPct,
    rednessPct: clampedRed,
    performanceMultiplier,
    grade,
  };
}

export type PotteryShapeId = "cup" | "bowl" | "vase" | "teapot";

export const POTTERY_TARGET_PROFILES: Record<PotteryShapeId, number[]> = {
  cup: [0.52, 0.56, 0.58, 0.58, 0.6],
  bowl: [0.42, 0.62, 0.78, 0.86, 0.9],
  vase: [0.55, 0.78, 0.66, 0.36, 0.44],
  teapot: [0.58, 0.84, 0.86, 0.52, 0.42],
};

export function evaluatePotteryShapeMatch(
  actualRadii: number[],
  targetRadii: number[],
): number {
  const len = Math.min(actualRadii.length, targetRadii.length);
  if (len === 0) return 0;
  let totalDiff = 0;
  for (let i = 0; i < len; i++) {
    totalDiff += Math.abs(actualRadii[i] - targetRadii[i]);
  }
  const avgDiff = totalDiff / len;
  return Math.max(0, Math.min(100, Math.round((1 - avgDiff / 0.45) * 100)));
}

export function evaluateBistroPerformance(
  servedOrders: number,
  targetOrders: number,
  mistakes: number,
): { accuracyPct: number; tipCoins: number; performanceMultiplier: number } {
  const safeTarget = Math.max(1, targetOrders);
  const basePct = Math.round((Math.min(servedOrders, safeTarget) / safeTarget) * 100);
  const accuracyPct = Math.max(0, Math.min(100, basePct - mistakes * 10));
  const tipCoins = Math.max(0, servedOrders * 5 - mistakes * 3);
  const performanceMultiplier =
    accuracyPct >= 90 ? 1.35 : accuracyPct >= 70 ? 1.15 : accuracyPct >= 45 ? 1.0 : 0.85;
  return { accuracyPct, tipCoins, performanceMultiplier };
}
