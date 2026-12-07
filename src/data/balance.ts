export const ELEMENT_SUCCESS_BONUS = 22;

export function getBaseSuccessRate(diffGap: number): number {
  if (diffGap <= -2) return 99;
  if (diffGap === -1) return 95;
  if (diffGap === 0) return 90;
  if (diffGap === 1) return 55;
  if (diffGap === 2) return 30;
  if (diffGap === 3) return 15;
  return 7;
}

export function getSynthesisBatchBonus(questCount: number): number {
  if (questCount >= 3) return 1.45;
  if (questCount === 2) return 1.2;
  return 1;
}

export const EXP_TO_NEXT: Record<number, number> = {
  1: 280,
  2: 650,
  3: 1300,
  4: 2200,
  5: 3500,
  6: 5200,
  7: 7400,
};

export const HAND_SIZE_MIN = 8;
export const HAND_SIZE_MAX = 12;

export function getDailyHandSize(partyCount: number): number {
  return Math.max(HAND_SIZE_MIN, Math.min(HAND_SIZE_MAX, 6 + partyCount));
}

export const SYNTHESIS_FODDER_COUNT = 4;
