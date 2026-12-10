export const ELEMENT_SUCCESS_BONUS = 22;

export function getBaseSuccessRate(diffGap: number): number {
  if (diffGap <= -2) return 99;
  if (diffGap === -1) return 95;
  if (diffGap === 0) return 90;
  if (diffGap === 1) return 56;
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
  1: 200,
  2: 480,
  3: 950,
  4: 1700,
  5: 2800,
  6: 4200,
  7: 5800,
};

export const HAND_SIZE_MIN = 8;
export const HAND_SIZE_MAX = 16;

export function getDailyHandSize(partyCount: number): number {
  return Math.max(HAND_SIZE_MIN, Math.min(HAND_SIZE_MAX, 4 + partyCount * 2));
}

export const SYNTHESIS_FODDER_COUNT = 6;
