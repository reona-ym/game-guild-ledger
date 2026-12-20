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

export const NORMAL_PARTY_MAX_LEVEL = 4;
export const HERO_PARTY_MAX_LEVEL = 8;

export const EXP_TO_NEXT: Record<number, number> = {
  1: 180,
  2: 440,
  3: 880,
  4: 1550,
  5: 2500,
  6: 3800,
};

export const HERO_EXP_TO_NEXT: Record<number, number> = {
  1: 280,
  2: 680,
  3: 1300,
  4: 2050,
  5: 2900,
  6: 3750,
  7: 4500,
};

export const HAND_SIZE_MIN = 6;
export const HAND_SIZE_MAX = 8;

export function getDailyHandSize(partyCount: number): number {
  return Math.max(HAND_SIZE_MIN, Math.min(HAND_SIZE_MAX, 2 + partyCount * 2));
}

export const SYNTHESIS_FODDER_COUNT = 3;
