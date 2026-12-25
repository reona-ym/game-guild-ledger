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
  1: 360,
  2: 880,
  3: 1760,
  4: 3100,
  5: 5000,
  6: 7600,
};

export const HERO_EXP_TO_NEXT: Record<number, number> = {
  1: 560,
  2: 1360,
  3: 2600,
  4: 4100,
  5: 5800,
  6: 7500,
  7: 9000,
};

export const HAND_SIZE_MIN = 6;
export const HAND_SIZE_MAX = 8;

export function getDailyHandSize(partyCount: number): number {
  return Math.max(HAND_SIZE_MIN, Math.min(HAND_SIZE_MAX, 2 + partyCount * 2));
}

export const SYNTHESIS_FODDER_COUNT = 3;

export const SIEGE_MIN_DIFFICULTY = 4;
export const SIEGE_PROGRESS_MULT = 1.25;
export const SIEGE_MOMENTUM_PENALTY_PER_WEEK = 5;
export const SIEGE_IDLE_PROGRESS_LOSS = 10;
export const SIEGE_WEEKLY_THREAT_BY_DIFFICULTY: Record<4 | 5, number> = { 4: 2, 5: 3 };
export const SIEGE_IDLE_THREAT = 3;
export const SIEGE_WIPEOUT_DIFF_GAP = 4;
export const SIEGE_WIPEOUT_COMBAT_RATIO = 15;
export const SIEGE_RETREAT_RECOVERY_BASE_WEEKS = 2;
export const SIEGE_RETREAT_RECOVERY_DIFF5_EXTRA_WEEKS = 1;
export const SIEGE_FAIL_REP_PENALTY: Record<4 | 5, number> = { 4: 6, 5: 10 };
export const SIEGE_FAIL_THREAT_ADD: Record<4 | 5, number> = { 4: 8, 5: 12 };
export const SIEGE_FAIL_DEVELOPMENT_LOSS: Record<4 | 5, number> = { 4: 10, 5: 15 };

export function getSiegeDeadlineWeeks(difficulty: number): number {
  return difficulty >= 5 ? 5 : 4;
}
