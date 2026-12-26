import {
  DEVELOPMENT_SECTOR_META,
  getExpForNextLevel,
  getGrowthMultiplierForMembers,
  getMaxLevelForParty,
  getRequiredReputationForLevel,
  MAX_QUESTS_PER_PARTY,
  PARTY_TEMPLATES,
  QUEST_CATEGORY_DEVELOPMENT_SECTORS,
  QUEST_CATEGORY_META,
  QUEST_POOL,
  QuestTemplate,
  RECEPTIONIST_DIARY_LOGS,
  TOWN_RANK_UP_PROSPERITY_BONUS,
  TOWN_STAGES,
  TownStageInfo,
} from '../data/guildData';
import { TROUBLE_QUEST_POOL } from '../data/troubleQuests';
import {
  ELEMENT_SUCCESS_BONUS,
  getBaseSuccessRate,
  getDailyHandSize,
  getSiegeDeadlineWeeks,
  getSynthesisBatchBonus,
  NORMAL_PARTY_MAX_LEVEL,
  SIEGE_FAIL_DEVELOPMENT_LOSS,
  SIEGE_FAIL_REP_PENALTY,
  SIEGE_FAIL_THREAT_ADD,
  SIEGE_IDLE_PROGRESS_LOSS,
  SIEGE_IDLE_THREAT,
  SIEGE_MIN_DIFFICULTY,
  SIEGE_MOMENTUM_PENALTY_PER_WEEK,
  SIEGE_PROGRESS_MULT,
  SIEGE_RETREAT_RECOVERY_BASE_WEEKS,
  SIEGE_RETREAT_RECOVERY_DIFF5_EXTRA_WEEKS,
  SIEGE_WEEKLY_THREAT_BY_DIFFICULTY,
  SIEGE_WIPEOUT_COMBAT_RATIO,
  SIEGE_WIPEOUT_DIFF_GAP,
} from '../data/balance';
import {
  ATTRIBUTE_CH3_BOSS_KEYS,
  ATTRIBUTE_CH3_PREREQ_KEYS,
  ATTRIBUTE_TRIAL_UNLOCK_TOWN_LEVEL,
  buildScenarioQuest,
  drawScenarioWeeklyQuest,
  getScenarioProgress,
  isAttributeTrialCompleted,
  isMainScenarioKey,
  MAIN_FINAL_BOSS_KEY,
  normalizeScenarioTrack,
  ROUTE_ORDER,
} from '../data/scenarioData';
import {
  getCrisisDominantName,
  getDominanceFactionTrustDeltas,
  getDominanceWeeklyPenalty,
} from '../data/dominanceData';
import {
  buildExplorerRelicItem,
  buildQuestDropEquipment,
  createMembersForParty,
  equipBestMemberUpgrade,
  EQUIPMENT_SLOT_META,
  EQUIPMENT_SLOT_ORDER,
  evaluateGearShortfallPenalty,
  getGuildSupplyCost,
  getPartyEquipmentBonus,
  QUEST_EQUIPMENT_DROP_CHANCE,
} from '../data/equipmentData';
import {
  evaluateFailureRiskProfile,
  FailureSeverity,
  getArchetypeMatchup,
  inferPartyArchetype,
  inferQuestArchetype,
  PREREQ_INTERVAL_WEEKS,
} from '../data/archetypeData';
import {
  FACTION_META,
  FACTION_ORDER,
  INITIAL_FACTION_STANDING,
  INITIAL_GUILD_FACILITIES,
  INITIAL_PARTY_SATISFACTION,
  NEW_BELOW_STANDARD_CAP,
  OVERWORK_FATIGUE_THRESHOLD,
  SURVEY_REGION_META,
  applyDiminishingBondGain,
  estimateMissionSatisfactionDelta,
  getExplorerSurveyProgressMultiplier,
  getExplorerSurveyRewardMultiplier,
  getIdleFatigueRecovery,
  getMissionSatisfactionReason,
  getOtherFactionIds,
  getPartyConditionModifiers,
  getQuestFaction,
  getQuestFatigueCost,
  getReputationStandardDifficulty,
  getSatisfactionDepartureChance,
  getSurveyIntelBossBonusPct,
  getTavernFatigueMultiplier,
  isTavernUnlockedByFaction,
  mitigateDissatisfaction,
} from '../data/sevenAxesData';
import {
  COVER_INN_FATIGUE_REDUCE_PCT,
  DEBT_NEGOTIATE_FALLBACK_GOLD,
  QUEST_SUPPORT_META,
  RALLY_BONUS_GOLD_PCT,
  getInitialPartyPurse,
  getInnFeeForParty,
  getNpcBossPenaltyPct,
  getPartyQuestShareRate,
  getQuestRallyGoldBonus,
  getQuestSupports,
  hasActivePenaltyContract,
  isQuestPenaltyWaived,
} from '../data/npcCardData';
import {
  AdventurerParty,
  BossAssaultAssessment,
  BossAssaultParticipant,
  BossAssaultReport,
  DayReport,
  DebtDisbandUpdate,
  DebtWarningUpdate,
  DominanceEvent,
  DevelopmentSector,
  DispatchOutcome,
  ElementType,
  EnemyRaidEvent,
  EquipmentGainEvent,
  EquipmentItem,
  FactionDominanceState,
  FactionId,
  FactionStanding,
  GuildFacilities,
  InnFeeEvent,
  NpcActorState,
  NpcId,
  OngoingMissionUpdate,
  PartyIdleUpdate,
  PartyPurseUpdate,
  PersistenceKind,
  Quest,
  QuestCategory,
  QuestResolution,
  ReputationDepartureUpdate,
  RiskAssessment,
  SatisfactionDepartureUpdate,
  ScenarioRoute,
  ScenarioTrack,
  ScoutCandidate,
  SiegeUpdate,
  SurveyRegionId,
  SurveyRegionState,
  SurveyResolution,
  TownDevelopment,
} from '../types/game';

export function getTownStage(townLevel: number): TownStageInfo {
  const clamped = Math.max(1, Math.min(TOWN_STAGES.length, townLevel));
  return TOWN_STAGES[clamped - 1];
}

export function getTownSettlementLabel(townLevel: number): '村' | '町' | '街' {
  const level = getTownStage(townLevel).level;
  if (level <= 1) return '村';
  if (level === 2) return '町';
  return '街';
}

export function getTownLevelFromProsperity(prosperity: number): number {
  let level = 1;
  for (const stage of TOWN_STAGES) {
    if (prosperity >= stage.minProsperity) {
      level = stage.level;
    }
  }
  return level;
}

export function getReputationRank(reputation: number): {
  label: string;
  colorClass: string;
} {
  if (reputation >= 80) {
    return { label: '伝説的拠点', colorClass: 'text-amber-300' };
  }
  if (reputation >= 60) {
    return { label: '名門ギルド', colorClass: 'text-emerald-300' };
  }
  if (reputation >= 40) {
    return { label: '堅実なギルド', colorClass: 'text-[#F5EFE6]' };
  }
  if (reputation >= 20) {
    return { label: '駆け出し支部', colorClass: 'text-orange-300' };
  }
  return { label: '悪評の溜まり場', colorClass: 'text-rose-400' };
}

export function getThreatStage(
  threat: number,
  townLevel = 1
): {
  label: string;
  colorClass: string;
  dailyRepPenalty: number;
  goldDeductionRate: number;
  dailyUpkeepGold: number;
} {
  const lv3Plus = townLevel >= 3;
  if (threat >= 75) {
    return {
      label: '危機的状況',
      colorClass: 'text-rose-400',
      dailyRepPenalty: lv3Plus ? 9 : 6,
      goldDeductionRate: 0.4,
      dailyUpkeepGold: lv3Plus ? 90 + (townLevel - 2) * 55 : 30,
    };
  }
  if (threat >= 50) {
    return {
      label: '治安悪化',
      colorClass: 'text-orange-300',
      dailyRepPenalty: lv3Plus ? 5 : 3,
      goldDeductionRate: 0.25,
      dailyUpkeepGold: lv3Plus ? 45 + (townLevel - 2) * 35 : 0,
    };
  }
  if (threat >= 25) {
    return {
      label: 'やや不穏',
      colorClass: 'text-amber-300',
      dailyRepPenalty: lv3Plus ? 1 : 0,
      goldDeductionRate: 0,
      dailyUpkeepGold: lv3Plus ? (townLevel - 2) * 20 : 0,
    };
  }
  return {
    label: '平穏',
    colorClass: 'text-emerald-300',
    dailyRepPenalty: 0,
    goldDeductionRate: 0,
    dailyUpkeepGold: 0,
  };
}

export function getReputationPenaltyGold(
  reputation: number,
  townLevel: number
): number {
  if (townLevel >= 3) {
    if (reputation < 15) return 90 + (townLevel - 3) * 45;
    if (reputation < 25) return 45 + (townLevel - 3) * 25;
    return 0;
  }
  if (townLevel === 2 && reputation < 15) {
    return 25;
  }
  return 0;
}

export function getHealInjuryCost(townLevel = 1): number {
  return 35 + Math.max(0, townLevel - 1) * 15;
}

export function getQuestSwapCost(dailySwapCount: number): number {
  const count = Math.max(0, Math.floor(dailySwapCount));
  return 25 + count * 20 + Math.floor((count * (count - 1)) / 2) * 5;
}

export interface QuestSwapOptionPricing {
  cost: number;
  baseCost: number;
  mode: 'omakase' | 'same' | 'other';
  discountKind: 'free' | 'discount' | 'standard';
  discountLabel: string | null;
}

export function getQuestSwapOptionPricing(
  dailySwapCount: number,
  currentCategory: ElementType,
  targetCategory: ElementType | null
): QuestSwapOptionPricing {
  const count = Math.max(0, Math.floor(dailySwapCount));
  const baseCost = getQuestSwapCost(count);

  if (targetCategory === null) {
    if (count === 0) {
      return {
        cost: 0,
        baseCost,
        mode: 'omakase',
        discountKind: 'free',
        discountLabel: '今週初回 無料',
      };
    }
    const discounted = Math.max(10, Math.floor((baseCost * 0.4) / 5) * 5);
    return {
      cost: discounted,
      baseCost,
      mode: 'omakase',
      discountKind: 'discount',
      discountLabel: '60%OFF',
    };
  }

  if (targetCategory === currentCategory) {
    if (count === 0) {
      return {
        cost: 0,
        baseCost,
        mode: 'same',
        discountKind: 'free',
        discountLabel: '今週初回 無料',
      };
    }
    const discounted = Math.max(15, Math.floor((baseCost * 0.5) / 5) * 5);
    return {
      cost: discounted,
      baseCost,
      mode: 'same',
      discountKind: 'discount',
      discountLabel: '半額',
    };
  }

  return {
    cost: baseCost,
    baseCost,
    mode: 'other',
    discountKind: 'standard',
    discountLabel: null,
  };
}

export function getDismissSeveranceCost(party: AdventurerParty): number {
  return 20 + party.level * 10;
}

export const DAY1_TROUBLE_THREAT = 5;

export function getTroubleValues(
  difficulty: number,
  townLevel = 1
): {
  day1ThreatValue: number;
  troubleThreatValue: number;
  hushCost: number;
} {
  return {
    day1ThreatValue: DAY1_TROUBLE_THREAT,
    troubleThreatValue: 12 + difficulty * 3 + (townLevel >= 3 ? 3 : 0),
    hushCost:
      60 + difficulty * 20 + (townLevel >= 3 ? (townLevel - 2) * 25 : 0),
  };
}

export function getDesignatedCancelCost(difficulty: number): number {
  return 20 + Math.max(1, difficulty) * 12;
}

export function getBossRaidDamageForQuest(
  quest: Quest,
  isAttemptFailure = false
): {
  isApproaching: boolean;
  damage: number;
  tomorrowDamage: number;
  days: number;
  raidDays: number;
  multiplier: number;
  threatAdded: number;
  repPenalty: number;
} {
  const stayDays = Math.max(1, quest.boardDaysStayed ?? 1);
  const isApproaching = !isAttemptFailure && stayDays <= 1;
  const raidDays = Math.max(1, stayDays - 1);
  const multiplier = Number(Math.min(5, Math.pow(1.5, raidDays - 1)).toFixed(2));
  const baseDamage = quest.bossTownDamage ?? 150;
  const tomorrowDamage = Math.round(baseDamage * multiplier);
  return {
    isApproaching,
    damage: isApproaching ? 0 : tomorrowDamage,
    tomorrowDamage,
    days: stayDays,
    raidDays,
    multiplier,
    threatAdded: isApproaching ? 8 : 12 + Math.min(18, (raidDays - 1) * 6),
    repPenalty: isApproaching ? 2 : 5 + Math.min(5, raidDays - 1),
  };
}

const MAX_TROUBLES_NORMAL = 2;
const MAX_TROUBLES_WITH_BOSS = 1;
const MAX_PATRON_ON_DESK = 1;

const ELEMENT_KEYS: ElementType[] = [
  'fire',
  'water',
  'wind',
  'earth',
  'light',
  'dark',
];

const DEV_SECTOR_KEYS: DevelopmentSector[] = [
  'fire',
  'water',
  'wind',
  'earth',
];

const QUEST_CATEGORY_KEYS: QuestCategory[] = [
  'fire',
  'water',
  'wind',
  'earth',
  'light',
  'dark',
];

export const INITIAL_TOWN_DEVELOPMENT: TownDevelopment = {
  fire: 0,
  water: 0,
  wind: 0,
  earth: 0,
};

const BASE_INVEST_COST_BY_LEVEL: Record<number, number> = {
  1: 100,
  2: 150,
  3: 250,
  4: 400,
  5: 600,
};

const INVEST_STEP_BY_LEVEL: Record<number, { step: number; growth: number }> = {
  1: { step: 35, growth: 10 },
  2: { step: 50, growth: 10 },
  3: { step: 80, growth: 20 },
  4: { step: 120, growth: 30 },
  5: { step: 180, growth: 40 },
};

export function getBaseInvestCost(townLevel: number): number {
  const clamped = Math.max(1, Math.min(5, Math.floor(townLevel)));
  return BASE_INVEST_COST_BY_LEVEL[clamped] ?? 100;
}

export function getSectorInvestCost(
  investCount: number,
  townLevel = 1
): number {
  const clamped = Math.max(1, Math.min(5, Math.floor(townLevel)));
  const base = getBaseInvestCost(clamped);
  const { step, growth } = INVEST_STEP_BY_LEVEL[clamped] ?? INVEST_STEP_BY_LEVEL[1];
  const count = Math.max(0, Math.floor(investCount));
  return base + count * step + Math.floor((count * (count - 1)) / 2) * growth;
}

export function getTotalProsperity(dev: TownDevelopment): number {
  return DEV_SECTOR_KEYS.reduce((acc, key) => acc + dev[key], 0);
}

export function getQuestCategoryWeights(dev: TownDevelopment): {
  weights: Record<QuestCategory, number>;
  sharesPct: Record<QuestCategory, number>;
} {
  const total = getTotalProsperity(dev);
  const avg = total / DEV_SECTOR_KEYS.length;
  const scale = Math.max(45, total * 0.28 + 45);

  const calcWeight = (sectorVal: number) =>
    Math.max(0.55, Math.min(1.65, 1 + (sectorVal - avg) / (scale * 1.45)));

  const categoryAverage = (category: QuestCategory) => {
    const sectors = QUEST_CATEGORY_DEVELOPMENT_SECTORS[category];
    const sum = sectors.reduce((acc, sector) => acc + dev[sector], 0);
    return sum / sectors.length;
  };

  const weights: Record<QuestCategory, number> = {
    fire: calcWeight(categoryAverage('fire')),
    water: calcWeight(categoryAverage('water')),
    wind: calcWeight(categoryAverage('wind')),
    earth: calcWeight(categoryAverage('earth')),
    light: calcWeight(categoryAverage('light')),
    dark: calcWeight(categoryAverage('dark')),
  };

  const sum = QUEST_CATEGORY_KEYS.reduce(
    (acc, key) => acc + weights[key],
    0
  );
  const rawEntries = QUEST_CATEGORY_KEYS.map((key) => {
    const exact = (weights[key] / sum) * 100;
    const floored = Math.floor(exact);
    return { key, floored, remainder: exact - floored };
  });

  const baseSum = rawEntries.reduce((acc, e) => acc + e.floored, 0);
  let remaining = 100 - baseSum;
  const byRemainder = [...rawEntries].sort((a, b) => b.remainder - a.remainder);
  const adjusted = new Map<QuestCategory, number>(
    rawEntries.map((e) => [e.key, e.floored])
  );
  for (let i = 0; i < byRemainder.length && remaining > 0; i += 1) {
    const targetKey = byRemainder[i].key;
    adjusted.set(targetKey, (adjusted.get(targetKey) ?? 0) + 1);
    remaining -= 1;
  }

  return {
    weights,
    sharesPct: {
      fire: adjusted.get('fire') ?? 17,
      water: adjusted.get('water') ?? 17,
      wind: adjusted.get('wind') ?? 17,
      earth: adjusted.get('earth') ?? 17,
      light: adjusted.get('light') ?? 16,
      dark: adjusted.get('dark') ?? 16,
    },
  };
}

export function getSectorCommissionBonusRate(
  sector: DevelopmentSector,
  dev: TownDevelopment
): number {
  const total = getTotalProsperity(dev);
  const avg = total / DEV_SECTOR_KEYS.length;
  if (dev[sector] <= avg) return 0;
  const surplus = (dev[sector] - avg) / Math.max(40, avg);
  return Math.min(0.12, Math.max(0, Number((surplus * 0.12).toFixed(3))));
}

export function getTroubleChanceForDevelopment(
  currentThreat: number,
  dev: TownDevelopment
): number {
  const base = currentThreat >= 50 ? 0.28 : 0.18;
  const avg = getTotalProsperity(dev) / DEV_SECTOR_KEYS.length;
  const securityLead = Math.max(0, (dev.earth + dev.water) / 2 - avg);
  return Math.max(0.06, base - securityLead * 0.002);
}

function pickWeightedQuestTemplate(
  pool: QuestTemplate[],
  dev: TownDevelopment
): QuestTemplate {
  if (pool.length <= 1) return pool[0];
  const { weights } = getQuestCategoryWeights(dev);
  const itemWeights = pool.map((q) => weights[q.category]);
  const totalWeight = itemWeights.reduce((acc, w) => acc + w, 0);
  if (totalWeight <= 0) {
    return pool[Math.floor(Math.random() * pool.length)];
  }
  let roll = Math.random() * totalWeight;
  for (let i = 0; i < pool.length; i += 1) {
    roll -= itemWeights[i];
    if (roll <= 0) return pool[i];
  }
  return pool[pool.length - 1];
}

export interface DrawQuestOptions {
  allowPersistent?: boolean;
  allowTrouble?: boolean;
  currentThreat?: number;
  development?: TownDevelopment;
  cooldownTitles?: Set<string>;
  targetCategory?: ElementType | null;
  targetDifficulty?: 1 | 2 | 3 | 4 | 5 | null;
}

function maybeRollQuestEquipment(
  category: ElementType,
  difficulty: 1 | 2 | 3 | 4 | 5,
  day: number
): EquipmentItem | undefined {
  if (Math.random() >= QUEST_EQUIPMENT_DROP_CHANCE) return undefined;
  return buildQuestDropEquipment(category, difficulty, day);
}

function rollQuestMaterials(
  difficulty: 1 | 2 | 3 | 4 | 5,
  category: ElementType
): number {
  const chance = category === 'earth' || category === 'water' ? 0.72 : 0.55;
  if (Math.random() >= chance) return 0;
  return 1 + Math.floor(difficulty * 0.8);
}

export function isSiegeQuest(quest: Quest): boolean {
  return Boolean(
    quest.isSiege &&
      !quest.isBoss &&
      !quest.isScenario &&
      !quest.isTrouble &&
      !quest.isFactionCrisis
  );
}

export function getSiegeRemainingWeeks(quest: Quest): number {
  const deadline =
    quest.siegeDeadlineWeeks ?? getSiegeDeadlineWeeks(quest.difficulty);
  const elapsed = Math.max(0, Math.floor(quest.siegeWeeksElapsed ?? 0));
  return Math.max(0, deadline - elapsed);
}

export function normalizeSiegeQuestFields(quest: Quest): Quest {
  if (quest.isSiege) {
    const difficulty = Math.max(1, Math.min(5, quest.difficulty));
    const rawProgress = Number.isFinite(quest.siegeProgress)
      ? (quest.siegeProgress as number)
      : 0;
    const rawElapsed = Number.isFinite(quest.siegeWeeksElapsed)
      ? (quest.siegeWeeksElapsed as number)
      : 0;
    const rawDeadline = Number.isFinite(quest.siegeDeadlineWeeks)
      ? (quest.siegeDeadlineWeeks as number)
      : getSiegeDeadlineWeeks(difficulty);
    return {
      ...quest,
      siegeProgress: Math.max(0, Math.min(100, Math.round(rawProgress))),
      siegeWeeksElapsed: Math.max(0, Math.floor(rawElapsed)),
      siegeDeadlineWeeks: Math.max(1, Math.floor(rawDeadline)),
    };
  }
  const eligible =
    quest.difficulty >= SIEGE_MIN_DIFFICULTY &&
    !quest.isBoss &&
    !quest.isScenario &&
    !quest.isTrouble &&
    !quest.isFactionCrisis &&
    !quest.designatedPartyId &&
    !quest.isPersistent;
  if (!eligible) return quest;
  return {
    ...quest,
    isSiege: true,
    siegeProgress: 0,
    siegeWeeksElapsed: 0,
    siegeDeadlineWeeks: getSiegeDeadlineWeeks(quest.difficulty),
  };
}

function enrichQuestAxesFields(quest: Quest): Quest {
  const factionId = getQuestFaction(quest);
  const fatigueCost = getQuestFatigueCost(quest);
  const rewardMaterials =
    typeof quest.rewardMaterials === 'number'
      ? quest.rewardMaterials
      : quest.isBoss
        ? 6 + quest.difficulty
        : rollQuestMaterials(quest.difficulty, quest.category);
  return normalizeSiegeQuestFields({
    ...quest,
    factionId,
    fatigueCost,
    rewardMaterials,
    preferredArchetype: quest.preferredArchetype ?? inferQuestArchetype(quest),
  });
}

function getSectorDeficitRatio(
  sector: DevelopmentSector,
  dev: TownDevelopment
): number {
  const total = getTotalProsperity(dev);
  const avg = total / DEV_SECTOR_KEYS.length;
  return Math.max(0, (avg - dev[sector]) / Math.max(35, avg));
}

function pickWeightedTroubleTemplate(
  pool: QuestTemplate[],
  dev: TownDevelopment
): QuestTemplate {
  if (pool.length <= 1) return pool[0];
  const itemWeights = pool.map((q) => {
    const sector = QUEST_CATEGORY_META[q.category].sector;
    const deficit = getSectorDeficitRatio(sector, dev);
    return 0.75 + deficit * 2.2;
  });
  const totalWeight = itemWeights.reduce((acc, w) => acc + w, 0);
  if (totalWeight <= 0) {
    return pool[Math.floor(Math.random() * pool.length)];
  }
  let roll = Math.random() * totalWeight;
  for (let i = 0; i < pool.length; i += 1) {
    roll -= itemWeights[i];
    if (roll <= 0) return pool[i];
  }
  return pool[pool.length - 1];
}

function pickDesignatedPartyForQuest(
  tpl: QuestTemplate,
  parties: AdventurerParty[]
): AdventurerParty | null {
  if (parties.length === 0) return null;
  const reasonable = parties.filter((p) => tpl.difficulty <= p.level + 2);
  const pool = reasonable.length > 0 ? reasonable : parties;
  const matched = pool.filter((p) => p.element === tpl.weakness);
  if (matched.length > 0) {
    return matched[Math.floor(Math.random() * matched.length)];
  }
  return pool[Math.floor(Math.random() * pool.length)];
}

function buildDesignatedPatronQuest(
  tpl: QuestTemplate,
  targetParty: AdventurerParty,
  day: number,
  dev: TownDevelopment,
  idSuffix: string
): Quest {
  const sector = QUEST_CATEGORY_META[tpl.category].sector;
  const meta = DEVELOPMENT_SECTOR_META[sector];
  const bonusRate = getSectorCommissionBonusRate(sector, dev);
  const baseGold =
    bonusRate > 0 ? Math.round(tpl.rewardGold * (1 + bonusRate)) : tpl.rewardGold;

  return enrichQuestAxesFields({
    ...tpl,
    rewardGold: Math.round(baseGold * 1.25),
    rewardExp: Math.round(tpl.rewardExp * 1.25),
    isPersistent: true,
    persistenceKind: 'patron',
    persistenceSector: sector,
    persistenceReason: meta.patronReason,
    boardDaysStayed: 1,
    designatedPartyId: targetParty.id,
    designatedPartyName: targetParty.name,
    cancelFee: getDesignatedCancelCost(tpl.difficulty),
    isTrouble: false,
    rewardEquipment: maybeRollQuestEquipment(tpl.category, tpl.difficulty, day),
    id: `quest-d${day}-${idSuffix}-${Math.random().toString(36).slice(2, 6)}`,
  });
}

function buildTroubleQuest(
  tpl: QuestTemplate,
  day: number,
  townLevel: number,
  idSuffix: string
): Quest {
  const values = getTroubleValues(tpl.difficulty, townLevel);
  return enrichQuestAxesFields({
    ...tpl,
    isPersistent: true,
    boardDaysStayed: 1,
    isTrouble: true,
    troubleThreatValue: values.troubleThreatValue,
    hushCost: values.hushCost,
    rewardEquipment: maybeRollQuestEquipment(tpl.category, tpl.difficulty, day),
    id: `trouble-d${day}-${idSuffix}-${Math.random().toString(36).slice(2, 6)}`,
  });
}

const DIFFICULTY_REWARD_MULT: Record<1 | 2 | 3 | 4 | 5, number> = {
  1: 1.0,
  2: 1.45,
  3: 2.0,
  4: 2.75,
  5: 3.6,
};

/**
 * カードバトルの固定カード「レベル変更」で依頼難易度を変更し、報酬・EXP・発展度・疲労を比例調整する。
 */
export function applyQuestDifficultyShift(
  quest: Quest,
  nextDifficulty: 1 | 2 | 3 | 4 | 5
): Quest {
  if (quest.difficulty === nextDifficulty) return quest;
  const fromMult = DIFFICULTY_REWARD_MULT[quest.difficulty] ?? 1;
  const toMult = DIFFICULTY_REWARD_MULT[nextDifficulty] ?? 1;
  const ratio = toMult / fromMult;
  const nextGold = Math.max(20, Math.round((quest.rewardGold * ratio) / 5) * 5);
  const nextExp = Math.max(10, Math.round(quest.rewardExp * ratio));
  const nextProsperity = Math.max(
    4,
    Math.round(quest.rewardProsperity * (0.6 + 0.4 * ratio))
  );
  const diffDelta = nextDifficulty - quest.difficulty;
  const nextFatigue = Math.max(
    8,
    Math.min(48, (quest.fatigueCost ?? 14 + quest.difficulty * 4) + diffDelta * 4)
  );
  return {
    ...quest,
    difficulty: nextDifficulty,
    rewardGold: nextGold,
    rewardExp: nextExp,
    rewardProsperity: nextProsperity,
    fatigueCost: nextFatigue,
    cancelFee: quest.designatedPartyId
      ? getDesignatedCancelCost(nextDifficulty)
      : quest.cancelFee,
    hushCost: quest.isTrouble
      ? 60 + nextDifficulty * 20
      : quest.hushCost,
  };
}

export function drawSingleQuest(
  day: number,
  townLevel: number,
  excludeTitles: Set<string>,
  options: DrawQuestOptions = {}
): Quest {
  const {
    development = INITIAL_TOWN_DEVELOPMENT,
    cooldownTitles,
    targetCategory = null,
    targetDifficulty = null,
  } = options;
  const stage = getTownStage(townLevel);
  const maxDiff = stage.maxQuestDifficulty;
  const minDiff = townLevel >= 5 ? 3 : townLevel >= 4 ? 2 : 1;
  const clampedTargetDiff =
    targetDifficulty !== null
      ? (Math.max(1, Math.min(maxDiff, targetDifficulty)) as 1 | 2 | 3 | 4 | 5)
      : null;
  const matchesTarget = (q: QuestTemplate) =>
    !targetCategory || q.category === targetCategory;
  const matchesDiff = (q: QuestTemplate) =>
    clampedTargetDiff !== null
      ? q.difficulty === clampedTargetDiff
      : q.difficulty >= minDiff && q.difficulty <= maxDiff;

  let eligible = QUEST_POOL.filter(
    (q) =>
      matchesDiff(q) &&
      matchesTarget(q) &&
      !excludeTitles.has(q.title) &&
      !(cooldownTitles?.has(q.title) ?? false)
  );

  if (eligible.length === 0) {
    eligible = QUEST_POOL.filter(
      (q) => matchesDiff(q) && matchesTarget(q) && !excludeTitles.has(q.title)
    );
  }

  if (eligible.length === 0) {
    eligible = QUEST_POOL.filter((q) => matchesDiff(q) && matchesTarget(q));
  }

  if (eligible.length === 0 && clampedTargetDiff !== null && targetCategory) {
    const sameCat = QUEST_POOL.filter(
      (q) => q.category === targetCategory && q.difficulty <= maxDiff
    );
    if (sameCat.length > 0) {
      const closestDist = Math.min(
        ...sameCat.map((q) => Math.abs(q.difficulty - clampedTargetDiff))
      );
      eligible = sameCat.filter(
        (q) => Math.abs(q.difficulty - clampedTargetDiff) === closestDist
      );
    }
  }

  if (eligible.length === 0 && clampedTargetDiff !== null) {
    eligible = QUEST_POOL.filter((q) => q.difficulty === clampedTargetDiff);
  }

  if (eligible.length === 0) {
    eligible = QUEST_POOL.filter(
      (q) => q.difficulty >= minDiff && q.difficulty <= maxDiff
    );
  }

  const pick = pickWeightedQuestTemplate(eligible, development);
  const sector = QUEST_CATEGORY_META[pick.category].sector;
  const bonusRate = getSectorCommissionBonusRate(sector, development);

  return enrichQuestAxesFields({
    ...pick,
    rewardGold:
      bonusRate > 0 ? Math.round(pick.rewardGold * (1 + bonusRate)) : pick.rewardGold,
    isPersistent: false,
    isTrouble: false,
    rewardEquipment: maybeRollQuestEquipment(pick.category, pick.difficulty, day),
    id: `quest-d${day}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
  });
}

export function resolveNextScenarioQuestForDay(
  day: number,
  townLevel: number,
  activeParties: AdventurerParty[],
  carriedScenarioQuest: Quest | null,
  completedScenarioKeys: string[],
  scenarioRoute: ScenarioRoute | null = null,
  development: TownDevelopment = INITIAL_TOWN_DEVELOPMENT,
  activeScenarioTrack: ScenarioTrack = 'main',
  nextPrereqEligibleWeek?: number,
  nextBossEligibleWeek?: number,
  preferredTrialRoute: ScenarioRoute | null = null,
  dominanceNpcId: NpcId | null = null
): Quest | null {
  const progress = getScenarioProgress(
    completedScenarioKeys,
    townLevel,
    scenarioRoute,
    development,
    activeScenarioTrack,
    activeParties,
    day,
    nextPrereqEligibleWeek,
    nextBossEligibleWeek,
    preferredTrialRoute,
    dominanceNpcId
  );
  if (
    progress.waitingForTownLevel ||
    progress.waitingForFactionDominance ||
    progress.waitingForAttributeThreshold ||
    progress.waitingForPrereqPower ||
    progress.waitingForPrereqInterval ||
    progress.waitingForBossInterval ||
    !progress.activeQuestTemplate ||
    !progress.activeQuestTemplate.isBoss
  ) {
    return null;
  }
  const targetKey = progress.activeQuestTemplate.scenarioKey;
  const alreadyOnMission = activeParties.some((p) =>
    p.activeMission?.quests.some((q) => q.scenarioKey === targetKey)
  );
  if (alreadyOnMission) {
    return null;
  }
  if (carriedScenarioQuest && carriedScenarioQuest.scenarioKey === targetKey) {
    return {
      ...carriedScenarioQuest,
      durationDays: 1,
    };
  }
  return buildScenarioQuest(progress.activeQuestTemplate, day);
}

export function generateDailyQuestHand(
  day: number,
  townLevel: number,
  activeParties: AdventurerParty[],
  carriedQuests: Quest[] = [],
  currentThreat = 0,
  development: TownDevelopment = INITIAL_TOWN_DEVELOPMENT,
  completedScenarioKeys?: string[],
  scenarioRoute: ScenarioRoute | null = null,
  cooldownTitles?: Set<string>,
  hasActiveBossOverride = false,
  activeScenarioTrack: ScenarioTrack = 'main',
  reputation = 30,
  nextPrereqEligibleWeek?: number,
  nextBossEligibleWeek?: number,
  factions?: FactionStanding,
  preferredTrialRoute: ScenarioRoute | null = null,
  dominanceNpcId: NpcId | null = null
): Quest[] {
  const stage = getTownStage(townLevel);
  const maxDiff = stage.maxQuestDifficulty;
  const minDiff = townLevel >= 5 ? 3 : townLevel >= 4 ? 2 : 1;
  const repStandard = getReputationStandardDifficulty(reputation);
  const effectiveStandard = Math.max(minDiff, Math.min(maxDiff, repStandard));

  const eligible = QUEST_POOL.filter(
    (q) => q.difficulty >= minDiff && q.difficulty <= maxDiff
  );
  const standardEligible = eligible.filter(
    (q) => q.difficulty >= effectiveStandard
  );
  const belowEligible = eligible.filter(
    (q) => q.difficulty < effectiveStandard
  );

  const progress = completedScenarioKeys
    ? getScenarioProgress(
        completedScenarioKeys,
        townLevel,
        scenarioRoute,
        development,
        activeScenarioTrack,
        activeParties,
        day,
        nextPrereqEligibleWeek,
        nextBossEligibleWeek,
        preferredTrialRoute,
        dominanceNpcId
      )
    : null;
  const baseExpectedPrereq =
    progress &&
    !progress.waitingForTownLevel &&
    !progress.waitingForFactionDominance &&
    !progress.waitingForAttributeThreshold &&
    !progress.waitingForPrereqPower &&
    !progress.waitingForPrereqInterval &&
    !progress.waitingForBossInterval &&
    progress.activeQuestTemplate &&
    !progress.activeQuestTemplate.isBoss
      ? progress.activeQuestTemplate
      : null;
  const basePrereqAlreadyOnMission = Boolean(
    baseExpectedPrereq &&
      activeParties.some((p) =>
        p.activeMission?.quests.some(
          (q) => q.scenarioKey === baseExpectedPrereq.scenarioKey
        )
      )
  );
  const baseHasCarriedPrereq = Boolean(
    baseExpectedPrereq &&
      carriedQuests.some(
        (q) =>
          !q.isBoss &&
          q.isScenario &&
          q.scenarioKey === baseExpectedPrereq.scenarioKey
      )
  );
  const canDrawWeeklyScenario = Boolean(
    progress &&
      activeScenarioTrack === 'main' &&
      !progress.isShowingAttributeChallenge &&
      townLevel >= ATTRIBUTE_TRIAL_UNLOCK_TOWN_LEVEL &&
      !progress.waitingForTownLevel &&
      !progress.waitingForFactionDominance &&
      !progress.waitingForAttributeThreshold &&
      !progress.waitingForPrereqPower &&
      !progress.waitingForPrereqInterval &&
      !progress.waitingForBossInterval &&
      progress.currentChapterDef.chapter >= 3 &&
      (progress.isCampaignCompleted ||
        Boolean(progress.waitingForAttributeCompletion) ||
        Boolean(baseExpectedPrereq))
  );
  const weeklyMainTemplate =
    progress && !progress.isCampaignCompleted && !progress.waitingForAttributeCompletion
      ? baseExpectedPrereq
      : null;
  const weeklyDraw =
    canDrawWeeklyScenario &&
    !basePrereqAlreadyOnMission &&
    !baseHasCarriedPrereq
      ? drawScenarioWeeklyQuest(
          completedScenarioKeys ?? [],
          townLevel,
          weeklyMainTemplate
        )
      : null;
  const expectedPrereq = weeklyDraw?.template ?? baseExpectedPrereq;
  const prereqAlreadyOnMission = Boolean(
    expectedPrereq &&
      activeParties.some((p) =>
        p.activeMission?.quests.some(
          (q) => q.scenarioKey === expectedPrereq.scenarioKey
        )
      )
  );

  const activePartyIds = new Set(activeParties.map((p) => p.id));
  const validCarried = carriedQuests.filter((q) => {
    if (q.isBoss) return false;
    if (q.isFactionCrisis) return true;
    if (q.heroRecruitStage) return true;
    if (q.isScenario) {
      return Boolean(
        expectedPrereq &&
          !prereqAlreadyOnMission &&
          q.scenarioKey === expectedPrereq.scenarioKey
      );
    }
    return !q.designatedPartyId || activePartyIds.has(q.designatedPartyId);
  });

  const hasCarriedPrereq = Boolean(
    expectedPrereq &&
      validCarried.some(
        (q) => q.isScenario && q.scenarioKey === expectedPrereq.scenarioKey
      )
  );
  const isCh3EntryPrereq = Boolean(
    expectedPrereq &&
      Object.values(ATTRIBUTE_CH3_PREREQ_KEYS).includes(expectedPrereq.scenarioKey)
  );
  const drawnPrereq: Quest | null =
    expectedPrereq && !prereqAlreadyOnMission && !hasCarriedPrereq
      ? buildScenarioQuest(expectedPrereq, day, {
          isPersistent: !isCh3EntryPrereq,
        })
      : null;

  const handSize = getDailyHandSize(activeParties.length);
  const orderedCarried = [
    ...validCarried.filter((q) => q.isScenario),
    ...validCarried
      .filter((q) => !q.isScenario && isSiegeQuest(q))
      .sort((a, b) => getSiegeRemainingWeeks(a) - getSiegeRemainingWeeks(b)),
    ...validCarried.filter((q) => !q.isScenario && !isSiegeQuest(q)),
  ];
  const carriedCap = Math.max(0, handSize - (drawnPrereq ? 1 : 0));
  const kept = orderedCarried.slice(0, carriedCap);

  const hasActiveBoss = Boolean(
    hasActiveBossOverride ||
      kept.some((q) => q.isBoss) ||
      activeParties.some(
        (p) =>
          p.condition === 'on_mission' &&
          p.activeMission?.quests.some((q) => q.isBoss)
      )
  );

  const slotsNeeded = Math.max(0, handSize - kept.length - (drawnPrereq ? 1 : 0));

  const usedTitles = new Set<string>(kept.map((q) => q.title));
  if (drawnPrereq) {
    usedTitles.add(drawnPrereq.title);
  }

  // 1. Natural spawning of Trouble quests is currently disabled (NPC-only from Town Lv.2).
  const keptTroublesCount = kept.filter((q) => q.isTrouble).length;
  const targetNewTroubles = 0;

  // Count ONLY newly dealt quests below effectiveStandard (carried quests are excluded)
  let newBelowCount = 0;
  const drawnTroubles: Quest[] = [];
  for (let i = 0; i < targetNewTroubles; i += 1) {
    const canDrawBelowTrouble =
      effectiveStandard > minDiff && newBelowCount < NEW_BELOW_STANDARD_CAP;
    const troubleMinDiff = canDrawBelowTrouble ? minDiff : effectiveStandard;

    let troublePool = TROUBLE_QUEST_POOL.filter(
      (q) =>
        q.difficulty >= troubleMinDiff &&
        q.difficulty <= maxDiff &&
        !usedTitles.has(q.title) &&
        !(cooldownTitles?.has(q.title) ?? false)
    );
    if (troublePool.length === 0) {
      troublePool = TROUBLE_QUEST_POOL.filter(
        (q) =>
          q.difficulty >= troubleMinDiff &&
          q.difficulty <= maxDiff &&
          !usedTitles.has(q.title)
      );
    }
    if (troublePool.length === 0) {
      troublePool = TROUBLE_QUEST_POOL.filter(
        (q) => q.difficulty >= troubleMinDiff && q.difficulty <= maxDiff
      );
    }
    if (troublePool.length === 0) {
      troublePool = TROUBLE_QUEST_POOL.filter(
        (q) => q.difficulty >= minDiff && q.difficulty <= maxDiff
      );
    }
    if (troublePool.length > 0) {
      const tpl = pickWeightedTroubleTemplate(troublePool, development);
      usedTitles.add(tpl.title);
      if (tpl.difficulty < effectiveStandard) {
        newBelowCount += 1;
      }
      drawnTroubles.push(buildTroubleQuest(tpl, day, townLevel, `t${i}`));
    }
  }

  // 2. Fill remaining normal slots: at most (NEW_BELOW_STANDARD_CAP - newBelowCount) below-standard quests
  const normalSlotsNeeded = Math.max(0, slotsNeeded - drawnTroubles.length);
  const selectedTemplates: QuestTemplate[] = [];
  const isAvailable = (q: QuestTemplate, respectCooldown = true) =>
    !usedTitles.has(q.title) &&
    (!respectCooldown || !(cooldownTitles?.has(q.title) ?? false));

  // When guild reputation is 40 or lower, guarantee 2 difficulty-1 quests (even at Town Lv.4/5)
  if (reputation <= 40) {
    const guaranteedDiff1Pool = QUEST_POOL.filter((q) => q.difficulty === 1);
    const existingDiff1Count = kept.filter(
      (q) => !q.isScenario && !q.isBoss && q.difficulty === 1
    ).length;
    const neededDiff1 = Math.max(0, 2 - existingDiff1Count);
    for (let i = 0; i < neededDiff1; i += 1) {
      if (selectedTemplates.length >= normalSlotsNeeded) break;
      let pool = guaranteedDiff1Pool.filter((q) => isAvailable(q, true));
      if (pool.length === 0) {
        pool = guaranteedDiff1Pool.filter((q) => isAvailable(q, false));
      }
      if (pool.length === 0) {
        pool = guaranteedDiff1Pool;
      }
      if (pool.length === 0) break;
      const pick = pickWeightedQuestTemplate(pool, development);
      selectedTemplates.push(pick);
      usedTitles.add(pick.title);
      if (pick.difficulty < effectiveStandard) {
        newBelowCount += 1;
      }
    }
  }

  const remainingBelowSlots =
    effectiveStandard > minDiff
      ? Math.max(0, NEW_BELOW_STANDARD_CAP - newBelowCount)
      : 0;

  if (remainingBelowSlots > 0 && belowEligible.length > 0) {
    for (let i = 0; i < remainingBelowSlots; i += 1) {
      if (selectedTemplates.length >= normalSlotsNeeded) break;
      let pool = belowEligible.filter(
        (q) => q.difficulty === effectiveStandard - 1 && isAvailable(q, true)
      );
      if (pool.length === 0) {
        pool = belowEligible.filter((q) => isAvailable(q, true));
      }
      if (pool.length === 0) {
        pool = belowEligible.filter((q) => isAvailable(q, false));
      }
      if (pool.length === 0) break;
      const pick = pickWeightedQuestTemplate(pool, development);
      selectedTemplates.push(pick);
      usedTitles.add(pick.title);
      newBelowCount += 1;
    }
  }

  const primaryPool =
    standardEligible.length > 0 ? standardEligible : eligible;

  // Guarantee a multi-day quest within standard-or-higher range if town maxDiff >= 2
  if (maxDiff >= 2 && selectedTemplates.length < normalSlotsNeeded) {
    let multiDayPool = primaryPool.filter(
      (q) => q.durationDays > 1 && isAvailable(q, true)
    );
    if (multiDayPool.length === 0) {
      multiDayPool = primaryPool.filter(
        (q) => q.durationDays > 1 && isAvailable(q, false)
      );
    }
    if (multiDayPool.length > 0) {
      const pick = pickWeightedQuestTemplate(multiDayPool, development);
      selectedTemplates.push(pick);
      usedTitles.add(pick.title);
    }
  }

  // Guarantee at least one top-tier quest
  let topTier = primaryPool.filter(
    (q) => q.difficulty === maxDiff && isAvailable(q, true)
  );
  if (topTier.length === 0) {
    topTier = primaryPool.filter(
      (q) => q.difficulty === maxDiff && isAvailable(q, false)
    );
  }
  if (topTier.length > 0 && selectedTemplates.length < normalSlotsNeeded) {
    const pick = pickWeightedQuestTemplate(topTier, development);
    selectedTemplates.push(pick);
    usedTitles.add(pick.title);
  }

  while (selectedTemplates.length < normalSlotsNeeded) {
    let drawPool = primaryPool.filter((q) => isAvailable(q, true));
    if (drawPool.length === 0) {
      drawPool = primaryPool.filter((q) => isAvailable(q, false));
    }
    if (drawPool.length === 0) {
      drawPool = primaryPool;
    }
    const pick = pickWeightedQuestTemplate(drawPool, development);
    selectedTemplates.push(pick);
    usedTitles.add(pick.title);
  }

  selectedTemplates.sort((a, b) => a.difficulty - b.difficulty);

  // 3. Natural spawning of Patron/Designated quests is currently disabled (NPC-only from Town Lv.2).
  const patronTargetIdx = -1;
  const patronTargetParty: AdventurerParty | null = null;

  const newlyDrawnNormals: Quest[] = selectedTemplates.map((tpl, idx) => {
    if (idx === patronTargetIdx && patronTargetParty) {
      return buildDesignatedPatronQuest(
        tpl,
        patronTargetParty,
        day,
        development,
        `p${idx}`
      );
    }
    const sector = QUEST_CATEGORY_META[tpl.category].sector;
    const bonusRate = getSectorCommissionBonusRate(sector, development);
    return enrichQuestAxesFields({
      ...tpl,
      rewardGold:
        bonusRate > 0 ? Math.round(tpl.rewardGold * (1 + bonusRate)) : tpl.rewardGold,
      isPersistent: false,
      isTrouble: false,
      rewardEquipment: maybeRollQuestEquipment(tpl.category, tpl.difficulty, day),
      id: `quest-d${day}-n${idx}-${Math.random().toString(36).slice(2, 6)}`,
    });
  });

  // Intimate (75+) faction special quests: Lords (special bounty) & Sanctuary (purification)
  if (factions && newlyDrawnNormals.length > 0) {
    const regularIndices = newlyDrawnNormals
      .map((q, idx) =>
        !q.isPersistent && !q.isTrouble && !q.isScenario && !q.heroRecruitStage
          ? idx
          : -1
      )
      .filter((idx) => idx >= 0);
    let cursor = regularIndices.length - 1;
    if ((factions.lords ?? 50) >= 75 && cursor >= 0 && Math.random() < 0.65) {
      const targetIdx = regularIndices[cursor];
      cursor -= 1;
      const base = newlyDrawnNormals[targetIdx];
      newlyDrawnNormals[targetIdx] = {
        ...base,
        title: `衛兵隊・特別討伐要請：${base.title}`,
        client: '領主衛兵隊司令部',
        rewardGold: Math.round(base.rewardGold * 1.35),
        rewardProsperity: Math.round(base.rewardProsperity * 1.2),
        factionId: 'lords',
        factionSpecial: 'lords',
      };
    }
    if ((factions.sanctuary ?? 50) >= 75 && cursor >= 0 && Math.random() < 0.65) {
      const targetIdx = regularIndices[cursor];
      const base = newlyDrawnNormals[targetIdx];
      newlyDrawnNormals[targetIdx] = {
        ...base,
        title: `聖堂・浄化要請：${base.title}`,
        client: '聖堂魔術院',
        rewardGold: Math.round(base.rewardGold * 1.15),
        factionId: 'sanctuary',
        factionSpecial: 'sanctuary',
      };
    }
  }

  return [
    ...(drawnPrereq ? [enrichQuestAxesFields(drawnPrereq)] : []),
    ...kept,
    ...drawnTroubles,
    ...newlyDrawnNormals,
  ].slice(0, handSize);
}

export function evaluateBossAssault(
  parties: AdventurerParty[],
  bossQuest: Quest,
  townLevel: number,
  context?: {
    facilities?: GuildFacilities;
    factions?: FactionStanding;
    surveyRegions?: SurveyRegionState[];
    npcActors?: NpcActorState[];
  }
): BossAssaultAssessment {
  const readyParties = parties.filter((p) => p.condition === 'ready');
  const unavailableParties = parties.filter((p) => p.condition !== 'ready');
  const readyCount = readyParties.length;
  const expectedFullCount = getTownStage(Math.max(1, townLevel)).partyCap;
  const isFullForce = readyCount >= expectedFullCount;
  const targetLevel = bossQuest.bossTargetLevel ?? 2;
  const matchedElementsCount = readyParties.filter(
    (p) => p.element === bossQuest.weakness
  ).length;
  const surveyIntelBonusPct = context
    ? getSurveyIntelBossBonusPct(
        context.surveyRegions ?? [],
        context.facilities ?? INITIAL_GUILD_FACILITIES
      )
    : 0;

  if (readyCount === 0) {
    return {
      readyParties,
      unavailableParties,
      readyCount: 0,
      expectedFullCount,
      isFullForce: false,
      matchedElementsCount: 0,
      effectivePowerLevel: 0,
      targetLevel,
      successRate: 0,
      wipeoutRiskPercent: 0,
      estimatedTotalExp: bossQuest.rewardExp,
      riskTag: 'lethal',
      tierLabel: '出撃不可',
      adviceText:
        '街で待機中の部隊がいないため総力戦を仕掛けられません。遠征帰還や療養回復を待ちましょう。',
      surveyIntelBonusPct,
    };
  }

  const sortedLvs = [...readyParties.map((p) => p.level)].sort((a, b) => b - a);
  const topLv = sortedLvs[0];
  const avgLv = sortedLvs.reduce((sum, lv) => sum + lv, 0) / readyCount;
  const effectivePowerLevel = Number((topLv * 0.55 + avgLv * 0.45).toFixed(2));
  const lvShortfall = Math.max(0, targetLevel - effectivePowerLevel);
  const lvSurplus = Math.max(0, effectivePowerLevel - targetLevel);

  const base =
    (bossQuest.isFinalBoss ? 72 : 82) -
    lvShortfall * 12 +
    Math.min(4, lvSurplus) * 3;
  const squadMod = isFullForce ? 8 : -(expectedFullCount - readyCount) * 16;
  const elemMod =
    matchedElementsCount >= 2 ? 12 : matchedElementsCount === 1 ? 8 : 0;
  const maxHeroLv = readyParties
    .filter((p) => p.isHeroParty)
    .reduce((max, p) => Math.max(max, p.level), 0);
  const rawHeroBonus =
    maxHeroLv >= 8
      ? 18
      : maxHeroLv === 7
        ? 13
        : maxHeroLv === 6
          ? 8
          : maxHeroLv === 5
            ? 4
            : 0;
  const heroBonus = bossQuest.isFinalBoss
    ? rawHeroBonus
    : Math.round(rawHeroBonus * 0.5);
  const avgEquipmentBonus = Math.round(
    readyParties.reduce(
      (sum, p) => sum + getPartyEquipmentBonus(p).bossBonusPct,
      0
    ) / readyCount
  );
  const avgConditionBonus = Math.round(
    readyParties.reduce(
      (sum, p) => sum + getPartyConditionModifiers(p).netSuccessModifierPct,
      0
    ) / readyCount
  );
  const gearCheck = evaluateGearShortfallPenalty(
    readyParties,
    bossQuest.difficulty,
    'boss'
  );
  const lordsTrust = context?.factions?.lords ?? 50;
  const lordsSupportPct = lordsTrust >= 60 ? 4 : lordsTrust < 30 ? -4 : 0;
  const explorerIntelBonusPct = (context?.factions?.explorers ?? 50) >= 75 ? 6 : 0;
  const totalIntelBonusPct = surveyIntelBonusPct + explorerIntelBonusPct;
  const npcBossPenaltyPct = getNpcBossPenaltyPct(context?.npcActors);

  const successRate = Math.max(
    5,
    Math.min(
      98,
      Math.round(
        base +
          squadMod +
          elemMod +
          heroBonus +
          avgEquipmentBonus +
          avgConditionBonus +
          totalIntelBonusPct +
          lordsSupportPct -
          gearCheck.penaltyPct -
          npcBossPenaltyPct
      )
    )
  );

  const failRate = (100 - successRate) / 100;
  const wipeoutChanceOnFail =
    lvShortfall >= 2.2
      ? (lvShortfall >= 3 ? 0.3 : 0.16) * (matchedElementsCount > 0 ? 0.65 : 1)
      : 0;
  const wipeoutRiskPercent = Math.round(failRate * wipeoutChanceOnFail * 100);

  const expGapFactor =
    lvShortfall <= 0.2 ? 1.1 : lvShortfall <= 1.2 ? 1.2 : 1.35;
  const elementExpFactor =
    1 + Math.min(1, matchedElementsCount / Math.max(1, readyCount)) * 0.25;
  const estimatedTotalExp = Math.round(
    bossQuest.rewardExp * expGapFactor * elementExpFactor
  );

  const riskTag: BossAssaultAssessment['riskTag'] =
    successRate >= 85
      ? 'safe'
      : successRate >= 65
        ? 'moderate'
        : lvShortfall >= 2.2 || !isFullForce
          ? 'lethal'
          : 'risky';

  const tierLabel =
    successRate >= 88
      ? '総力討伐圏内'
      : successRate >= 68
        ? '好勝負'
        : !isFullForce
          ? '戦力不足（要合流）'
          : '強敵・苦戦予想';

  const intelNote =
    totalIntelBonusPct > 0
      ? `（情報解析・開拓・連盟支援 +${totalIntelBonusPct}%反映中）`
      : '';

  const gearNote =
    gearCheck.penaltyPct > 0
      ? `（装備不足 -${gearCheck.penaltyPct}%：平均${gearCheck.avgGearPower}/目標${gearCheck.requiredGearPower}）`
      : '';

  const adviceText = !isFullForce
    ? `契約上限 ${expectedFullCount}組のうち ${readyCount}組しか待機していないため討伐率が大きく下がっています。全組揃えて挑むのが鉄則です。${gearNote}`
    : gearCheck.penaltyPct >= 15
      ? `全${readyCount}組が揃っていますが、装備水準が大きく不足しています（平均${gearCheck.avgGearPower}/目標${gearCheck.requiredGearPower}）。鍛冶・板金で装備を更新して挑みましょう。${intelNote}`
      : successRate >= 88
        ? `全${readyCount}組が揃い、十分な戦力と気質相性が噛み合っています。1週決戦で一気に討伐できる見込みです。${intelNote}${gearNote}`
        : successRate >= 68
          ? `全${readyCount}組が揃っていますが油断できない強敵です。疲労回復や開拓情報・弱点気質を整えるとさらに安定します。${intelNote}${gearNote}`
          : `全${readyCount}組が揃っていますが推奨Lv.${targetLevel}に対し戦力が不足しています。育成や装備・開拓で底上げしてから挑みましょう。${intelNote}${gearNote}`;

  return {
    readyParties,
    unavailableParties,
    readyCount,
    expectedFullCount,
    isFullForce,
    matchedElementsCount,
    effectivePowerLevel,
    targetLevel,
    successRate,
    wipeoutRiskPercent,
    estimatedTotalExp,
    riskTag,
    tierLabel,
    adviceText,
    surveyIntelBonusPct: totalIntelBonusPct,
    avgGearPower: gearCheck.avgGearPower,
    requiredGearPower: gearCheck.requiredGearPower,
    gearShortfallPenaltyPct: gearCheck.penaltyPct,
    keepsakeExemptCount: gearCheck.keepsakeExemptCount,
  };
}

export function evaluateSynthesizedQuests(
  quests: Quest[],
  party: AdventurerParty,
  options?: {
    factions?: FactionStanding;
    facilities?: GuildFacilities;
  }
): RiskAssessment {
  const questCount = quests.length;
  const combinedDifficulty =
    questCount > 0
      ? Math.max(...quests.map((q) => q.difficulty)) + (questCount - 1)
      : 0;
  const maxBaseDays =
    questCount > 0 ? Math.max(...quests.map((q) => q.durationDays)) : 1;
  const totalDays = questCount > 0 ? maxBaseDays : 1;

  const matchedElementsCount = quests.filter(
    (q) => q.weakness === party.element
  ).length;
  const elementRatio = questCount > 0 ? matchedElementsCount / questCount : 0;
  const elementBonus = Math.round(ELEMENT_SUCCESS_BONUS * elementRatio);

  const partyArchetype = inferPartyArchetype(party);
  const archetypeMatchups = quests.map((q) => {
    const qArch = inferQuestArchetype(q);
    return { qArch, match: getArchetypeMatchup(partyArchetype, qArch) };
  });
  const archetypeBonusPct =
    questCount > 0
      ? Math.round(
          archetypeMatchups.reduce((s, m) => s + m.match.bonusPct, 0) /
            questCount
        )
      : 0;
  const archetypeMismatchCount = archetypeMatchups.filter(
    (m) => m.match.relation === 'mismatch'
  ).length;
  const primaryQuestArchetype = archetypeMatchups[0]?.qArch ?? 'balanced';
  const archetypeMatchLabel =
    archetypeBonusPct > 0
      ? `型一致（+${archetypeBonusPct}%）`
      : archetypeBonusPct < 0
        ? `型不利（${archetypeBonusPct}%）`
        : partyArchetype === 'balanced'
          ? '均衡（±0%）'
          : '中立（±0%）';

  const isLongSynthesis = questCount >= 2 && totalDays >= 2;
  const longExtraDays = isLongSynthesis ? totalDays - 1 : 0;
  const longSynthRewardMult = isLongSynthesis ? 1 + longExtraDays * 0.18 : 1;
  const longSynthRewardPct = isLongSynthesis ? longExtraDays * 18 : 0;
  const longSynthRatePenalty = isLongSynthesis ? longExtraDays * 5 : 0;

  const condMods = getPartyConditionModifiers(party);
  const longSynthExtraInjuryDays =
    (isLongSynthesis ? 1 : 0) + condMods.extraInjuryDays;
  const tavernMult = getTavernFatigueMultiplier(
    options?.facilities,
    options?.factions
  );
  const estimatedFatigueGain = Math.round(
    quests.reduce((sum, q) => sum + getQuestFatigueCost(q), 0) * tavernMult
  );
  const estimatedSatisfactionDelta = estimateMissionSatisfactionDelta(
    quests,
    party.level,
    party.bondLevel ?? 15
  );
  const satisfactionReasonLabel = getMissionSatisfactionReason(
    quests,
    party.level,
    estimatedSatisfactionDelta
  );
  const satisfactionBondMitigationPct = condMods.dissatisfactionMitigationPct;

  const merchantsTrust = options?.factions?.merchants ?? 50;
  const merchantGoldMult =
    merchantsTrust >= 75 ? 1.15 : merchantsTrust >= 60 ? 1.08 : 1;
  const explorersTrust = options?.factions?.explorers ?? 50;
  const explorersExpMult =
    explorersTrust >= 60 ? 1.12 : explorersTrust < 30 ? 0.9 : 1;

  const batchBonus = getSynthesisBatchBonus(questCount);
  const totalGold = Math.round(
    quests.reduce((s, q) => s + q.rewardGold + getQuestRallyGoldBonus(q), 0) *
      batchBonus *
      longSynthRewardMult *
      merchantGoldMult
  );
  const totalProsperity = Math.round(
    quests.reduce((s, q) => s + q.rewardProsperity, 0) *
      batchBonus *
      longSynthRewardMult
  );
  const baseExpSum = quests.reduce((s, q) => s + q.rewardExp, 0);
  const elementExpFactor = 1 + elementRatio * 0.25;
  const memberGrowthFactor = getGrowthMultiplierForMembers(party.memberCount);

  const equipmentBonusPct = getPartyEquipmentBonus(party).successBonusPct;

  const bossQuest = quests.find((q) => q.isBoss);
  if (bossQuest && bossQuest.bossTargetLevel) {
    const targetLv = bossQuest.bossTargetLevel;
    const lvShortfall = Math.max(0, targetLv - party.level);
    const synthPenalty = Math.max(0, questCount - 1) * 20;
    const baseRate = Math.max(25, 90 - lvShortfall * 10 - synthPenalty);
    const heroBossBonus =
      party.isHeroParty && party.level >= 5
        ? party.level >= 8
          ? 18
          : party.level === 7
            ? 13
            : party.level === 6
              ? 8
              : 4
        : 0;
    const bossGearCheck = evaluateGearShortfallPenalty(
      [party],
      bossQuest.difficulty,
      'boss'
    );
    const rawSuccessRate = Math.max(
      5,
      Math.min(
        99,
        baseRate +
          elementBonus +
          archetypeBonusPct +
          heroBossBonus +
          equipmentBonusPct +
          condMods.netSuccessModifierPct -
          bossGearCheck.penaltyPct
      )
    );
    const successRate =
      bossQuest.isFinalBoss && party.isHeroParty && party.level >= 8
        ? Math.max(95, rawSuccessRate)
        : rawSuccessRate;

    const failRate = (100 - successRate) / 100;
    const wipeoutChanceOnFail =
      lvShortfall >= 3
        ? (lvShortfall === 3 ? 0.18 : 0.35) * (1 - elementRatio * 0.4)
        : 0;
    const wipeoutRiskPercent = Math.round(failRate * wipeoutChanceOnFail * 100);

    const expGapFactor = lvShortfall === 0 ? 1.1 : lvShortfall === 1 ? 1.2 : 1.35;
    const estimatedExp = Math.round(
      baseExpSum *
        expGapFactor *
        elementExpFactor *
        memberGrowthFactor *
        batchBonus *
        condMods.expMultiplier *
        explorersExpMult
    );

    const riskTag: RiskAssessment['riskTag'] =
      successRate >= 85
        ? 'safe'
        : successRate >= 65
          ? 'moderate'
          : lvShortfall >= 3
            ? 'lethal'
            : 'risky';

    const tierLabel =
      successRate >= 88
        ? '討伐圏内'
        : successRate >= 68
          ? '好勝負'
          : lvShortfall >= 3
            ? '強敵・危険'
            : '苦戦予想';

    const adviceText =
      bossQuest.isFinalBoss && party.isHeroParty && party.level >= 8
        ? '勇者一行が到達した最高Lv.8の精鋭です。気質を問わず95%以上の勝率で最終決戦を制覇できます。'
        : successRate >= 88
          ? '十分な戦力と相性が整っています。討伐成功の可能性が極めて高い決戦です。'
          : successRate >= 68
            ? '十分討伐を狙える戦力です。気質一致やLv育成でさらに磐石になります。'
            : `推奨Lv.${targetLv}の討伐目標に対し部隊Lvが不足しています。育成や相性一致で勝率を上げましょう。`;

    return {
      combinedDifficulty,
      totalDays,
      questCount,
      matchedElementsCount,
      successRate,
      wipeoutRiskPercent,
      totalGold,
      totalProsperity,
      estimatedExp,
      tierLabel,
      riskTag,
      adviceText,
      equipmentBonusPct,
      conditionBonusPct: condMods.netSuccessModifierPct,
      fatiguePenaltyPct: condMods.fatiguePenaltyPct,
      bondBonusPct: condMods.bondBonusPct,
      estimatedFatigueGain,
      estimatedSatisfactionDelta,
      satisfactionBondMitigationPct,
      satisfactionReasonLabel,
      partyArchetype,
      questArchetype: primaryQuestArchetype,
      archetypeBonusPct,
      archetypeMatchLabel,
      projectedFailureTier: wipeoutRiskPercent >= 5 ? 'wipeout' : successRate < 70 ? 'severe' : 'moderate',
      dangerBadgeLabel: wipeoutRiskPercent >= 5 ? '全滅圏' : successRate < 70 ? '重傷・装備喪失圏' : '注意',
      dangerTone: wipeoutRiskPercent >= 5 ? 'lethal' : successRate < 70 ? 'severe' : 'warn',
      equipLossRiskPct: Math.round(failRate * (lvShortfall >= 2 ? 25 : 0)),
      injuryWeeksRange: wipeoutRiskPercent >= 5 ? '全滅の恐れ' : '2〜4週',
      avgGearPower: bossGearCheck.avgGearPower,
      requiredGearPower: bossGearCheck.requiredGearPower,
      gearShortfallPenaltyPct: bossGearCheck.penaltyPct,
      keepsakeExemptCount: bossGearCheck.keepsakeExemptCount,
    };
  }

  const diffGap = combinedDifficulty - party.level;

  const baseRate = getBaseSuccessRate(diffGap);

  const normalGearCheck = evaluateGearShortfallPenalty(
    [party],
    combinedDifficulty,
    'normal'
  );

  const npcBonusPowerPct = Math.max(0, Math.min(20, party.npcBonusPowerPct ?? 0));

  const successRate = Math.max(
    5,
    Math.min(
      99,
      baseRate +
        elementBonus +
        archetypeBonusPct +
        equipmentBonusPct +
        npcBonusPowerPct +
        condMods.netSuccessModifierPct -
        longSynthRatePenalty -
        normalGearCheck.penaltyPct
    )
  );

  const riskProfile = evaluateFailureRiskProfile({
    diffGap,
    mismatchCount: archetypeMismatchCount,
    elementRatio,
    fatigue: party.fatigue ?? 0,
    morale: party.morale ?? 65,
    successRate,
    isLongSynthesis,
    longExtraDays,
  });
  const wipeoutRiskPercent = riskProfile.wipeoutRiskPercent;

  const expGapFactor =
    diffGap <= -2 ? 0.18 : diffGap === -1 ? 0.42 : diffGap === 0 ? 0.9 : 1.35;
  const estimatedExp = Math.round(
    baseExpSum *
      expGapFactor *
      elementExpFactor *
      memberGrowthFactor *
      batchBonus *
      longSynthRewardMult *
      condMods.expMultiplier *
      explorersExpMult
  );

  const longNote = isLongSynthesis
    ? ` 長期合成（${totalDays}週）: 報酬・発展+${longSynthRewardPct}%の代わりに成功率-${longSynthRatePenalty}%＆失敗時療養+1週。`
    : '';
  const fatigueNote =
    condMods.fatiguePenaltyPct >= 12
      ? ` 疲労（${condMods.fatigue}%）により成功率-${condMods.fatiguePenaltyPct}%。`
      : '';
  const archNote =
    archetypeBonusPct < 0
      ? ` 編成型不利（${archetypeBonusPct}%）。`
      : archetypeBonusPct > 0
        ? ` 編成型一致（+${archetypeBonusPct}%）。`
        : '';
  const gearNote =
    normalGearCheck.penaltyPct > 0
      ? ` 装備不足（-${normalGearCheck.penaltyPct}%：平均${normalGearCheck.avgGearPower}/目安${normalGearCheck.requiredGearPower}）。`
      : '';

  const sharedRiskFields = {
    satisfactionReasonLabel,
    partyArchetype,
    questArchetype: primaryQuestArchetype,
    archetypeBonusPct,
    archetypeMatchLabel,
    projectedFailureTier: riskProfile.projectedFailureTier,
    dangerBadgeLabel: riskProfile.dangerBadgeLabel,
    dangerTone: riskProfile.dangerTone,
    equipLossRiskPct: riskProfile.equipLossRiskPct,
    injuryWeeksRange: riskProfile.injuryWeeksRange,
    avgGearPower: normalGearCheck.avgGearPower,
    requiredGearPower: normalGearCheck.requiredGearPower,
    gearShortfallPenaltyPct: normalGearCheck.penaltyPct,
    keepsakeExemptCount: normalGearCheck.keepsakeExemptCount,
  };

  if (diffGap >= 2) {
    return {
      combinedDifficulty,
      totalDays,
      questCount,
      matchedElementsCount,
      successRate,
      wipeoutRiskPercent,
      totalGold,
      totalProsperity,
      estimatedExp,
      tierLabel: '無謀な合成難度',
      riskTag: 'lethal',
      adviceText: `合成難易度がパーティーLvを大きく上回っています。失敗時は全滅・装備喪失の危険があります。${gearNote}${archNote}${longNote}${fatigueNote}`,
      isLongSynthesis,
      longSynthRewardPct,
      longSynthRatePenalty,
      longSynthExtraInjuryDays,
      equipmentBonusPct,
      conditionBonusPct: condMods.netSuccessModifierPct,
      fatiguePenaltyPct: condMods.fatiguePenaltyPct,
      bondBonusPct: condMods.bondBonusPct,
      estimatedFatigueGain,
      estimatedSatisfactionDelta,
      satisfactionBondMitigationPct,
      ...sharedRiskFields,
    };
  }

  if (diffGap === 1) {
    return {
      combinedDifficulty,
      totalDays,
      questCount,
      matchedElementsCount,
      successRate,
      wipeoutRiskPercent,
      totalGold,
      totalProsperity,
      estimatedExp,
      tierLabel: elementRatio >= 0.5 ? '好機・格上挑戦' : 'やや危険',
      riskTag: elementRatio >= 0.5 ? 'moderate' : 'risky',
      adviceText: `${
        elementRatio >= 0.5
          ? '気質・得手が噛み合っており突破可能です。大きな成長と評判向上を見込めます。'
          : 'やや背伸びした合成難度です。失敗・負傷の恐れがあります。'
      }${gearNote}${archNote}${longNote}${fatigueNote}`,
      isLongSynthesis,
      longSynthRewardPct,
      longSynthRatePenalty,
      longSynthExtraInjuryDays,
      equipmentBonusPct,
      conditionBonusPct: condMods.netSuccessModifierPct,
      fatiguePenaltyPct: condMods.fatiguePenaltyPct,
      bondBonusPct: condMods.bondBonusPct,
      estimatedFatigueGain,
      estimatedSatisfactionDelta,
      satisfactionBondMitigationPct,
      ...sharedRiskFields,
    };
  }

  if (diffGap === 0) {
    return {
      combinedDifficulty,
      totalDays,
      questCount,
      matchedElementsCount,
      successRate,
      wipeoutRiskPercent,
      totalGold,
      totalProsperity,
      estimatedExp,
      tierLabel: elementRatio >= 0.5 ? '理想的な構成' : '適正水準',
      riskTag: riskProfile.projectedFailureTier === 'severe' ? 'risky' : 'safe',
      adviceText: `${
        elementRatio >= 0.5
          ? '難易度・性格ともに好条件です。堅実に評判と成果を伸ばせます。'
          : 'Lv相応の堅実な依頼構成です。'
      }${gearNote}${archNote}${longNote}${fatigueNote}`,
      isLongSynthesis,
      longSynthRewardPct,
      longSynthRatePenalty,
      longSynthExtraInjuryDays,
      equipmentBonusPct,
      conditionBonusPct: condMods.netSuccessModifierPct,
      fatiguePenaltyPct: condMods.fatiguePenaltyPct,
      bondBonusPct: condMods.bondBonusPct,
      estimatedFatigueGain,
      estimatedSatisfactionDelta,
      satisfactionBondMitigationPct,
      ...sharedRiskFields,
    };
  }

  return {
    combinedDifficulty,
    totalDays,
    questCount,
    matchedElementsCount,
    successRate,
    wipeoutRiskPercent,
    totalGold,
    totalProsperity,
    estimatedExp,
    tierLabel: '余裕あり（低成長）',
    riskTag: 'safe',
    adviceText: `安全に達成できますが、難度が低すぎるため経験値も評判の伸びも控えめです。${gearNote}${archNote}${longNote}${fatigueNote}`,
    isLongSynthesis,
    longSynthRewardPct,
    longSynthRatePenalty,
    longSynthExtraInjuryDays,
    equipmentBonusPct,
    conditionBonusPct: condMods.netSuccessModifierPct,
    fatiguePenaltyPct: condMods.fatiguePenaltyPct,
    bondBonusPct: condMods.bondBonusPct,
    estimatedFatigueGain,
    estimatedSatisfactionDelta,
    satisfactionBondMitigationPct,
    ...sharedRiskFields,
  };
}

export interface SiegeWeekEvaluation {
  combatRatio: number;
  progressBefore: number;
  progressGain: number;
  progressAfter: number;
  willComplete: boolean;
  weeksElapsedBefore: number;
  weeksElapsedAfter: number;
  deadlineWeeks: number;
  weeksRemaining: number;
  weeksRemainingAfter: number;
  willDeadlineFail: boolean;
  counterFatigue: number;
  projectedFatigue: number;
  willRetreat: boolean;
  willWipeout: boolean;
  injuryWeeksOnRetreat: number;
  weeklyThreat: number;
  summaryLabel: string;
  warnings: string[];
}

export function evaluateSiegeWeek(
  party: AdventurerParty,
  quest: Quest,
  options?: {
    factions?: FactionStanding;
    facilities?: GuildFacilities;
  }
): SiegeWeekEvaluation {
  const progressBefore = Math.max(
    0,
    Math.min(100, Math.round(quest.siegeProgress ?? 0))
  );
  const weeksElapsedBefore = Math.max(0, Math.floor(quest.siegeWeeksElapsed ?? 0));
  const deadlineWeeks =
    quest.siegeDeadlineWeeks ?? getSiegeDeadlineWeeks(quest.difficulty);
  const combatRatio = evaluateSynthesizedQuests([quest], party, options).successRate;
  const progressGain = Math.max(
    0,
    Math.round(
      combatRatio * SIEGE_PROGRESS_MULT -
        weeksElapsedBefore * SIEGE_MOMENTUM_PENALTY_PER_WEEK
    )
  );
  const progressAfter = Math.min(100, progressBefore + progressGain);
  const weeksElapsedAfter = weeksElapsedBefore + 1;
  const weeksRemaining = Math.max(0, deadlineWeeks - weeksElapsedBefore);
  const weeksRemainingAfter = Math.max(0, deadlineWeeks - weeksElapsedAfter);
  const willComplete = progressAfter >= 100;
  const willDeadlineFail = !willComplete && weeksElapsedAfter >= deadlineWeeks;

  const diffGap = quest.difficulty - party.level;
  const counterFatigue = Math.round(
    (getQuestFatigueCost(quest) + Math.max(0, diffGap) * 6) *
      getTavernFatigueMultiplier(options?.facilities, options?.factions)
  );
  const projectedFatigue = Math.min(
    100,
    (party.fatigue ?? 0) + counterFatigue
  );
  const willWipeout =
    !willComplete &&
    (diffGap >= SIEGE_WIPEOUT_DIFF_GAP ||
      combatRatio < SIEGE_WIPEOUT_COMBAT_RATIO);
  const willRetreat = !willComplete && !willWipeout && projectedFatigue >= 100;

  const sanctuaryTrust = options?.factions?.sanctuary ?? 50;
  const injuryWeeksOnRetreat = Math.max(
    1,
    SIEGE_RETREAT_RECOVERY_BASE_WEEKS +
      (quest.difficulty >= 5 ? SIEGE_RETREAT_RECOVERY_DIFF5_EXTRA_WEEKS : 0) -
      (sanctuaryTrust >= 60 ? 1 : 0)
  );

  const threatBand: 4 | 5 = quest.difficulty >= 5 ? 5 : 4;
  const weeklyThreat = SIEGE_WEEKLY_THREAT_BY_DIFFICULTY[threatBand];

  const warnings: string[] = [];
  if (willWipeout) warnings.push('全滅（確定）');
  if (willDeadlineFail) warnings.push('期限切れ（攻略失敗）');
  if (willRetreat) warnings.push(`今週で撤退（療養${injuryWeeksOnRetreat}週）`);
  if (!willComplete && !willDeadlineFail && weeksRemainingAfter <= 1) {
    warnings.push('期限切れ注意');
  }

  const summaryLabel = willComplete
    ? weeksElapsedAfter === 1
      ? '初週攻略（大成功相当）'
      : '攻略完了'
    : willWipeout
      ? '全滅（確定）'
      : willDeadlineFail
        ? '期限切れ（攻略失敗）'
        : willRetreat
          ? `強制撤退（療養${injuryWeeksOnRetreat}週）`
          : `継続（累計${progressAfter}% / 残り${weeksRemainingAfter}週）`;

  return {
    combatRatio,
    progressBefore,
    progressGain,
    progressAfter,
    willComplete,
    weeksElapsedBefore,
    weeksElapsedAfter,
    deadlineWeeks,
    weeksRemaining,
    weeksRemainingAfter,
    willDeadlineFail,
    counterFatigue,
    projectedFatigue,
    willRetreat,
    willWipeout,
    injuryWeeksOnRetreat,
    weeklyThreat,
    summaryLabel,
    warnings,
  };
}

function buildQuestCombinations(items: Quest[], size: number): Quest[][] {
  if (size <= 0) return [[]];
  if (items.length < size) return [];
  const results: Quest[][] = [];
  const current: Quest[] = [];
  const walk = (start: number) => {
    if (current.length === size) {
      results.push([...current]);
      return;
    }
    const needed = size - current.length;
    for (let i = start; i <= items.length - needed; i += 1) {
      current.push(items[i]);
      walk(i + 1);
      current.pop();
    }
  };
  walk(0);
  return results;
}

export function autoAssignQuests(
  parties: AdventurerParty[],
  deskQuests: Quest[],
  currentAssignments: Record<string, Quest[]> = {},
  targetRate = 80
): {
  nextAssignments: Record<string, Quest[]>;
  remainingDeskQuests: Quest[];
  assignedQuestCount: number;
  assignedPartyCount: number;
} {
  const nextAssignments: Record<string, Quest[]> = {};
  for (const [partyId, list] of Object.entries(currentAssignments)) {
    if (list.length > 0) {
      nextAssignments[partyId] = [...list];
    }
  }

  const eligibleParties = parties
    .filter(
      (p) =>
        p.condition === 'ready' && (nextAssignments[p.id]?.length ?? 0) === 0
    )
    .sort((a, b) => a.level - b.level);

  const usedQuestIds = new Set<string>();
  for (const list of Object.values(nextAssignments)) {
    for (const q of list) usedQuestIds.add(q.id);
  }

  let assignedQuestCount = 0;
  let assignedPartyCount = 0;

  for (const party of eligibleParties) {
    const availableQuests = deskQuests.filter(
      (q) =>
        !usedQuestIds.has(q.id) &&
        !q.isBoss &&
        !q.isFactionCrisis &&
        !isSiegeQuest(q) &&
        (!q.designatedPartyId || q.designatedPartyId === party.id)
    );
    if (availableQuests.length === 0) continue;

    let bestBundle: Quest[] | null = null;
    let bestScore = Number.NEGATIVE_INFINITY;

    const maxSize = Math.min(MAX_QUESTS_PER_PARTY, availableQuests.length);
    for (let size = 1; size <= maxSize; size += 1) {
      for (const bundle of buildQuestCombinations(availableQuests, size)) {
        const assessment = evaluateSynthesizedQuests(bundle, party);
        if (assessment.wipeoutRiskPercent > 0) continue;
        if (assessment.successRate < 72) continue;

        const distFromTarget = Math.abs(assessment.successRate - targetRate);
        const synthBonus = (size - 1) * 28;
        const routineBonus = bundle.reduce((sum, q) => {
          const isUrgent =
            q.isScenario ||
            q.isTrouble ||
            (!q.isScenario &&
              q.isPersistent &&
              q.persistenceKind === 'escalating');
          return sum + (isUrgent ? -14 : 6);
        }, 0);
        const valueEff = Math.min(
          25,
          (assessment.totalGold + assessment.totalProsperity) /
            (assessment.totalDays * 20)
        );
        const score =
          120 - distFromTarget * 3.2 + synthBonus + routineBonus + valueEff;

        if (score > bestScore) {
          bestScore = score;
          bestBundle = bundle;
        }
      }
    }

    // Fallback: pick safest single non-boss quest (>= 55% success, no wipeout)
    if (!bestBundle) {
      let fallbackQuest: Quest | null = null;
      let fallbackScore = Number.NEGATIVE_INFINITY;
      for (const q of availableQuests) {
        const assessment = evaluateSynthesizedQuests([q], party);
        if (assessment.wipeoutRiskPercent > 0 || assessment.successRate < 55) {
          continue;
        }
        const isUrgent =
          q.isScenario ||
          q.isTrouble ||
          (!q.isScenario && q.isPersistent && q.persistenceKind === 'escalating');
        const score = assessment.successRate + (isUrgent ? -10 : 5);
        if (score > fallbackScore) {
          fallbackScore = score;
          fallbackQuest = q;
        }
      }
      if (fallbackQuest) {
        bestBundle = [fallbackQuest];
      }
    }

    if (bestBundle && bestBundle.length > 0) {
      nextAssignments[party.id] = bestBundle;
      for (const q of bestBundle) {
        usedQuestIds.add(q.id);
      }
      assignedQuestCount += bestBundle.length;
      assignedPartyCount += 1;
    }
  }

  const remainingDeskQuests = deskQuests.filter((q) => !usedQuestIds.has(q.id));

  return {
    nextAssignments,
    remainingDeskQuests,
    assignedQuestCount,
    assignedPartyCount,
  };
}

export function createNewParty(
  existingParties: AdventurerParty[],
  initialLevel: number,
  forcedElement?: ElementType,
  excludeNames?: Set<string>
): AdventurerParty {
  const existingNames = new Set([
    ...existingParties.map((p) => p.name),
    ...(excludeNames ?? []),
  ]);
  const existingElements = new Set(existingParties.map((p) => p.element));

  let candidates = PARTY_TEMPLATES.filter((t) => !existingNames.has(t.name));
  if (candidates.length === 0) {
    candidates = PARTY_TEMPLATES.filter(
      (t) => !(excludeNames?.has(t.name) ?? false)
    );
  }
  if (candidates.length === 0) {
    candidates = [...PARTY_TEMPLATES];
  }

  if (forcedElement) {
    const byEl = candidates.filter((t) => t.element === forcedElement);
    if (byEl.length > 0) candidates = byEl;
  } else {
    const missingEl = candidates.filter((t) => !existingElements.has(t.element));
    if (missingEl.length > 0) {
      candidates = missingEl;
    }
  }

  const tpl = candidates[Math.floor(Math.random() * candidates.length)];
  const baseTaken = existingParties.some((p) => p.name === tpl.name);
  const suffix = baseTaken ? `・改${Math.floor(Math.random() * 9) + 2}` : '';
  const clampedLv = Math.max(1, Math.min(NORMAL_PARTY_MAX_LEVEL, initialLevel));

  return {
    id: `party-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    name: `${tpl.name}${suffix}`,
    classTitle: tpl.classTitle,
    originTag: tpl.originTag,
    membersNote: tpl.membersNote,
    backstory: tpl.backstory,
    memberCount: tpl.memberCount,
    level: clampedLv,
    exp: 0,
    nextExp: getExpForNextLevel(clampedLv, false),
    requiredReputation: getRequiredReputationForLevel(clampedLv),
    element: tpl.element,
    archetype: inferPartyArchetype({
      isHeroParty: false,
      classTitle: tpl.classTitle,
      element: tpl.element,
    }),
    emblemId: tpl.emblemId,
    trait: tpl.trait,
    condition: 'ready',
    recoveryDays: 0,
    activeMission: null,
    fatigue: 0,
    morale: 68,
    bondLevel: 15,
    satisfaction: INITIAL_PARTY_SATISFACTION,
    completedQuests: 0,
    isHeroParty: false,
    purseGold: getInitialPartyPurse(clampedLv),
    debt: 0,
    debtGraceWeeks: 0,
    underTierStreak: 0,
    npcBonusPowerPct: 0,
    npcBlockedQuestFaction: null,
    members: createMembersForParty(
      tpl.membersNote,
      tpl.memberCount,
      tpl.element,
      clampedLv,
      false
    ),
  };
}

export function generateScoutCandidates(
  existingParties: AdventurerParty[],
  reputation: number,
  townLevel = 5
): ScoutCandidate[] {
  let repBaseLv = 1;
  if (reputation >= 70) repBaseLv = 3;
  else if (reputation >= 48) repBaseLv = 2;

  const maxTownBaseLv = Math.min(
    Math.max(1, NORMAL_PARTY_MAX_LEVEL - 1),
    Math.max(1, townLevel + 1)
  );
  repBaseLv = Math.min(repBaseLv, maxTownBaseLv);

  const slotConfigs =
    repBaseLv === 1
      ? [
          { lv: 1, tierLabel: '駆け出し', costBase: 0, costPerLv: 0 },
          { lv: 1, tierLabel: '駆け出し', costBase: 0, costPerLv: 0 },
          { lv: 2, tierLabel: '有望株', costBase: 40, costPerLv: 40 },
          { lv: 2, tierLabel: '熟練寄り', costBase: 55, costPerLv: 42 },
        ]
      : [
          {
            lv: Math.max(1, repBaseLv - 1),
            tierLabel: '若手枠',
            costBase: repBaseLv - 1 <= 1 ? 0 : 45,
            costPerLv: repBaseLv - 1 <= 1 ? 0 : 22,
          },
          {
            lv: repBaseLv,
            tierLabel: '中堅枠',
            costBase: 60,
            costPerLv: 34,
          },
          {
            lv: repBaseLv,
            tierLabel: '実力派',
            costBase: 70,
            costPerLv: 36,
          },
          {
            lv: Math.min(NORMAL_PARTY_MAX_LEVEL - 1, repBaseLv + 1),
            tierLabel: '精鋭枠',
            costBase: 85,
            costPerLv: 48,
          },
        ];

  const usedNames = new Set<string>(existingParties.map((p) => p.name));
  const usedElements = new Set<ElementType>();
  const allElements: ElementType[] = [
    'fire',
    'water',
    'wind',
    'earth',
    'light',
    'dark',
  ];

  return slotConfigs.map((cfg, idx) => {
    const unusedElements = allElements.filter((el) => !usedElements.has(el));
    const forcedEl =
      unusedElements[Math.floor(Math.random() * unusedElements.length)];
    const party = createNewParty(
      existingParties,
      cfg.lv,
      forcedEl,
      usedNames
    );
    usedNames.add(party.name);
    usedElements.add(party.element);

    const hireCost =
      cfg.lv <= 1
        ? 0
        : cfg.costBase + cfg.lv * cfg.costPerLv + (party.memberCount - 2) * 5;

    return {
      id: `scout-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 5)}`,
      party,
      hireCost,
      tierLabel: cfg.tierLabel,
    };
  });
}

function pickRandomLine(lines: [string, string, string]): string {
  return lines[Math.floor(Math.random() * lines.length)];
}

function deductProsperityFromDevelopment(
  dev: TownDevelopment,
  amount: number
): { nextDev: TownDevelopment; actualLost: number } {
  const nextDev: TownDevelopment = { ...dev };
  const total = getTotalProsperity(nextDev);
  const targetLoss = Math.min(total, Math.max(0, Math.round(amount)));
  if (targetLoss <= 0) {
    return { nextDev, actualLost: 0 };
  }

  let remaining = targetLoss;
  // First deduct proportionally across sectors
  for (const key of DEV_SECTOR_KEYS) {
    if (nextDev[key] <= 0) continue;
    const share = Math.min(
      nextDev[key],
      Math.floor((targetLoss * nextDev[key]) / total)
    );
    nextDev[key] -= share;
    remaining -= share;
  }

  // Distribute any rounding remainder across remaining non-zero sectors (largest first)
  while (remaining > 0) {
    const sorted = [...DEV_SECTOR_KEYS].sort((a, b) => nextDev[b] - nextDev[a]);
    const pick = sorted.find((k) => nextDev[k] > 0);
    if (!pick) break;
    nextDev[pick] -= 1;
    remaining -= 1;
  }

  return {
    nextDev,
    actualLost: targetLoss - remaining,
  };
}

export function addProsperityToDevelopment(
  dev: TownDevelopment,
  amount: number
): TownDevelopment {
  const targetAdd = Math.max(0, Math.round(amount));
  if (targetAdd <= 0) return { ...dev };
  const perSector = Math.floor(targetAdd / DEV_SECTOR_KEYS.length);
  const remainder = targetAdd % DEV_SECTOR_KEYS.length;
  const nextDev: TownDevelopment = { ...dev };
  DEV_SECTOR_KEYS.forEach((key, idx) => {
    nextDev[key] += perSector + (idx < remainder ? 1 : 0);
  });
  return nextDev;
}

function resolveSurveyForParty(
  party: AdventurerParty,
  regionState: SurveyRegionState,
  day: number,
  facilities: GuildFacilities,
  factions: FactionStanding
): { resolution: SurveyResolution; nextRegion: SurveyRegionState } {
  const meta = SURVEY_REGION_META[regionState.id];
  const matched = meta.elements.includes(party.element);
  const levelFactor = Math.max(
    0.75,
    Math.min(1.6, 1 + (party.level - meta.recommendedLevel) * 0.12)
  );
  const explorersStanding = Math.round(factions.explorers ?? 50);
  const explorersFactor = getExplorerSurveyProgressMultiplier(explorersStanding);
  const explorerRewardMult = getExplorerSurveyRewardMultiplier(explorersStanding);
  const condMods = getPartyConditionModifiers(party);

  const progressGain = Math.max(
    12,
    Math.round(
      meta.baseProgressPerDay *
        levelFactor *
        (matched ? 1.35 : 1) *
        explorersFactor
    )
  );

  const progressBefore = regionState.progress;
  const rawAfter = progressBefore + progressGain;
  const milestoneCompleted = rawAfter >= 100;
  const progressAfter = milestoneCompleted ? 100 : rawAfter;

  const isExplorerIntimate = explorersStanding >= 75;
  const baseMaterials =
    Math.max(
      2,
      Math.round(meta.baseMaterialsYield * (matched ? 1.3 : 1) * levelFactor)
    ) + (milestoneCompleted ? 4 : 0);
  const materialsEarned = Math.max(1, Math.round(baseMaterials * explorerRewardMult));
  const baseGold =
    Math.max(15, Math.round(meta.baseGoldYield * (matched ? 1.2 : 1))) +
    (milestoneCompleted ? 40 : 0);
  const goldEarned = Math.max(10, Math.round(baseGold * explorerRewardMult));
  const expEarned = Math.round(
    (24 + meta.recommendedLevel * 12) * condMods.expMultiplier
  );

  const maxPartyLevel = getMaxLevelForParty(Boolean(party.isHeroParty));
  party.exp += expEarned;
  while (party.exp >= party.nextExp && party.level < maxPartyLevel) {
    party.exp -= party.nextExp;
    party.level += 1;
    party.nextExp = getExpForNextLevel(party.level, Boolean(party.isHeroParty));
    party.requiredReputation = Math.max(
      party.requiredReputation,
      getRequiredReputationForLevel(party.level)
    );
  }
  if (party.level >= maxPartyLevel) {
    party.exp = party.nextExp;
  }
  const surveyFatigueGain = Math.round(
    14 * getTavernFatigueMultiplier(facilities, factions)
  );
  party.fatigue = Math.min(100, (party.fatigue ?? 0) + surveyFatigueGain);
  party.morale = Math.min(100, (party.morale ?? 65) + 3);
  party.bondLevel = applyDiminishingBondGain(party.bondLevel ?? 15, 1).nextBond;

  let equipmentGained: EquipmentGainEvent | null = null;
  if (milestoneCompleted && Math.random() < (isExplorerIntimate ? 0.55 : 0.45)) {
    const dropTier = Math.max(1, Math.min(5, meta.recommendedLevel)) as
      | 1
      | 2
      | 3
      | 4
      | 5;
    const item =
      isExplorerIntimate && Math.random() < 0.65
        ? buildExplorerRelicItem(meta.elements[0], dropTier, day)
        : buildQuestDropEquipment(meta.elements[0], dropTier, day);
    const equipResult = equipBestMemberUpgrade(party, item);
    equipmentGained = {
      questTitle: `${meta.name} 開拓調査`,
      item: equipResult.equippedItem ?? item,
      equipped: equipResult.equipped,
      partyId: party.id,
      partyName: party.name,
      memberId: equipResult.memberId,
      memberName: equipResult.memberName,
      replacedItemName: equipResult.replacedItemName,
      blockedByKeepsake: equipResult.blockedByKeepsakeOnly,
    };
  }

  const prevSatisfaction = party.satisfaction ?? INITIAL_PARTY_SATISFACTION;
  const rawSurveySatBase =
    meta.recommendedLevel >= party.level
      ? 3
      : meta.recommendedLevel === party.level - 1
        ? -1
        : -4;
  const surveySatBase =
    rawSurveySatBase < 0
      ? mitigateDissatisfaction(rawSurveySatBase, party.bondLevel ?? 15)
      : rawSurveySatBase;
  const surveyEquipBonus = equipmentGained?.equipped ? 4 : 0;
  party.satisfaction = Math.max(
    0,
    Math.min(100, prevSatisfaction + surveySatBase + surveyEquipBonus)
  );
  const satisfactionDelta = party.satisfaction - prevSatisfaction;

  const nextRegion: SurveyRegionState = {
    ...regionState,
    progress: milestoneCompleted ? 0 : rawAfter,
    completedCount: regionState.completedCount + (milestoneCompleted ? 1 : 0),
    dangerAlert: Math.max(5, regionState.dangerAlert - 5),
  };

  const detailLine = milestoneCompleted
    ? `${meta.name}の調査が100%に到達（踏破）。開拓資材+${materialsEarned}・${goldEarned}Gを獲得し、ボス弱点解析が前進しました。`
    : `${meta.name}を調査（${progressBefore}%→${progressAfter}%）。開拓資材+${materialsEarned}・${goldEarned}Gを回収。`;

  return {
    nextRegion,
    resolution: {
      partyId: party.id,
      partyName: party.name,
      partyElement: party.element,
      regionId: regionState.id,
      regionName: meta.name,
      progressBefore,
      progressAfter,
      materialsEarned,
      goldEarned,
      expEarned,
      milestoneCompleted,
      satisfactionDelta,
      equipmentGained,
      detailLine,
    },
  };
}

export function resolveDayDispatches(
  day: number,
  deskQuests: Quest[],
  partyAssignments: Record<string, Quest[]>,
  parties: AdventurerParty[],
  currentDevelopment: TownDevelopment,
  currentTownLevel: number,
  currentReputation: number,
  currentThreat: number,
  highestTownLevel = currentTownLevel,
  completedScenarioKeys: string[] = [],
  currentGold = 0,
  scenarioRoute: ScenarioRoute | null = null,
  scenarioQuestContext?: {
    scenarioQuest: Quest | null;
    bossAssaultCommitted: boolean;
    activeScenarioTrack?: ScenarioTrack;
    materials?: number;
    facilities?: GuildFacilities;
    factions?: FactionStanding;
    surveyRegions?: SurveyRegionState[];
    surveyAssignments?: Record<string, SurveyRegionId>;
    nextPrereqEligibleWeek?: number;
    nextBossEligibleWeek?: number;
    sanctuaryWardUsedWeek?: number;
    npcActors?: NpcActorState[];
    factionDominance?: FactionDominanceState;
  }
): {
  updatedParties: AdventurerParty[];
  nextDevelopment: TownDevelopment;
  nextProsperity: number;
  nextTownLevel: number;
  nextHighestTownLevel: number;
  nextReputation: number;
  nextThreat: number;
  nextMaterials: number;
  nextFactions: FactionStanding;
  nextSurveyRegions: SurveyRegionState[];
  nextNpcActors: NpcActorState[];
  nextFactionDominance: FactionDominanceState;
  nextScenarioRoute: ScenarioRoute | null;
  lockedScenarioRoute: ScenarioRoute | null;
  nextScenarioTrack: ScenarioTrack;
  newlyCompletedScenarioKeys: string[];
  newlyResolvedCooldownTitles: string[];
  nextScenarioQuest: Quest | null;
  nextPrereqEligibleWeek: number;
  nextBossEligibleWeek: number;
  nextSanctuaryWardUsedWeek: number;
  report: DayReport;
} {
  const workingParties: AdventurerParty[] = parties.map((p) => ({
    ...p,
    fatigue: p.fatigue ?? 0,
    morale: p.morale ?? 65,
    bondLevel: p.bondLevel ?? 15,
    satisfaction: p.satisfaction ?? INITIAL_PARTY_SATISFACTION,
    purseGold: p.purseGold ?? getInitialPartyPurse(p.level),
    debt: Math.max(0, p.debt ?? 0),
    debtGraceWeeks: Math.max(0, p.debtGraceWeeks ?? 0),
    underTierStreak: Math.max(0, p.underTierStreak ?? 0),
    npcBonusPowerPct: Math.max(0, p.npcBonusPowerPct ?? 0),
    members: (p.members ?? []).map((m) => ({
      ...m,
      equipment: { ...m.equipment },
    })),
  }));
  const npcActors = (scenarioQuestContext?.npcActors ?? []).map((n) => ({
    ...n,
  }));
  const startDominance: FactionDominanceState = scenarioQuestContext?.factionDominance ?? {
    activeNpcId: null,
    startedWeek: null,
    pendingCheck: false,
  };
  const dominantNpcId = startDominance.activeNpcId;
  const dominantPenalty = dominantNpcId
    ? getDominanceWeeklyPenalty(dominantNpcId, currentTownLevel)
    : null;
  const partyShareRate = Math.max(
    0.2,
    getPartyQuestShareRate(npcActors) + (dominantPenalty?.shareRateDelta ?? 0)
  );
  const dominanceInnFeeMultBonus = dominantPenalty?.innFeeMultBonus ?? 0;
  const dominanceEvents: DominanceEvent[] = [];
  const nextFactionDominance: FactionDominanceState = { ...startDominance };
  if (dominantPenalty) {
    dominanceEvents.push({
      npcId: dominantPenalty.npcId,
      npcName: dominantPenalty.npcName,
      kind: 'weekly_penalty',
      title: '専横の継続',
      summary: `【${dominantPenalty.npcName}の専横】${dominantPenalty.specificSummary}／${dominantPenalty.commonSummary}`,
    });
  }
  const innFeeEvents: InnFeeEvent[] = [];
  const partyPurseUpdates: PartyPurseUpdate[] = [];
  const justEnteredDebtIds = new Set<string>();
  const applyPursePayout = (p: AdventurerParty, missionGoldEarned: number) => {
    if (missionGoldEarned <= 0) return;
    const purseEarned = Math.max(5, Math.round(missionGoldEarned * partyShareRate));
    let debtPaid = 0;
    let remaining = purseEarned;
    const curDebt = Math.max(0, p.debt ?? 0);
    if (curDebt > 0) {
      debtPaid = Math.min(curDebt, remaining);
      p.debt = curDebt - debtPaid;
      remaining -= debtPaid;
      if ((p.debt ?? 0) === 0) {
        p.debtGraceWeeks = 0;
      }
    }
    p.purseGold = Math.max(0, (p.purseGold ?? 0) + remaining);
    partyPurseUpdates.push({
      partyId: p.id,
      partyName: p.name,
      purseEarned,
      debtPaid,
      purseAfter: p.purseGold ?? 0,
      debtAfter: p.debt ?? 0,
    });
  };
  const applyUnderTierStreak = (p: AdventurerParty, quests: Quest[]) => {
    const isAllUnderTier =
      quests.length > 0 &&
      quests.every(
        (q) =>
          !q.isBoss &&
          !q.isScenario &&
          q.difficulty < p.level &&
          !(p.level >= 5 && q.difficulty >= 5)
      );
    if (isAllUnderTier) {
      const nextStreak = (p.underTierStreak ?? 0) + 1;
      p.underTierStreak = nextStreak;
      if (nextStreak >= 2) {
        p.satisfaction = Math.max(0, (p.satisfaction ?? INITIAL_PARTY_SATISFACTION) - 10);
      }
    } else if (quests.some((q) => q.difficulty >= p.level || q.isBoss)) {
      p.underTierStreak = 0;
    }
  };
  const startReadyPartyIds = new Set(
    parties.filter((p) => p.condition === 'ready').map((p) => p.id)
  );
  const activeScenarioQuest = scenarioQuestContext?.scenarioQuest ?? null;
  const currentScenarioTrack: ScenarioTrack =
    scenarioQuestContext?.activeScenarioTrack ?? 'main';
  const facilities: GuildFacilities = {
    ...INITIAL_GUILD_FACILITIES,
    ...(scenarioQuestContext?.facilities ?? {}),
  };
  const workingFactions: FactionStanding = {
    ...INITIAL_FACTION_STANDING,
    ...(scenarioQuestContext?.factions ?? {}),
  };
  let sanctuaryWardUsedWeek = scenarioQuestContext?.sanctuaryWardUsedWeek ?? 0;
  const sanctuaryWardNotes: string[] = [];
  const isSanctuaryWardReady = () =>
    (workingFactions.sanctuary ?? 50) >= 75 && sanctuaryWardUsedWeek !== day;
  const consumeSanctuaryWard = (note: string) => {
    sanctuaryWardUsedWeek = day;
    sanctuaryWardNotes.push(note);
  };
  const factionDeltas: Partial<Record<FactionId, number>> = {};
  const addFactionDelta = (factionId: FactionId, delta: number) => {
    if (delta === 0) return;
    const prev = workingFactions[factionId];
    const next = Math.max(0, Math.min(100, prev + delta));
    workingFactions[factionId] = next;
    factionDeltas[factionId] = (factionDeltas[factionId] ?? 0) + (next - prev);
  };

  const workingSurveyRegions: SurveyRegionState[] = (
    scenarioQuestContext?.surveyRegions ?? []
  ).map((r) => ({ ...r }));
  const surveyAssignments = scenarioQuestContext?.surveyAssignments ?? {};
  const materialsBefore = scenarioQuestContext?.materials ?? 0;

  const isExecutingBossAssault = Boolean(
    scenarioQuestContext?.bossAssaultCommitted &&
      activeScenarioQuest?.isBoss &&
      startReadyPartyIds.size > 0
  );

  const resolutions: QuestResolution[] = [];
  const siegeUpdates: SiegeUpdate[] = [];
  const surveyResolutions: SurveyResolution[] = [];
  let bossAssaultReport: BossAssaultReport | null = null;
  const ongoingMissions: OngoingMissionUpdate[] = [];
  const idleUpdates: PartyIdleUpdate[] = [];
  const lostPartyIds = new Set<string>();
  const returnedPersistentQuests: Quest[] = [];
  const newlyCompletedScenarioKeys: string[] = [];
  const newlyResolvedCooldownTitles: string[] = [];
  const completedScenarioTitles: string[] = [];
  let completedHeroRecruitStage: 1 | 2 | 3 | null = null;
  const rawBossRaids: {
    enemyTitle: string;
    reason: 'ignored' | 'failed';
    damage: number;
    consecutiveDays: number;
    multiplier: number;
  }[] = [];
  const bossApproachingEvents: NonNullable<DayReport['bossApproachingEvents']> = [];
  let finalBossDefeated = false;
  let defeatedFinalBossTitle: string | null = null;

  let grossGoldEarned = 0;
  let rawContractPenaltyGold = 0;
  const newlyCoveredInnPartyIds = new Set<string>();
  let totalProsperityGain = 0;
  let totalMaterialsEarned = 0;
  let smithySalvageMaterials = 0;
  let injuredCount = 0;
  const developmentDeltas: TownDevelopment = {
    fire: 0,
    water: 0,
    wind: 0,
    earth: 0,
  };
  let totalReputationDelta = 0;
  let totalThreatDelta = 0;
  let troubleResolvedCount = 0;
  let dispatchedOrOngoingCount = 0;
  let readyBeforeCount = 0;

  const reputationNotes: string[] = [];
  const threatNotes: string[] = [];
  const facilitySummaryLines: string[] = [];

  const recordMissionDevelopment = (quests: Quest[], prosperityEarned: number) => {
    const gain = Math.max(0, prosperityEarned);
    if (gain === 0 || quests.length === 0) return;
    const baseTotal = quests.reduce((s, q) => s + Math.max(1, q.rewardProsperity), 0);
    let distributed = 0;
    quests.forEach((q, idx) => {
      const sector = QUEST_CATEGORY_META[q.category].sector;
      const meta = DEVELOPMENT_SECTOR_META[sector];
      const portion =
        idx === quests.length - 1
          ? gain - distributed
          : Math.round((gain * Math.max(1, q.rewardProsperity)) / baseTotal);
      const safePortion = Math.max(0, portion);
      const targetSectors =
        QUEST_CATEGORY_DEVELOPMENT_SECTORS[q.category] ?? [sector];
      const perSector = Math.floor(safePortion / targetSectors.length);
      const remainder = safePortion % targetSectors.length;
      targetSectors.forEach((targetSector, targetIdx) => {
        developmentDeltas[targetSector] +=
          perSector + (targetIdx < remainder ? 1 : 0);
      });
      distributed += safePortion;

      const rippleAmount = 2 + q.difficulty;
      developmentDeltas[meta.rippleBoostSector] += rippleAmount;
      developmentDeltas[meta.rippleStrainSector] -= rippleAmount;
    });
  };

  const applyMissionFactionResult = (
    quests: Quest[],
    outcome: DispatchOutcome
  ) => {
    for (const q of quests) {
      if (q.isFactionCrisis) continue;
      const fId = getQuestFaction(q);
      const rivalId = FACTION_META[fId].rivalId;
      const [otherA, otherB] = getOtherFactionIds(fId);
      if (outcome === 'great_success') {
        addFactionDelta(fId, 5);
        addFactionDelta(rivalId, -5);
        addFactionDelta(otherA, -1);
        addFactionDelta(otherB, -1);
      } else if (outcome === 'success') {
        addFactionDelta(fId, 3);
        addFactionDelta(rivalId, -4);
        addFactionDelta(otherA, -1);
        addFactionDelta(otherB, -1);
      } else {
        addFactionDelta(fId, -4);
      }
    }
  };

  const handleResolutionOutcomeTracking = (
    quests: Quest[],
    outcome: DispatchOutcome
  ) => {
    if (outcome === 'great_success' || outcome === 'success') {
      troubleResolvedCount += quests.filter((q) => q.isTrouble).length;
      for (const q of quests) {
        if (q.isFactionCrisis) {
          const crisisNpcId = q.dominanceNpcId;
          if (crisisNpcId) {
            const trustDeltas = getDominanceFactionTrustDeltas(crisisNpcId);
            addFactionDelta(trustDeltas.rivalFactionId, trustDeltas.rivalDelta);
            addFactionDelta(
              trustDeltas.dominantFactionId,
              trustDeltas.dominantDelta
            );
            const npcIdx = npcActors.findIndex((n) => n.id === crisisNpcId);
            if (npcIdx >= 0) {
              const prevNpc = npcActors[npcIdx];
              npcActors[npcIdx] = {
                ...prevNpc,
                threatLevel: Math.max(0, prevNpc.threatLevel - 1),
                gauge: 0,
                lastActionCard: null,
                weakenedThisWeek: false,
              };
            }
            if (nextFactionDominance.activeNpcId === crisisNpcId) {
              nextFactionDominance.activeNpcId = null;
              nextFactionDominance.startedWeek = null;
              nextFactionDominance.pendingCheck = false;
            }
            dominanceEvents.push({
              npcId: crisisNpcId,
              npcName: getCrisisDominantName(crisisNpcId),
              kind: 'resolved',
              title: '専横の解消',
              summary: `対勢力依頼の達成により${getCrisisDominantName(crisisNpcId)}の専横が解除された。脅威Lvが1下がり、メインストーリーが再開する。`,
            });
          }
          completedScenarioTitles.push(q.title);
          continue;
        }
        if (q.heroRecruitStage) {
          completedHeroRecruitStage = Math.max(
            completedHeroRecruitStage ?? 0,
            q.heroRecruitStage
          ) as 1 | 2 | 3;
          completedScenarioTitles.push(q.title);
          continue;
        }
        if (!q.isScenario && !newlyResolvedCooldownTitles.includes(q.title)) {
          newlyResolvedCooldownTitles.push(q.title);
        }
        if (q.isScenario && q.scenarioKey) {
          if (!newlyCompletedScenarioKeys.includes(q.scenarioKey)) {
            newlyCompletedScenarioKeys.push(q.scenarioKey);
            completedScenarioTitles.push(q.title);
          }
          if (
            q.isFinalBoss &&
            !q.isFactionCrisis &&
            (q.scenarioKey === MAIN_FINAL_BOSS_KEY || isMainScenarioKey(q.scenarioKey))
          ) {
            finalBossDefeated = true;
            defeatedFinalBossTitle = q.title;
          }
        }
      }
    } else {
      for (const q of quests) {
        if (q.isPersistent || q.isTrouble) {
          const nextAge = (q.boardDaysStayed ?? 1) + 1;
          const nextTroubleVal = q.isTrouble
            ? getTroubleValues(q.difficulty, currentTownLevel).troubleThreatValue
            : q.troubleThreatValue;
          returnedPersistentQuests.push({
            ...q,
            isPersistent: true,
            boardDaysStayed: nextAge,
            troubleThreatValue: nextTroubleVal,
          });
        }
        if (q.isBoss) {
          const raidMeta = getBossRaidDamageForQuest(q, true);
          rawBossRaids.push({
            enemyTitle: q.title,
            reason: 'failed',
            damage: raidMeta.damage,
            consecutiveDays: raidMeta.raidDays,
            multiplier: raidMeta.multiplier,
          });
        }
      }
    }
  };

  for (const party of workingParties) {
    // 1. Injured party rests and recovers fatigue
    if (party.condition === 'injured') {
      injuredCount += 1;
      const healStep = (facilities.infirmary ?? 0) >= 3 ? 2 : 1;
      const nextDays = Math.max(0, party.recoveryDays - healStep);
      party.recoveryDays = nextDays;
      party.condition = nextDays === 0 ? 'ready' : 'injured';
      party.fatigue = Math.max(
        0,
        (party.fatigue ?? 0) - (25 + (facilities.infirmary ?? 0) * 10)
      );
      party.morale = Math.min(100, (party.morale ?? 65) + 8);
      continue;
    }

    // 2. Party already out on a multi-day mission advances by 1 day
    if (party.condition === 'on_mission' && party.activeMission) {
      dispatchedOrOngoingCount += 1;
      const mission = party.activeMission;
      const remainingAfterToday = mission.daysRemaining - 1;

      if (remainingAfterToday > 0) {
        party.activeMission = {
          ...mission,
          daysRemaining: remainingAfterToday,
        };
        const leadQuest = mission.quests[0];
        ongoingMissions.push({
          partyId: party.id,
          partyName: party.name,
          partyElement: party.element,
          quests: mission.quests,
          daysRemaining: remainingAfterToday,
          totalDays: mission.totalDays,
          detailLine: leadQuest
            ? `【${leadQuest.title}】${pickRandomLine(leadQuest.ongoingLogs)}`
            : '遠征先での行程を引き続き進めています。',
        });
        continue;
      }

      const resolved = finishMissionForParty(party, mission, {
        facilities,
        factions: workingFactions,
        canUseSanctuaryWard: isSanctuaryWardReady(),
        onConsumeSanctuaryWard: consumeSanctuaryWard,
      });
      grossGoldEarned += resolved.resolution.goldEarned;
      rawContractPenaltyGold += resolved.guildPenaltyGold;
      if (resolved.earnedInnCover) newlyCoveredInnPartyIds.add(party.id);
      totalProsperityGain += Math.max(0, resolved.resolution.prosperityEarned);
      totalMaterialsEarned += resolved.resolution.materialsEarned ?? 0;
      smithySalvageMaterials += resolved.salvageMaterials;
      recordMissionDevelopment(mission.quests, resolved.resolution.prosperityEarned);
      totalReputationDelta += resolved.resolution.reputationDelta;
      totalThreatDelta += resolved.resolution.threatDelta;
      applyMissionFactionResult(mission.quests, resolved.resolution.outcome);
      handleResolutionOutcomeTracking(mission.quests, resolved.resolution.outcome);
      if (resolved.wipedOut) {
        lostPartyIds.add(party.id);
      } else {
        applyPursePayout(party, resolved.resolution.goldEarned);
      }
      party.activeMission = null;
      resolutions.push(resolved.resolution);
      continue;
    }

    // 3. Ready party at the start of the day
    readyBeforeCount += 1;
    if (isExecutingBossAssault) {
      dispatchedOrOngoingCount += 1;
      continue;
    }

    const assignedQuests = partyAssignments[party.id] ?? [];

    if (assignedQuests.length === 0) {
      const assignedSurveyId = surveyAssignments[party.id];
      const regionIdx = assignedSurveyId
        ? workingSurveyRegions.findIndex((r) => r.id === assignedSurveyId)
        : -1;
      if (assignedSurveyId && regionIdx >= 0) {
        dispatchedOrOngoingCount += 1;
        const surveyResult = resolveSurveyForParty(
          party,
          workingSurveyRegions[regionIdx],
          day,
          facilities,
          workingFactions
        );
        workingSurveyRegions[regionIdx] = surveyResult.nextRegion;
        totalMaterialsEarned += surveyResult.resolution.materialsEarned;
        grossGoldEarned += surveyResult.resolution.goldEarned;
        addFactionDelta('explorers', 2);
        addFactionDelta('sanctuary', -1);
        surveyResolutions.push(surveyResult.resolution);
        continue;
      }

      // Constructive rest & guild training (inn fee charged; shortfall becomes debt)
      const innFee = getInnFeeForParty(
        party,
        facilities,
        npcActors,
        dominanceInnFeeMultBonus
      );
      if (party.innCoveredThisWeek) {
        innFeeEvents.push({
          partyId: party.id,
          partyName: party.name,
          fee: innFee,
          paid: 0,
          debtAdded: 0,
          coveredByCard: true,
        });
        party.innCoveredThisWeek = false;
      } else {
        const purseBefore = Math.max(0, party.purseGold ?? 0);
        const paid = Math.min(purseBefore, innFee);
        const debtAdded = Math.max(0, innFee - paid);
        party.purseGold = purseBefore - paid;
        if (debtAdded > 0) {
          const wasDebtFree = (party.debt ?? 0) === 0;
          party.debt = (party.debt ?? 0) + debtAdded;
          if (wasDebtFree) {
            party.debtGraceWeeks = 1;
            justEnteredDebtIds.add(party.id);
          }
        }
        innFeeEvents.push({
          partyId: party.id,
          partyName: party.name,
          fee: innFee,
          paid,
          debtAdded,
          coveredByCard: false,
        });
      }

      const fatigueBefore = party.fatigue ?? 0;
      const fatigueRecovery = getIdleFatigueRecovery(facilities);
      const fatigueAfter = Math.max(0, fatigueBefore - fatigueRecovery);
      party.fatigue = fatigueAfter;

      const moraleBefore = party.morale ?? 65;
      const moraleGain = 10 + (facilities.infirmary ?? 0) * 4;
      const moraleAfter =
        moraleBefore < 75
          ? Math.min(80, moraleBefore + moraleGain)
          : Math.min(100, moraleBefore + 2);
      party.morale = moraleAfter;

      const rawIdleBond = 1 + Math.ceil((facilities.training ?? 0) * 0.8);
      const bondRes = applyDiminishingBondGain(party.bondLevel ?? 15, rawIdleBond);
      party.bondLevel = bondRes.nextBond;
      const bondGain = bondRes.gained;

      const trainingLevel = facilities.training ?? 0;
      const trainingExpGained =
        trainingLevel >= 3
          ? 26
          : trainingLevel === 2
            ? 16
            : trainingLevel === 1
              ? 8
              : 4;
      const lvBefore = party.level;
      const maxLv = getMaxLevelForParty(Boolean(party.isHeroParty));
      if (party.level < maxLv) {
        party.exp += trainingExpGained;
        while (party.exp >= party.nextExp && party.level < maxLv) {
          party.exp -= party.nextExp;
          party.level += 1;
          party.nextExp = getExpForNextLevel(
            party.level,
            Boolean(party.isHeroParty)
          );
          party.requiredReputation = Math.max(
            party.requiredReputation,
            getRequiredReputationForLevel(party.level)
          );
        }
        if (party.level >= maxLv) {
          party.exp = party.nextExp;
        }
      }

      idleUpdates.push({
        partyId: party.id,
        partyName: party.name,
        fatigueBefore,
        fatigueAfter,
        moraleBefore,
        moraleAfter,
        bondGain,
        trainingExpGained,
        leveledUp: party.level > lvBefore,
        partyLevelAfter: party.level,
      });
      continue;
    }

    dispatchedOrOngoingCount += 1;
    const siegeQuest = assignedQuests.find((q) => isSiegeQuest(q));
    if (siegeQuest) {
      const others = assignedQuests.filter((q) => q.id !== siegeQuest.id);
      for (const other of others) {
        returnedPersistentQuests.push(other);
      }
      const siegeEval = evaluateSiegeWeek(party, siegeQuest, {
        factions: workingFactions,
        facilities,
      });
      const siegeSector = QUEST_CATEGORY_META[siegeQuest.category].sector;
      const siegeThreatBand: 4 | 5 = siegeQuest.difficulty >= 5 ? 5 : 4;

      if (siegeEval.willComplete) {
        const completedQuest: Quest = {
          ...siegeQuest,
          isSiege: true,
          siegeProgress: 100,
          siegeWeeksElapsed: siegeEval.weeksElapsedAfter,
          siegeDeadlineWeeks: siegeEval.deadlineWeeks,
        };
        const completionAssessment = evaluateSynthesizedQuests(
          [completedQuest],
          party,
          { factions: workingFactions, facilities }
        );
        const missionData = {
          quests: [completedQuest],
          totalDays: 1,
          daysRemaining: 1,
          combinedDifficulty: completedQuest.difficulty,
          matchedElementsCount: completionAssessment.matchedElementsCount,
          successRate: siegeEval.combatRatio,
          wipeoutRiskPercent: 0,
          totalGold: completionAssessment.totalGold,
          totalProsperity: completionAssessment.totalProsperity,
          estimatedExp: completionAssessment.estimatedExp,
        };
        const forcedOutcome =
          siegeEval.weeksElapsedAfter === 1 ? 'great_success' : 'success';
        const resolved = finishMissionForParty(
          party,
          missionData,
          {
            facilities,
            factions: workingFactions,
            canUseSanctuaryWard: isSanctuaryWardReady(),
            onConsumeSanctuaryWard: consumeSanctuaryWard,
          },
          forcedOutcome
        );
        resolved.resolution.isSiege = true;
        resolved.resolution.siegeProgressBefore = siegeEval.progressBefore;
        resolved.resolution.siegeProgressAfter = 100;
        resolved.resolution.siegeWeeksSpent = siegeEval.weeksElapsedAfter;
        grossGoldEarned += resolved.resolution.goldEarned;
        rawContractPenaltyGold += resolved.guildPenaltyGold;
        if (resolved.earnedInnCover) newlyCoveredInnPartyIds.add(party.id);
        totalProsperityGain += Math.max(0, resolved.resolution.prosperityEarned);
        totalMaterialsEarned += resolved.resolution.materialsEarned ?? 0;
        smithySalvageMaterials += resolved.salvageMaterials;
        recordMissionDevelopment(
          [completedQuest],
          resolved.resolution.prosperityEarned
        );
        totalReputationDelta += resolved.resolution.reputationDelta;
        totalThreatDelta += resolved.resolution.threatDelta;
        applyMissionFactionResult([completedQuest], resolved.resolution.outcome);
        handleResolutionOutcomeTracking(
          [completedQuest],
          resolved.resolution.outcome
        );
        applyPursePayout(party, resolved.resolution.goldEarned);
        resolutions.push(resolved.resolution);
        siegeUpdates.push({
          questId: siegeQuest.id,
          questTitle: siegeQuest.title,
          difficulty: siegeQuest.difficulty,
          partyId: party.id,
          partyName: party.name,
          progressBefore: siegeEval.progressBefore,
          progressGain: siegeEval.progressGain,
          progressAfter: 100,
          weeksElapsedAfter: siegeEval.weeksElapsedAfter,
          deadlineWeeks: siegeEval.deadlineWeeks,
          combatRatio: siegeEval.combatRatio,
          counterFatigue: 0,
          fatigueAfter: party.fatigue,
          retreatForced: false,
          injuryDaysInflicted: 0,
          wipedOut: false,
          deadlineFailed: false,
          questRemoved: true,
          threatDelta: resolved.resolution.threatDelta,
          reputationDelta: resolved.resolution.reputationDelta,
          detailLines: [
            `【攻略完了】「${siegeQuest.title}」を${siegeEval.weeksElapsedAfter}週で攻略（累計100%）。`,
          ],
        });
        continue;
      }

      let questRemoved = false;
      let deadlineFailed = false;
      let wipedOut = false;
      let retreatForced = false;
      let injuryDaysInflicted = 0;
      let siegeRepDelta = 0;
      let siegeThreatDelta = siegeEval.weeklyThreat;
      let developmentLoss:
        | { sector: DevelopmentSector; amount: number }
        | undefined;
      const detailLines: string[] = [];
      const fatigueBefore = party.fatigue ?? 0;

      if (siegeEval.willWipeout) {
        wipedOut = true;
        questRemoved = true;
        siegeRepDelta = -14;
        siegeThreatDelta += SIEGE_FAIL_THREAT_ADD[siegeThreatBand];
        const loss = SIEGE_FAIL_DEVELOPMENT_LOSS[siegeThreatBand];
        developmentDeltas[siegeSector] -= loss;
        developmentLoss = { sector: siegeSector, amount: loss };
        lostPartyIds.add(party.id);
        party.fatigue = Math.min(100, fatigueBefore + siegeEval.counterFatigue);
        if (!newlyResolvedCooldownTitles.includes(siegeQuest.title)) {
          newlyResolvedCooldownTitles.push(siegeQuest.title);
        }
        detailLines.push(
          `【攻略全滅】「${siegeQuest.title}」の攻略に失敗し「${party.name}」が失われた。`,
          `評判 -14 ／ 脅威 +${SIEGE_FAIL_THREAT_ADD[siegeThreatBand]}% ／ 発展 -${loss}`
        );
      } else {
        party.fatigue = Math.min(100, fatigueBefore + siegeEval.counterFatigue);
        detailLines.push(
          `【攻略反撃】「${siegeQuest.title}」進捗 ${siegeEval.progressBefore}% → ${siegeEval.progressAfter}%（+${siegeEval.progressGain}%）。反撃疲労 +${siegeEval.counterFatigue}%（疲労 ${party.fatigue}%）`
        );
        if (siegeEval.willDeadlineFail) {
          deadlineFailed = true;
          questRemoved = true;
          siegeRepDelta = -SIEGE_FAIL_REP_PENALTY[siegeThreatBand];
          siegeThreatDelta += SIEGE_FAIL_THREAT_ADD[siegeThreatBand];
          const loss = SIEGE_FAIL_DEVELOPMENT_LOSS[siegeThreatBand];
          developmentDeltas[siegeSector] -= loss;
          developmentLoss = { sector: siegeSector, amount: loss };
          if (!newlyResolvedCooldownTitles.includes(siegeQuest.title)) {
            newlyResolvedCooldownTitles.push(siegeQuest.title);
          }
          detailLines.push(
            `【攻略期限切れ】「${siegeQuest.title}」は期限切れで失敗。評判 ${siegeRepDelta} ／ 脅威 +${SIEGE_FAIL_THREAT_ADD[siegeThreatBand]}% ／ 発展 -${loss}`
          );
        }
        if (siegeEval.willRetreat) {
          retreatForced = true;
          injuryDaysInflicted = siegeEval.injuryWeeksOnRetreat;
          party.condition = 'injured';
          party.recoveryDays = injuryDaysInflicted;
          party.fatigue = 100;
          party.morale = Math.max(0, (party.morale ?? 65) - 6);
          party.satisfaction = Math.max(
            0,
            (party.satisfaction ?? INITIAL_PARTY_SATISFACTION) - 4
          );
          detailLines.push(
            `【攻略撤退】「${party.name}」は疲労限界で強制撤退し、療養${injuryDaysInflicted}週（士気-6／満足度-4）。`
          );
        }
        if (!questRemoved) {
          returnedPersistentQuests.push({
            ...siegeQuest,
            isSiege: true,
            siegeProgress: siegeEval.progressAfter,
            siegeWeeksElapsed: siegeEval.weeksElapsedAfter,
            siegeDeadlineWeeks: siegeEval.deadlineWeeks,
          });
        }
      }

      if (siegeRepDelta !== 0) {
        totalReputationDelta += siegeRepDelta;
        reputationNotes.push(`攻略「${siegeQuest.title}」失敗 ${siegeRepDelta}`);
      }
      totalThreatDelta += siegeThreatDelta;
      threatNotes.push(
        `攻略「${siegeQuest.title}」${wipedOut ? '全滅' : deadlineFailed ? '期限切れ' : '反撃'} +${siegeThreatDelta}%`
      );
      siegeUpdates.push({
        questId: siegeQuest.id,
        questTitle: siegeQuest.title,
        difficulty: siegeQuest.difficulty,
        partyId: party.id,
        partyName: party.name,
        progressBefore: siegeEval.progressBefore,
        progressGain: siegeEval.progressGain,
        progressAfter: siegeEval.progressAfter,
        weeksElapsedAfter: siegeEval.weeksElapsedAfter,
        deadlineWeeks: siegeEval.deadlineWeeks,
        combatRatio: siegeEval.combatRatio,
        counterFatigue: siegeEval.counterFatigue,
        fatigueAfter: party.fatigue,
        retreatForced,
        injuryDaysInflicted,
        wipedOut,
        deadlineFailed,
        questRemoved,
        threatDelta: siegeThreatDelta,
        reputationDelta: siegeRepDelta,
        developmentLoss,
        detailLines,
      });
      continue;
    }
    applyUnderTierStreak(party, assignedQuests);
    const assessment = evaluateSynthesizedQuests(assignedQuests, party, {
      factions: workingFactions,
      facilities,
    });
    const missionData = {
      quests: assignedQuests,
      totalDays: assessment.totalDays,
      daysRemaining: assessment.totalDays,
      combinedDifficulty: assessment.combinedDifficulty,
      matchedElementsCount: assessment.matchedElementsCount,
      successRate: assessment.successRate,
      wipeoutRiskPercent: assessment.wipeoutRiskPercent,
      totalGold: assessment.totalGold,
      totalProsperity: assessment.totalProsperity,
      estimatedExp: assessment.estimatedExp,
    };

    if (assessment.totalDays > 1) {
      const remainingAfterToday = assessment.totalDays - 1;
      party.condition = 'on_mission';
      party.activeMission = {
        ...missionData,
        daysRemaining: remainingAfterToday,
      };
      const leadQuest = assignedQuests[0];
      ongoingMissions.push({
        partyId: party.id,
        partyName: party.name,
        partyElement: party.element,
        quests: assignedQuests,
        daysRemaining: remainingAfterToday,
        totalDays: assessment.totalDays,
        detailLine: leadQuest
          ? `【${leadQuest.title}】${pickRandomLine(leadQuest.ongoingLogs)}`
          : '現地へ向けて出立し、長期任務を開始しました。',
      });
    } else {
      const resolved = finishMissionForParty(party, missionData, {
        facilities,
        factions: workingFactions,
        canUseSanctuaryWard: isSanctuaryWardReady(),
        onConsumeSanctuaryWard: consumeSanctuaryWard,
      });
      grossGoldEarned += resolved.resolution.goldEarned;
      rawContractPenaltyGold += resolved.guildPenaltyGold;
      if (resolved.earnedInnCover) newlyCoveredInnPartyIds.add(party.id);
      totalProsperityGain += Math.max(0, resolved.resolution.prosperityEarned);
      totalMaterialsEarned += resolved.resolution.materialsEarned ?? 0;
      smithySalvageMaterials += resolved.salvageMaterials;
      recordMissionDevelopment(assignedQuests, resolved.resolution.prosperityEarned);
      totalReputationDelta += resolved.resolution.reputationDelta;
      totalThreatDelta += resolved.resolution.threatDelta;
      applyMissionFactionResult(assignedQuests, resolved.resolution.outcome);
      handleResolutionOutcomeTracking(assignedQuests, resolved.resolution.outcome);
      if (resolved.wipedOut) {
        lostPartyIds.add(party.id);
      } else {
        applyPursePayout(party, resolved.resolution.goldEarned);
      }
      resolutions.push(resolved.resolution);
    }
  }

  // 4. Separate Main Scenario / All-Party 1-Day Boss Assault Resolution
  let nextScenarioQuest: Quest | null = null;
  if (isExecutingBossAssault && activeScenarioQuest) {
    const bossParties = workingParties.filter((p) => startReadyPartyIds.has(p.id));
    const bossEval = evaluateBossAssault(
      bossParties,
      activeScenarioQuest,
      currentTownLevel,
      {
        facilities,
        factions: workingFactions,
        surveyRegions: workingSurveyRegions,
        npcActors,
      }
    );
    const roll = Math.random() * 100;
    let outcome: DispatchOutcome;
    if (roll <= bossEval.successRate) {
      outcome = roll <= bossEval.successRate * 0.3 ? 'great_success' : 'success';
    } else {
      const failFrac = (100 - bossEval.successRate) / 100;
      const condWipeProb =
        failFrac > 0 && bossEval.wipeoutRiskPercent > 0
          ? Math.min(0.45, bossEval.wipeoutRiskPercent / 100 / failFrac)
          : 0;
      outcome = Math.random() < condWipeProb ? 'wiped_out' : 'failure';
    }

    let goldEarned = 0;
    let prosperityEarned = 0;
    let materialsEarned = 0;
    let repDelta = 0;
    let threatDelta = 0;
    const participantRows: BossAssaultParticipant[] = [];
    const detailLines: string[] = [];
    const perPartyBaseExp = Math.round(
      bossEval.estimatedTotalExp / Math.max(1, bossParties.length)
    );

    if (outcome === 'great_success' || outcome === 'success') {
      const mult = outcome === 'great_success' ? 1.25 : 1.0;
      goldEarned = Math.round(activeScenarioQuest.rewardGold * mult);
      prosperityEarned = Math.round(activeScenarioQuest.rewardProsperity * mult);
      materialsEarned =
        (activeScenarioQuest.isFinalBoss ? 12 : 6) +
        (outcome === 'great_success' ? 3 : 0);
      repDelta =
        (activeScenarioQuest.isFinalBoss ? 10 : 6) +
        (outcome === 'great_success' ? 2 : 0);
      threatDelta = -(activeScenarioQuest.isFinalBoss ? 25 : 15);

      grossGoldEarned += goldEarned;
      totalProsperityGain += prosperityEarned;
      totalMaterialsEarned += materialsEarned;
      recordMissionDevelopment([activeScenarioQuest], prosperityEarned);
      totalReputationDelta += repDelta;
      totalThreatDelta += threatDelta;
      addFactionDelta('lords', 5);
      addFactionDelta('explorers', 4);
      reputationNotes.push(`ボス討伐成功 +${repDelta}`);
      threatNotes.push(`ボス撃破 ${threatDelta}%`);
      handleResolutionOutcomeTracking([activeScenarioQuest], outcome);

      for (const party of bossParties) {
        const levelBefore = party.level;
        const maxLv = getMaxLevelForParty(Boolean(party.isHeroParty));
        const expEarned = Math.round(
          perPartyBaseExp *
            getGrowthMultiplierForMembers(party.memberCount) *
            mult
        );
        party.exp += expEarned;
        party.completedQuests += 1;
        party.fatigue = Math.min(
          100,
          (party.fatigue ?? 0) +
          Math.round(28 * getTavernFatigueMultiplier(facilities, workingFactions))
        );
        party.morale = Math.min(100, (party.morale ?? 65) + 12);
        party.bondLevel = applyDiminishingBondGain(
          party.bondLevel ?? 15,
          3
        ).nextBond;
        party.satisfaction = Math.min(
          100,
          (party.satisfaction ?? INITIAL_PARTY_SATISFACTION) + 12
        );
        while (party.exp >= party.nextExp && party.level < maxLv) {
          party.exp -= party.nextExp;
          party.level += 1;
          party.nextExp = getExpForNextLevel(
            party.level,
            Boolean(party.isHeroParty)
          );
          party.requiredReputation = Math.max(
            party.requiredReputation,
            getRequiredReputationForLevel(party.level)
          );
        }
        if (party.level >= maxLv) {
          party.exp = party.nextExp;
        }
        participantRows.push({
          partyId: party.id,
          partyName: party.name,
          partyElement: party.element,
          levelBefore,
          levelAfter: party.level,
          leveledUp: party.level > levelBefore,
          expEarned,
          injuryDaysInflicted: 0,
          wipedOut: false,
          matchedElement: party.element === activeScenarioQuest.weakness,
        });
      }
      detailLines.push(
        `【総力決戦・${outcome === 'great_success' ? '大勝利' : '討伐成功'}】${pickRandomLine(activeScenarioQuest.successLogs)}`
      );
      nextScenarioQuest = null;
    } else {
      repDelta = -(activeScenarioQuest.isFinalBoss ? 6 : 4);
      totalReputationDelta += repDelta;
      reputationNotes.push(`ボス討伐失敗 ${repDelta}`);

      const lvGap = Math.max(0, bossEval.targetLevel - bossEval.effectivePowerLevel);
      const injuryDays = lvGap >= 2 ? 2 : 1;
      let wipedPartyId: string | null = null;
      if (outcome === 'wiped_out' && bossParties.length > 0) {
        const weakestFirst = [...bossParties].sort(
          (a, b) =>
            Number(Boolean(a.isHeroParty)) - Number(Boolean(b.isHeroParty)) ||
            a.level - b.level
        );
        if (isSanctuaryWardReady()) {
          consumeSanctuaryWard(
            `【聖堂の加護】総力戦で「${weakestFirst[0].name}」の全滅を回避し、重傷生還に留めた。`
          );
          detailLines.push(
            `【聖堂の加護】聖堂魔術院の守護により「${weakestFirst[0].name}」は全滅を免れ、生還しました！`
          );
        } else {
          wipedPartyId = weakestFirst[0].id;
          lostPartyIds.add(wipedPartyId);
        }
      }

      for (const party of bossParties) {
        const levelBefore = party.level;
        const maxLv = getMaxLevelForParty(Boolean(party.isHeroParty));
        const isWiped = party.id === wipedPartyId;
        if (isWiped) {
          participantRows.push({
            partyId: party.id,
            partyName: party.name,
            partyElement: party.element,
            levelBefore,
            levelAfter: party.level,
            leveledUp: false,
            expEarned: 0,
            injuryDaysInflicted: 0,
            wipedOut: true,
            matchedElement: party.element === activeScenarioQuest.weakness,
          });
          continue;
        }
        const expEarned = Math.round(
          perPartyBaseExp *
            getGrowthMultiplierForMembers(party.memberCount) *
            0.25
        );
        party.exp += expEarned;
        party.fatigue = Math.min(
          100,
          (party.fatigue ?? 0) +
          Math.round(26 * getTavernFatigueMultiplier(facilities, workingFactions))
        );
        party.morale = Math.max(0, (party.morale ?? 65) - 10);
        party.bondLevel = applyDiminishingBondGain(
          party.bondLevel ?? 15,
          1
        ).nextBond;
        party.satisfaction = Math.max(
          0,
          (party.satisfaction ?? INITIAL_PARTY_SATISFACTION) - 4
        );
        while (party.exp >= party.nextExp && party.level < maxLv) {
          party.exp -= party.nextExp;
          party.level += 1;
          party.nextExp = getExpForNextLevel(
            party.level,
            Boolean(party.isHeroParty)
          );
          party.requiredReputation = Math.max(
            party.requiredReputation,
            getRequiredReputationForLevel(party.level)
          );
        }
        if (party.level >= maxLv) {
          party.exp = party.nextExp;
        }
        party.condition = 'injured';
        party.recoveryDays = injuryDays;
        participantRows.push({
          partyId: party.id,
          partyName: party.name,
          partyElement: party.element,
          levelBefore,
          levelAfter: party.level,
          leveledUp: party.level > levelBefore,
          expEarned,
          injuryDaysInflicted: injuryDays,
          wipedOut: false,
          matchedElement: party.element === activeScenarioQuest.weakness,
        });
      }

      const raidMeta = getBossRaidDamageForQuest(activeScenarioQuest, true);
      rawBossRaids.push({
        enemyTitle: activeScenarioQuest.title,
        reason: 'failed',
        damage: raidMeta.damage,
        consecutiveDays: raidMeta.raidDays,
        multiplier: raidMeta.multiplier,
      });
      nextScenarioQuest = {
        ...activeScenarioQuest,
        isPersistent: true,
        boardDaysStayed: (activeScenarioQuest.boardDaysStayed ?? 1) + 1,
      };
      detailLines.push(
        `【総力決戦・敗退】${pickRandomLine(activeScenarioQuest.failureLogs)}`
      );
    }

    bossAssaultReport = {
      quest: activeScenarioQuest,
      outcome,
      successRateUsed: bossEval.successRate,
      wipeoutRiskPercent: bossEval.wipeoutRiskPercent,
      readyCount: bossEval.readyCount,
      expectedFullCount: bossEval.expectedFullCount,
      goldEarned,
      prosperityEarned,
      materialsEarned,
      reputationDelta: repDelta,
      threatDelta,
      participants: participantRows,
      sanctuaryWardSaved: bossAssaultOutcomeSaved(sanctuaryWardNotes),
      detailLines,
    };
  } else if (activeScenarioQuest?.isBoss) {
    const raidMeta = getBossRaidDamageForQuest(activeScenarioQuest, false);
    if (raidMeta.isApproaching) {
      bossApproachingEvents.push({
        enemyTitle: activeScenarioQuest.title,
        threatAdded: raidMeta.threatAdded,
        repPenalty: raidMeta.repPenalty,
        raidDamageTomorrow: raidMeta.tomorrowDamage,
      });
    } else {
      rawBossRaids.push({
        enemyTitle: activeScenarioQuest.title,
        reason: 'ignored',
        damage: raidMeta.damage,
        consecutiveDays: raidMeta.raidDays,
        multiplier: raidMeta.multiplier,
      });
    }
    totalThreatDelta += raidMeta.threatAdded;
    totalReputationDelta -= raidMeta.repPenalty;
    threatNotes.push(
      raidMeta.isApproaching
        ? `${activeScenarioQuest.title}接近警告 +${raidMeta.threatAdded}%`
        : `${activeScenarioQuest.title}の放置${raidMeta.raidDays >= 2 ? `(${raidMeta.raidDays}週目)` : ''} +${raidMeta.threatAdded}%`
    );
    reputationNotes.push(
      raidMeta.isApproaching
        ? `${activeScenarioQuest.title}接近 -${raidMeta.repPenalty}`
        : `${activeScenarioQuest.title}放置 -${raidMeta.repPenalty}`
    );
    nextScenarioQuest = {
      ...activeScenarioQuest,
      isPersistent: true,
      boardDaysStayed: (activeScenarioQuest.boardDaysStayed ?? 1) + 1,
    };
  }

  // Active boss quests, unified trouble quests & patron quests carried over / escalated
  let updatedCarriedDeskQuests: Quest[] = [];
  const escalatedQuests: NonNullable<DayReport['escalatedQuests']> = [];
  let expiredRecurringCount = 0;
  let troubleIgnoredCount = 0;

  for (const q of deskQuests) {
    if (isSiegeQuest(q)) {
      const progressBefore = Math.max(
        0,
        Math.min(100, Math.round(q.siegeProgress ?? 0))
      );
      const elapsedBefore = Math.max(0, Math.floor(q.siegeWeeksElapsed ?? 0));
      const deadlineWeeks =
        q.siegeDeadlineWeeks ?? getSiegeDeadlineWeeks(q.difficulty);
      const elapsedAfter = elapsedBefore + 1;
      const progressAfter = Math.max(
        0,
        progressBefore - SIEGE_IDLE_PROGRESS_LOSS
      );
      const threatBand: 4 | 5 = q.difficulty >= 5 ? 5 : 4;
      const sector = QUEST_CATEGORY_META[q.category].sector;
      let threatDelta =
        SIEGE_WEEKLY_THREAT_BY_DIFFICULTY[threatBand] + SIEGE_IDLE_THREAT;
      let reputationDelta = 0;
      let developmentLoss:
        | { sector: DevelopmentSector; amount: number }
        | undefined;
      let questRemoved = false;
      let deadlineFailed = false;
      const detailLines: string[] = [
        `【攻略放置】「${q.title}」は未派遣。進捗 ${progressBefore}% → ${progressAfter}%（-${Math.min(progressBefore, SIEGE_IDLE_PROGRESS_LOSS)}%）`,
      ];

      if (elapsedAfter >= deadlineWeeks) {
        deadlineFailed = true;
        questRemoved = true;
        reputationDelta = -SIEGE_FAIL_REP_PENALTY[threatBand];
        threatDelta += SIEGE_FAIL_THREAT_ADD[threatBand];
        const loss = SIEGE_FAIL_DEVELOPMENT_LOSS[threatBand];
        developmentDeltas[sector] -= loss;
        developmentLoss = { sector, amount: loss };
        totalReputationDelta += reputationDelta;
        reputationNotes.push(`攻略「${q.title}」期限切れ ${reputationDelta}`);
        if (!newlyResolvedCooldownTitles.includes(q.title)) {
          newlyResolvedCooldownTitles.push(q.title);
        }
        detailLines.push(
          `【攻略期限切れ】「${q.title}」は未攻略のまま期限切れ。評判 ${reputationDelta} ／ 脅威 +${SIEGE_FAIL_THREAT_ADD[threatBand]}% ／ 発展 -${loss}`
        );
      } else {
        updatedCarriedDeskQuests.push({
          ...q,
          isSiege: true,
          siegeProgress: progressAfter,
          siegeWeeksElapsed: elapsedAfter,
          siegeDeadlineWeeks: deadlineWeeks,
        });
      }

      totalThreatDelta += threatDelta;
      threatNotes.push(
        `攻略「${q.title}」放置${deadlineFailed ? '・期限切れ' : ''} +${threatDelta}%`
      );
      siegeUpdates.push({
        questId: q.id,
        questTitle: q.title,
        difficulty: q.difficulty,
        progressBefore,
        progressGain: progressAfter - progressBefore,
        progressAfter,
        weeksElapsedAfter: elapsedAfter,
        deadlineWeeks,
        counterFatigue: 0,
        retreatForced: false,
        injuryDaysInflicted: 0,
        wipedOut: false,
        deadlineFailed,
        questRemoved,
        threatDelta,
        reputationDelta,
        developmentLoss,
        detailLines,
      });
      continue;
    }

    if (q.isBoss) {
      const raidMeta = getBossRaidDamageForQuest(q, false);
      if (raidMeta.isApproaching) {
        bossApproachingEvents.push({
          enemyTitle: q.title,
          threatAdded: raidMeta.threatAdded,
          repPenalty: raidMeta.repPenalty,
          raidDamageTomorrow: raidMeta.tomorrowDamage,
        });
      } else {
        rawBossRaids.push({
          enemyTitle: q.title,
          reason: 'ignored',
          damage: raidMeta.damage,
          consecutiveDays: raidMeta.raidDays,
          multiplier: raidMeta.multiplier,
        });
      }
      totalThreatDelta += raidMeta.threatAdded;
      totalReputationDelta -= raidMeta.repPenalty;
      threatNotes.push(
        raidMeta.isApproaching
          ? `${q.title}接近警告 +${raidMeta.threatAdded}%`
          : `${q.title}の放置${raidMeta.raidDays >= 2 ? `(${raidMeta.raidDays}週目)` : ''} +${raidMeta.threatAdded}%`
      );
      reputationNotes.push(
        raidMeta.isApproaching
          ? `${q.title}接近 -${raidMeta.repPenalty}`
          : `${q.title}放置 -${raidMeta.repPenalty}`
      );
      updatedCarriedDeskQuests.push({
        ...q,
        boardDaysStayed: (q.boardDaysStayed ?? 1) + 1,
      });
      continue;
    }

    if (q.isScenario && q.isPersistent) {
      updatedCarriedDeskQuests.push(q);
      continue;
    }

    if (q.isTrouble) {
      const currentStay = Math.max(1, q.boardDaysStayed ?? 1);
      const nextAge = currentStay + 1;
      const sector = QUEST_CATEGORY_META[q.category].sector;
      const values = getTroubleValues(q.difficulty, currentTownLevel);
      troubleIgnoredCount += 1;

      if (currentStay === 1) {
        totalThreatDelta += DAY1_TROUBLE_THREAT;
        threatNotes.push(`厄介ごと「${q.title}」放置（予兆） +${DAY1_TROUBLE_THREAT}%`);
        updatedCarriedDeskQuests.push({
          ...q,
          isPersistent: true,
          boardDaysStayed: nextAge,
          troubleThreatValue: values.troubleThreatValue,
          hushCost: values.hushCost,
        });
      } else {
        const stageMaxDiff = getTownStage(currentTownLevel).maxQuestDifficulty;
        const difficultyIncreased =
          nextAge % 2 === 0 && q.difficulty < stageMaxDiff;
        const nextDifficulty = difficultyIncreased
          ? ((q.difficulty + 1) as 1 | 2 | 3 | 4 | 5)
          : q.difficulty;
        const nextValues = getTroubleValues(nextDifficulty, currentTownLevel);
        const threatAdded = q.troubleThreatValue ?? values.troubleThreatValue;
        const nextRewardGold = Math.round(q.rewardGold * 1.1);
        const nextRewardProsperity = Math.round(q.rewardProsperity * 1.08);
        totalThreatDelta += threatAdded;
        threatNotes.push(`「${q.title}」放置悪化 +${threatAdded}%`);
        const troubleRepLoss = 3 + Math.min(3, currentStay - 2);
        totalReputationDelta -= troubleRepLoss;
        reputationNotes.push(`「${q.title}」放置悪化 -${troubleRepLoss}`);
        developmentDeltas[sector] -= 2;
        escalatedQuests.push({
          title: q.title,
          sector,
          boardDaysStayed: currentStay,
          threatAdded,
          difficultyIncreased,
        });
        updatedCarriedDeskQuests.push({
          ...q,
          isPersistent: true,
          difficulty: nextDifficulty,
          rewardGold: nextRewardGold,
          rewardProsperity: nextRewardProsperity,
          boardDaysStayed: nextAge,
          troubleThreatValue: nextValues.troubleThreatValue,
          hushCost: nextValues.hushCost,
        });
      }
      continue;
    }

    if (!q.isPersistent) continue;

    const nextAge = (q.boardDaysStayed ?? 1) + 1;
    const sector = q.persistenceSector ?? QUEST_CATEGORY_META[q.category].sector;

    if (q.persistenceKind === 'recurring') {
      const limit = q.maxBoardDays ?? 3;
      if (nextAge > limit) {
        expiredRecurringCount += 1;
        continue;
      }
      updatedCarriedDeskQuests.push({
        ...q,
        boardDaysStayed: nextAge,
      });
    } else if (q.persistenceKind === 'escalating') {
      const threatAdded = 3 + Math.min(4, nextAge - 1);
      totalThreatDelta += threatAdded;
      threatNotes.push(`${q.title}の放置悪化 +${threatAdded}%`);
      developmentDeltas[sector] -= 2;
      escalatedQuests.push({
        title: q.title,
        sector,
        boardDaysStayed: nextAge,
        threatAdded,
        difficultyIncreased: false,
      });
      updatedCarriedDeskQuests.push({
        ...q,
        boardDaysStayed: nextAge,
      });
    } else {
      updatedCarriedDeskQuests.push({
        ...q,
        boardDaysStayed: nextAge,
      });
    }
  }

  // Faction daily modifiers
  if ((workingFactions.lords ?? 50) >= 60 && totalThreatDelta > 0) {
    const reduced = Math.min(totalThreatDelta, 2);
    totalThreatDelta -= reduced;
    threatNotes.push(`領主衛兵隊の巡回抑止 -${reduced}%`);
  } else if ((workingFactions.lords ?? 50) < 30) {
    totalThreatDelta += 3;
    threatNotes.push('領主衛兵隊の不信による治安悪化 +3%');
  }

  // Record mission reputation & threat summary notes
  const missionRepSum = resolutions.reduce((s, r) => s + r.reputationDelta, 0);
  if (missionRepSum !== 0) {
    reputationNotes.push(
      `任務結果 ${missionRepSum > 0 ? `+${missionRepSum}` : missionRepSum}`
    );
  }
  const missionThreatSum = resolutions.reduce((s, r) => s + r.threatDelta, 0);
  if (missionThreatSum !== 0) {
    threatNotes.push(
      `任務による脅威変動 ${missionThreatSum > 0 ? `+${missionThreatSum}%` : `${missionThreatSum}%`}`
    );
  }

  // Idle guild penalty only triggers if all ready parties stayed idle while not fatigued
  const allReadyFresh = workingParties
    .filter((p) => startReadyPartyIds.has(p.id))
    .every((p) => (p.fatigue ?? 0) < 35);
  const unrestReputationPenalty =
    dispatchedOrOngoingCount === 0 && readyBeforeCount > 0 && allReadyFresh ? 6 : 0;
  if (unrestReputationPenalty > 0) {
    totalReputationDelta -= unrestReputationPenalty;
    reputationNotes.push(`全軍未派遣（余力残し） -${unrestReputationPenalty}`);
  }

  const effectivePenaltyLevel = Math.max(currentTownLevel, highestTownLevel);
  const nextThreat = Math.max(0, Math.min(100, currentThreat + totalThreatDelta));
  const threatStageAfter = getThreatStage(nextThreat, effectivePenaltyLevel);

  if (threatStageAfter.dailyRepPenalty > 0) {
    totalReputationDelta -= threatStageAfter.dailyRepPenalty;
    reputationNotes.push(
      `${threatStageAfter.label}による評判低下 -${threatStageAfter.dailyRepPenalty}`
    );
  }

  if (injuredCount > 0) {
    const injuryNeglectPenalty = Math.min(6, injuredCount * 2);
    totalReputationDelta -= injuryNeglectPenalty;
    reputationNotes.push(
      `負傷部隊の治療見送り（${injuredCount}部隊） -${injuryNeglectPenalty}`
    );
  }

  for (const fId of [
    'merchants',
    'lords',
    'sanctuary',
    'explorers',
  ] as FactionId[]) {
    if ((workingFactions[fId] ?? 50) < 30) {
      totalReputationDelta -= 3;
      reputationNotes.push(`${FACTION_META[fId].name}の不信による悪評 -3`);
    }
  }

  const securityDeductionGold =
    grossGoldEarned > 0 && threatStageAfter.goldDeductionRate > 0
      ? Math.round(grossGoldEarned * threatStageAfter.goldDeductionRate)
      : 0;
  const factionUpkeepPenalty =
    ((workingFactions.lords ?? 50) < 30 ? 20 : 0) +
    ((workingFactions.merchants ?? 50) < 30 ? 15 : 0);
  const securityUpkeepGold = threatStageAfter.dailyUpkeepGold + factionUpkeepPenalty;

  let scandalEvent: DayReport['scandalEvent'] = null;
  const hasMissionFailureOrWipeout = resolutions.some(
    (r) => r.outcome === 'failure' || r.outcome === 'wiped_out'
  );
  if (
    day >= 3 &&
    (nextThreat >= 35 || hasMissionFailureOrWipeout || troubleIgnoredCount > 0)
  ) {
    const scandalChance =
      nextThreat >= 50 || hasMissionFailureOrWipeout ? 0.3 : 0.18;
    if (Math.random() < scandalChance) {
      const SCANDAL_POOL = [
        {
          title: '依頼主からの損害賠償クレーム',
          description:
            '処理の遅れや任務失敗に対する不満が噴出し、ギルドの信用に傷がついた。',
          reputationLoss: 10,
        },
        {
          title: '酒場での悪評流布',
          description:
            '冒険者たちの間で「扱いが見合っていない」との噂が広まり、ギルドの評判が落ちた。',
          reputationLoss: 8,
        },
        {
          title: '冒険者連盟の監査指摘',
          description:
            '治安悪化への対応不備を連盟の監察官に問題視され、公式に警告を受けた。',
          reputationLoss: 12,
        },
        {
          title: '街の自警団からの苦情',
          description:
            '放置された厄介ごとや不穏な空気に対し、自警団からギルドの管理責任を問われた。',
          reputationLoss: 9,
        },
      ];
      const picked =
        SCANDAL_POOL[Math.floor(Math.random() * SCANDAL_POOL.length)];
      scandalEvent = picked;
      totalReputationDelta -= picked.reputationLoss;
      reputationNotes.push(`${picked.title} -${picked.reputationLoss}`);
    }
  }

  const nextReputation = Math.max(
    0,
    Math.min(100, currentReputation + totalReputationDelta)
  );
  const reputationPenaltyGold = getReputationPenaltyGold(
    nextReputation,
    effectivePenaltyLevel
  );

  // Check if any non-expedition party leaves due to guild reputation falling below their requirement
  const survivingAfterMissions = workingParties.filter(
    (p) => !lostPartyIds.has(p.id)
  );
  // Any wipeout shakes the entire guild's morale (-8 for all surviving parties)
  if (lostPartyIds.size > 0) {
    for (const survivor of survivingAfterMissions) {
      survivor.morale = Math.max(0, (survivor.morale ?? 65) - 8);
    }
    reputationNotes.push('全滅の衝撃により全部隊の機嫌 -8');
  }
  const reputationDepartures: ReputationDepartureUpdate[] = [];
  const reputationDepartedIds = new Set<string>();
  const satisfactionDepartures: SatisfactionDepartureUpdate[] = [];
  const satisfactionDepartedIds = new Set<string>();

  for (const party of survivingAfterMissions) {
    if (party.condition === 'on_mission') continue;
    // Lv.1 parties never leave due to reputation or satisfaction
    if (party.level <= 1) continue;
    if (nextReputation < party.requiredReputation) {
      const gap = party.requiredReputation - nextReputation;
      const departChance = Math.min(0.65, 0.18 + gap * 0.015);
      if (Math.random() < departChance) {
        reputationDepartedIds.add(party.id);
        reputationDepartures.push({
          partyId: party.id,
          partyName: party.name,
          partyLevel: party.level,
          requiredReputation: party.requiredReputation,
        });
        totalReputationDelta -= 15;
        reputationNotes.push(`評判不足による「${party.name}」の離脱 -15`);
        continue;
      }
    }
    const sat = Math.max(
      0,
      Math.min(100, party.satisfaction ?? INITIAL_PARTY_SATISFACTION)
    );
    const satDepartChance = getSatisfactionDepartureChance(sat);
    if (satDepartChance > 0 && Math.random() < satDepartChance) {
      satisfactionDepartedIds.add(party.id);
      satisfactionDepartures.push({
        partyId: party.id,
        partyName: party.name,
        partyLevel: party.level,
        satisfaction: Math.round(sat),
        departureChancePct: Math.round(satDepartChance * 100),
      });
      const isShortTenure =
        party.hiredDay !== undefined && day - party.hiredDay <= 4;
      const satRepLoss = isShortTenure ? 50 : 40;
      totalReputationDelta -= satRepLoss;
      reputationNotes.push(
        isShortTenure
          ? `満足度低下による「${party.name}」の短期離脱 -${satRepLoss}`
          : `満足度低下による「${party.name}」の離脱 -${satRepLoss}`
      );
    }
  }

  const debtDisbands: DebtDisbandUpdate[] = [];
  const debtWarnings: DebtWarningUpdate[] = [];
  const debtDisbandedIds = new Set<string>();
  for (const party of survivingAfterMissions) {
    // Clear weekly temporary flags
    party.npcBlockedQuestFaction = null;
    if (!newlyCoveredInnPartyIds.has(party.id)) {
      party.innCoveredThisWeek = false;
    }

    if (
      reputationDepartedIds.has(party.id) ||
      satisfactionDepartedIds.has(party.id)
    ) {
      continue;
    }

    const curDebt = Math.max(0, party.debt ?? 0);
    if (curDebt <= 0) {
      party.debtGraceWeeks = 0;
      continue;
    }

    // Pause grace period while party is away on a multi-week mission
    if (party.condition === 'on_mission' && party.activeMission) {
      debtWarnings.push({
        partyId: party.id,
        partyName: party.name,
        debt: curDebt,
        graceWeeks: Math.max(1, party.debtGraceWeeks ?? 1),
        pausedOnMission: true,
      });
      continue;
    }

    if (justEnteredDebtIds.has(party.id)) {
      debtWarnings.push({
        partyId: party.id,
        partyName: party.name,
        debt: curDebt,
        graceWeeks: 1,
        pausedOnMission: false,
      });
      continue;
    }

    if ((party.debtGraceWeeks ?? 0) > 0) {
      party.debtGraceWeeks = Math.max(0, (party.debtGraceWeeks ?? 0) - 1);
      debtWarnings.push({
        partyId: party.id,
        partyName: party.name,
        debt: curDebt,
        graceWeeks: party.debtGraceWeeks,
        pausedOnMission: false,
      });
      continue;
    }

    // Lv.1 parties never leave/disband due to debt
    if (party.level <= 1) {
      debtWarnings.push({
        partyId: party.id,
        partyName: party.name,
        debt: curDebt,
        graceWeeks: Math.max(0, party.debtGraceWeeks ?? 0),
        pausedOnMission: false,
      });
      continue;
    }

    // Grace period exhausted while still in debt -> party disbands!
    debtDisbandedIds.add(party.id);
    debtDisbands.push({
      partyId: party.id,
      partyName: party.name,
      partyLevel: party.level,
      debt: curDebt,
    });
    totalReputationDelta -= 20;
    reputationNotes.push(
      `借金未返済による「${party.name}」の解散（${curDebt}G） -20`
    );
  }

  const updatedParties = survivingAfterMissions.filter(
    (p) =>
      !reputationDepartedIds.has(p.id) &&
      !satisfactionDepartedIds.has(p.id) &&
      !debtDisbandedIds.has(p.id)
  );
  if (dominantPenalty && dominantPenalty.fatigueGain > 0) {
    for (const p of updatedParties) {
      if (p.condition === 'on_mission') continue;
      p.fatigue = Math.min(100, (p.fatigue ?? 0) + dominantPenalty.fatigueGain);
      p.morale = Math.max(0, (p.morale ?? 65) - dominantPenalty.moraleLoss);
    }
  }
  const survivingPartyIds = new Set(updatedParties.map((p) => p.id));
  updatedCarriedDeskQuests = updatedCarriedDeskQuests.filter(
    (q) => !q.designatedPartyId || survivingPartyIds.has(q.designatedPartyId)
  );
  for (let i = returnedPersistentQuests.length - 1; i >= 0; i -= 1) {
    const rq = returnedPersistentQuests[i];
    if (rq.designatedPartyId && !survivingPartyIds.has(rq.designatedPartyId)) {
      returnedPersistentQuests.splice(i, 1);
    }
  }

  // Add earned development (including cross-sector micro-impacts & escalating drag), floored at 0
  let nextDevelopment: TownDevelopment = {
    fire: Math.max(0, currentDevelopment.fire + developmentDeltas.fire),
    water: Math.max(0, currentDevelopment.water + developmentDeltas.water),
    wind: Math.max(0, currentDevelopment.wind + developmentDeltas.wind),
    earth: Math.max(0, currentDevelopment.earth + developmentDeltas.earth),
  };

  let totalProsperityLost = 0;
  const enemyRaidEvents: EnemyRaidEvent[] = [];
  const lordsWallMitigation = (workingFactions.lords ?? 50) >= 75 ? 0.8 : 1;
  for (const raid of rawBossRaids) {
    const mitigatedDamage = Math.round(raid.damage * lordsWallMitigation);
    const deducted = deductProsperityFromDevelopment(
      nextDevelopment,
      mitigatedDamage
    );
    nextDevelopment = deducted.nextDev;
    totalProsperityLost += deducted.actualLost;
    enemyRaidEvents.push({
      enemyTitle: raid.enemyTitle,
      reason: raid.reason,
      prosperityLost: deducted.actualLost,
      townLevelDropped: false,
      consecutiveDays: raid.consecutiveDays,
      multiplier: raid.multiplier,
    });
  }

  if (enemyRaidEvents.length > 0) {
    const raidRepLoss = Math.min(15, 10 + (enemyRaidEvents.length - 1) * 3);
    totalReputationDelta -= raidRepLoss;
    reputationNotes.push(`敵襲による街被害の責任 -${raidRepLoss}`);
  }

  if (dominantPenalty) {
    const dominanceProsperity = deductProsperityFromDevelopment(
      nextDevelopment,
      dominantPenalty.commonProsperityLoss
    );
    nextDevelopment = dominanceProsperity.nextDev;
    totalProsperityLost += dominanceProsperity.actualLost;
    const totalRepLoss =
      dominantPenalty.commonReputationLoss + Math.abs(dominantPenalty.reputationDelta);
    if (totalRepLoss > 0) {
      totalReputationDelta -= totalRepLoss;
      reputationNotes.push(
        `【${dominantPenalty.npcName}の専横】評判 -${totalRepLoss}`
      );
    }
  }

  const adjustedNextReputation = Math.max(
    0,
    Math.min(100, currentReputation + totalReputationDelta)
  );

  const nextProsperity = getTotalProsperity(nextDevelopment);
  const computedTownLevel = getTownLevelFromProsperity(nextProsperity);
  const nextTownLevel =
    enemyRaidEvents.length > 0
      ? computedTownLevel
      : Math.max(currentTownLevel, computedTownLevel);

  if (nextTownLevel < currentTownLevel) {
    for (const ev of enemyRaidEvents) {
      ev.townLevelDropped = true;
    }
  }

  const priorPeakTownLevel = Math.max(currentTownLevel, highestTownLevel);
  const droppedBelowLv2 = priorPeakTownLevel >= 2 && nextTownLevel < 2;
  const townCollapsed =
    enemyRaidEvents.length > 0 && (nextProsperity <= 0 || droppedBelowLv2);
  const nextHighestTownLevel = Math.max(priorPeakTownLevel, nextTownLevel);

  // Attribute trials are side content; the main story no longer locks to a route.
  let nextScenarioRoute: ScenarioRoute | null = scenarioRoute;
  const lockedScenarioRoute: ScenarioRoute | null = null;
  let defeatedAttributeRoute: ScenarioRoute | null = null;
  for (const r of ELEMENT_KEYS) {
    if (newlyCompletedScenarioKeys.includes(ATTRIBUTE_CH3_BOSS_KEYS[r])) {
      defeatedAttributeRoute = r;
      break;
    }
  }
  const mergedCompletedForTrack = Array.from(
    new Set([...completedScenarioKeys, ...newlyCompletedScenarioKeys])
  );
  let nextScenarioTrack: ScenarioTrack = currentScenarioTrack;
  if (currentScenarioTrack === 'main') {
    for (const route of ROUTE_ORDER) {
      if (newlyCompletedScenarioKeys.includes(ATTRIBUTE_CH3_PREREQ_KEYS[route])) {
        nextScenarioTrack = route;
        break;
      }
    }
  } else if (
    isAttributeTrialCompleted(mergedCompletedForTrack, currentScenarioTrack)
  ) {
    nextScenarioTrack = 'main';
  }
  nextScenarioTrack = normalizeScenarioTrack(
    nextScenarioTrack,
    mergedCompletedForTrack
  );

  let freeTicketsGained = 0;
  let rankUpGoldBonus = 0;
  let rankUpProsperityBonus = 0;
  if (nextTownLevel > priorPeakTownLevel) {
    for (let lv = priorPeakTownLevel + 1; lv <= nextTownLevel; lv += 1) {
      const prevStage = getTownStage(lv - 1);
      const nextStageInfo = getTownStage(lv);
      if (nextStageInfo.partyCap > prevStage.partyCap) {
        freeTicketsGained += 1;
      }
      rankUpGoldBonus += nextStageInfo.rankUpGoldBonus;
      rankUpProsperityBonus += TOWN_RANK_UP_PROSPERITY_BONUS;
    }
  }

  if (rankUpProsperityBonus > 0) {
    nextDevelopment = addProsperityToDevelopment(
      nextDevelopment,
      rankUpProsperityBonus
    );
  }
  const finalProsperity = getTotalProsperity(nextDevelopment);
  const updatedDevelopmentDeltas: TownDevelopment = {
    fire: nextDevelopment.fire - currentDevelopment.fire,
    water: nextDevelopment.water - currentDevelopment.water,
    wind: nextDevelopment.wind - currentDevelopment.wind,
    earth: nextDevelopment.earth - currentDevelopment.earth,
  };

  const dominanceGoldLoss = dominantPenalty?.commonGoldLoss ?? 0;
  const prePenaltyGoldDelta =
    grossGoldEarned +
    rankUpGoldBonus -
    securityDeductionGold -
    securityUpkeepGold -
    reputationPenaltyGold -
    dominanceGoldLoss;
  const prePenaltyProjected = currentGold + prePenaltyGoldDelta;
  const contractPenaltyGold =
    rawContractPenaltyGold > 0
      ? Math.min(Math.max(0, prePenaltyProjected), rawContractPenaltyGold)
      : 0;
  const contractPenaltyShortfall = Math.max(
    0,
    rawContractPenaltyGold - contractPenaltyGold
  );
  const totalGoldDelta = prePenaltyGoldDelta - contractPenaltyGold;
  const projectedGold = currentGold + totalGoldDelta;
  const bankrupt = prePenaltyProjected < 0;
  const bankruptShortfall = bankrupt ? Math.abs(prePenaltyProjected) : 0;

  let unlockedBossTitle: string | null = null;
  const currentNextPrereqWeek = scenarioQuestContext?.nextPrereqEligibleWeek ?? 1;
  let nextPrereqEligibleWeek = currentNextPrereqWeek;
  const currentNextBossWeek = scenarioQuestContext?.nextBossEligibleWeek ?? 1;
  let nextBossEligibleWeek = currentNextBossWeek;

  // Town Lv.2 rank-up week grace: no boss arrives on the first Lv.2 week (day + 1)
  if (priorPeakTownLevel < 2 && nextTownLevel >= 2) {
    nextBossEligibleWeek = Math.max(nextBossEligibleWeek, day + 2);
  }

  if (newlyCompletedScenarioKeys.length > 0) {
    nextPrereqEligibleWeek = Math.max(
      currentNextPrereqWeek,
      day + PREREQ_INTERVAL_WEEKS
    );
    const beforeProgress = getScenarioProgress(
      completedScenarioKeys,
      currentTownLevel,
      scenarioRoute,
      currentDevelopment,
      currentScenarioTrack,
      workingParties,
      day,
      currentNextPrereqWeek,
      currentNextBossWeek
    );
    const mergedKeys = Array.from(
      new Set([...completedScenarioKeys, ...newlyCompletedScenarioKeys])
    );
    const afterProgress = getScenarioProgress(
      mergedKeys,
      nextTownLevel,
      nextScenarioRoute,
      nextDevelopment,
      nextScenarioTrack,
      updatedParties,
      day + 1,
      nextPrereqEligibleWeek,
      nextBossEligibleWeek
    );
    if (
      !beforeProgress.isBossUnlocked &&
      afterProgress.isBossUnlocked &&
      !afterProgress.isBossDefeated
    ) {
      // 2-week preparation interval after final prerequisite completes (day+1: 2w left, day+2: 1w left, day+3: boss spawns)
      nextBossEligibleWeek = Math.max(nextBossEligibleWeek, day + 3);
      if (
        day + 1 >= nextBossEligibleWeek &&
        afterProgress.activeQuestTemplate?.isBoss
      ) {
        unlockedBossTitle = afterProgress.activeQuestTemplate.title;
      }
    }
  }

  const nextMaterials = Math.max(0, materialsBefore + totalMaterialsEarned);
  const materialsDelta = nextMaterials - materialsBefore;

  if (facilities.training > 0 && idleUpdates.length > 0) {
    facilitySummaryLines.push(
      `訓練場Lv.${facilities.training}: 待機休養中の部隊へ訓練EXPと絆成長を付与`
    );
  }
  if (facilities.infirmary > 0 && (idleUpdates.length > 0 || injuredCount > 0)) {
    facilitySummaryLines.push(
      `救護室Lv.${facilities.infirmary}: 疲労・士気回復${facilities.infirmary >= 3 ? 'および負傷自然治癒' : ''}を強化`
    );
  }
  if (facilities.smithy > 0 && smithySalvageMaterials > 0) {
    facilitySummaryLines.push(
      `鍛冶工房Lv.${facilities.smithy}: 余剰装備の解体で開拓資材 +${smithySalvageMaterials}`
    );
  }
  // 聖堂魔術院（友好60+ / 親密75+）＋救護室Lv.1+ で「聖堂の祈祷」を毎週末自動発動（対立勢力の信用低下なし）
  const sanctuaryTrustEnd = Math.round(workingFactions.sanctuary ?? 50);
  if (facilities.infirmary > 0 && sanctuaryTrustEnd >= 60) {
    const isIntimatePrayer = sanctuaryTrustEnd >= 75;
    if (isIntimatePrayer) {
      const affected: string[] = [];
      for (const p of updatedParties) {
        if (p.condition === 'on_mission') continue;
        const nextRec = Math.max(0, p.recoveryDays - 1);
        p.recoveryDays = nextRec;
        if (p.condition === 'injured' && nextRec === 0) {
          p.condition = 'ready';
        }
        p.fatigue = Math.max(0, (p.fatigue ?? 0) - 30);
        p.satisfaction = Math.min(
          100,
          (p.satisfaction ?? INITIAL_PARTY_SATISFACTION) + 5
        );
        affected.push(p.name);
      }
      if (affected.length > 0) {
        facilitySummaryLines.push(
          `【聖堂の祈祷・自動】救護室Lv.${facilities.infirmary}＋聖堂親密：${affected.join('・')}の療養-1週・疲労-30%・満足度+5`
        );
      }
    } else {
      const injuredSorted = updatedParties
        .filter((p) => p.condition === 'injured')
        .sort((a, b) => b.recoveryDays - a.recoveryDays);
      const fallbackSorted = updatedParties
        .filter((p) => p.condition !== 'on_mission')
        .sort((a, b) => (b.fatigue ?? 0) - (a.fatigue ?? 0));
      const target = injuredSorted[0] ?? fallbackSorted[0];
      if (target) {
        const nextRec = Math.max(0, target.recoveryDays - 1);
        target.recoveryDays = nextRec;
        if (target.condition === 'injured' && nextRec === 0) {
          target.condition = 'ready';
        }
        target.fatigue = Math.max(0, (target.fatigue ?? 0) - 25);
        facilitySummaryLines.push(
          `【聖堂の祈祷・自動】救護室Lv.${facilities.infirmary}＋聖堂友好：${target.name}の療養-1週・疲労-25%`
        );
      }
    }
  }

  if (
    (facilities.tavern ?? 0) > 0 &&
    (resolutions.length > 0 ||
      siegeUpdates.length > 0 ||
      surveyResolutions.length > 0 ||
      bossAssaultReport)
  ) {
    if (isTavernUnlockedByFaction(workingFactions)) {
      facilitySummaryLines.push(
        `酒場Lv.${facilities.tavern}: 派遣・開拓による疲労上昇を -${facilities.tavern * 15}% 軽減`
      );
    } else {
      facilitySummaryLines.push(
        `酒場Lv.${facilities.tavern}: 冒険者連盟の信用35未満のため疲労軽減が停止中`
      );
    }
  }
  if ((facilities.onsen ?? 0) > 0 && idleUpdates.length > 0) {
    const onsenBaseRecovery = 50 + (facilities.onsen - 1) * 15;
    facilitySummaryLines.push(
      `温泉Lv.${facilities.onsen}: 待機休養の疲労回復を ${onsenBaseRecovery}%/日 に強化`
    );
  }

  const overworkedPartyAlerts = updatedParties
    .filter((p) => (p.fatigue ?? 0) >= OVERWORK_FATIGUE_THRESHOLD)
    .map((p) => ({
      partyId: p.id,
      partyName: p.name,
      fatigue: p.fatigue ?? 0,
    }));

  const carriedPersistentCount =
    updatedCarriedDeskQuests.length + returnedPersistentQuests.length;
  const discardedDeskCount = Math.max(
    0,
    deskQuests.length - updatedCarriedDeskQuests.length
  );

  const receptionistNote =
    RECEPTIONIST_DIARY_LOGS[
      Math.floor(Math.random() * RECEPTIONIST_DIARY_LOGS.length)
    ];

  const hadHeroBefore = workingParties.some((p) => p.isHeroParty);
  const hasHeroAfter = updatedParties.some((p) => p.isHeroParty);
  const heroLostThisWeek = hadHeroBefore && !hasHeroAfter;

  const nonZeroFactionDeltas: Partial<Record<FactionId, number>> = {};
  for (const fId of FACTION_ORDER) {
    const val = factionDeltas[fId];
    if (val && val !== 0) nonZeroFactionDeltas[fId] = val;
  }

  return {
    updatedParties,
    nextDevelopment,
    nextProsperity: finalProsperity,
    nextTownLevel,
    nextHighestTownLevel,
    nextReputation: adjustedNextReputation,
    nextThreat,
    nextMaterials,
    nextFactions: workingFactions,
    nextSurveyRegions: workingSurveyRegions,
    nextNpcActors: npcActors,
    nextFactionDominance,
    nextScenarioRoute,
    lockedScenarioRoute,
    nextScenarioTrack,
    newlyCompletedScenarioKeys,
    newlyResolvedCooldownTitles,
    nextScenarioQuest,
    nextPrereqEligibleWeek,
    nextBossEligibleWeek,
    nextSanctuaryWardUsedWeek: sanctuaryWardUsedWeek,
    report: {
      day,
      receptionistNote,
      resolutions,
      siegeUpdates,
      surveyResolutions,
      bossAssault: bossAssaultReport,
      ongoingMissions,
      idleUpdates,
      reputationDepartures,
      satisfactionDepartures,
      discardedDeskCount,
      carriedPersistentCount,
      returnedPersistentQuests,
      troubleIgnoredCount,
      troubleResolvedCount,
      unrestReputationPenalty,
      securityDeductionGold,
      securityUpkeepGold,
      reputationPenaltyGold,
      rankUpGoldBonus,
      rankUpProsperityBonus,
      bankrupt,
      bankruptShortfall,
      townCollapsed,
      townLevelBefore: currentTownLevel,
      townLevelAfter: nextTownLevel,
      highestTownLevelAfter: nextHighestTownLevel,
      freeTicketsGained,
      reputationBefore: currentReputation,
      reputationAfter: adjustedNextReputation,
      reputationDelta: adjustedNextReputation - currentReputation,
      reputationNotes,
      scandalEvent,
      threatBefore: currentThreat,
      threatAfter: nextThreat,
      threatDelta: nextThreat - currentThreat,
      threatNotes,
      totalGoldDelta,
      totalProsperityDelta: Math.max(0, totalProsperityGain) + rankUpProsperityBonus,
      materialsBefore,
      materialsAfter: nextMaterials,
      materialsDelta,
      factionDeltas: nonZeroFactionDeltas,
      facilitySummaryLines,
      sanctuaryWardNotes,
      overworkedPartyAlerts,
      developmentDeltas: updatedDevelopmentDeltas,
      enemyRaidEvents,
      bossApproachingEvents,
      totalProsperityLost,
      completedScenarioTitles,
      unlockedBossTitle,
      dominanceEvents,
      debtDisbands,
      debtWarnings,
      innFeeEvents,
      partyPurseUpdates,
      lockedScenarioRoute,
      defeatedAttributeRoute,
      finalBossDefeated,
      defeatedFinalBossTitle,
      updatedCarriedDeskQuests,
      escalatedQuests,
      expiredRecurringCount,
      contractPenaltyGold,
      contractPenaltyShortfall,
      completedHeroRecruitStage,
      heroLostThisWeek,
      ...(completedHeroRecruitStage === 1
        ? {
            heroRecruitNotices: [
              '連続依頼「勇者候補 1/3」を達成しました。翌週、次の依頼が届きます。',
            ],
          }
        : completedHeroRecruitStage === 2
          ? {
              heroRecruitNotices: [
                '連続依頼「勇者候補 2/3」を達成しました。翌週、最終依頼が届きます。',
              ],
            }
          : completedHeroRecruitStage === 3
            ? {
                heroRecruitNotices: [
                  '連続依頼「勇者候補 3/3」をすべて達成！ 翌週から4週間、特別招集枠に新たな勇者候補（Lv.1）が現れます。',
                ],
              }
            : {}),
    },
  };
}

function bossAssaultOutcomeSaved(notes: string[]): 'wipeout' | undefined {
  return notes.some((n) => n.includes('総力戦')) ? 'wipeout' : undefined;
}

function finishMissionForParty(
  party: AdventurerParty,
  mission: NonNullable<AdventurerParty['activeMission']>,
  context?: {
    facilities?: GuildFacilities;
    factions?: FactionStanding;
    canUseSanctuaryWard?: boolean;
    onConsumeSanctuaryWard?: (note: string) => void;
  },
  forcedOutcome?: 'great_success' | 'success'
): {
  resolution: QuestResolution;
  wipedOut: boolean;
  salvageMaterials: number;
  guildPenaltyGold: number;
  earnedInnCover: boolean;
} {
  const diffGap = mission.combinedDifficulty - party.level;
  const elementRatio =
    mission.quests.length > 0
      ? mission.matchedElementsCount / mission.quests.length
      : 0;
  const isLongSynthesis = mission.quests.length >= 2 && mission.totalDays >= 2;
  const longExtraDays = isLongSynthesis ? mission.totalDays - 1 : 0;
  const condMods = getPartyConditionModifiers(party);
  const smithyLevel = context?.facilities?.smithy ?? 0;
  const sanctuaryTrust = context?.factions?.sanctuary ?? 50;

  const partyArchetype = inferPartyArchetype(party);
  const archMatchups = mission.quests.map((q) =>
    getArchetypeMatchup(partyArchetype, inferQuestArchetype(q))
  );
  const archetypeDeltaPct =
    mission.quests.length > 0
      ? Math.round(
          archMatchups.reduce((s, m) => s + m.bonusPct, 0) /
            mission.quests.length
        )
      : 0;
  const archetypeMismatchCount = archMatchups.filter(
    (m) => m.relation === 'mismatch'
  ).length;
  const archetypeLabel =
    archetypeDeltaPct > 0
      ? `型一致（+${archetypeDeltaPct}%）`
      : archetypeDeltaPct < 0
        ? `型不利（${archetypeDeltaPct}%）`
        : partyArchetype === 'balanced'
          ? '均衡（±0%）'
          : '中立（±0%）';

  const riskProfile = evaluateFailureRiskProfile({
    diffGap,
    mismatchCount: archetypeMismatchCount,
    elementRatio,
    fatigue: party.fatigue ?? 0,
    morale: party.morale ?? 65,
    successRate: mission.successRate,
    isLongSynthesis,
    longExtraDays,
  });

  let outcome: DispatchOutcome;

  if (forcedOutcome) {
    outcome = forcedOutcome;
  } else {
    const roll = Math.random() * 100;
    if (roll <= mission.successRate) {
      if (roll <= mission.successRate * 0.32 && diffGap >= 0) {
        outcome = 'great_success';
      } else {
        outcome = 'success';
      }
    } else {
      outcome =
        Math.random() < riskProfile.wipeoutChanceOnFail ? 'wiped_out' : 'failure';
    }
  }

  let failureSeverity: FailureSeverity | undefined;
  let lostEquipmentName: string | undefined;
  let lostEquipmentSlotLabel: string | undefined;
  let sanctuaryWardSaved: 'wipeout' | 'equip_loss' | undefined;

  if (outcome === 'wiped_out' && context?.canUseSanctuaryWard) {
    outcome = 'failure';
    sanctuaryWardSaved = 'wipeout';
    context.onConsumeSanctuaryWard?.(
      `【聖堂の加護】「${party.name}」の全滅を回避し、重傷生還に留めた。`
    );
  }

  const partyLevelBefore = party.level;
  const maxPartyLevel = getMaxLevelForParty(Boolean(party.isHeroParty));
  let goldEarned = 0;
  let prosperityEarned = 0;
  let materialsEarned = 0;
  let salvageMaterials = 0;
  let reputationDelta = 0;
  let threatDelta = 0;
  let expEarned = 0;
  let injuryDaysInflicted = 0;
  let fatigueDelta = 0;
  let moraleDelta = 0;
  let bondDelta = 0;
  let satisfactionDelta = 0;
  let wipedOut = false;
  let guildPenaltyGold = 0;
  const detailLines: string[] = [];

  const troubleQuests = mission.quests.filter((q) => q.isTrouble);
  const persistentQuests = mission.quests.filter((q) => q.isPersistent);
  const rawFatigueCost = mission.quests.reduce(
    (s, q) => s + getQuestFatigueCost(q),
    0
  );
  const baseFatigueCost = Math.round(
    rawFatigueCost *
      getTavernFatigueMultiplier(context?.facilities, context?.factions)
  );
  const sanctuaryFatiguePenalty = sanctuaryTrust < 30 ? 3 : 0;

  const attachedSupports = mission.quests.flatMap((q) => getQuestSupports(q));
  const rallyCount = attachedSupports.filter((s) => s === 'rally_morale').length;
  const coverInnCount = attachedSupports.filter((s) => s === 'cover_inn').length;
  const debtNegCount = attachedSupports.filter((s) => s === 'debt_negotiate').length;

  if (outcome === 'great_success' || outcome === 'success') {
    const mult = outcome === 'great_success' ? 1.3 : 1.0;
    goldEarned = Math.round(mission.totalGold * mult);
    prosperityEarned = Math.round(mission.totalProsperity * mult);
    expEarned = Math.round(mission.estimatedExp * mult);
    materialsEarned = Math.round(
      mission.quests.reduce((s, q) => s + (q.rewardMaterials ?? 0), 0) *
        (outcome === 'great_success' ? 1.25 : 1)
    );

    const synthRepBonus = Math.max(0, mission.quests.length - 1);
    if (outcome === 'great_success') {
      reputationDelta +=
        diffGap <= -2 ? 3 : 4 + Math.max(0, diffGap + 1) * 2 + synthRepBonus;
    } else {
      reputationDelta +=
        diffGap <= -2 ? 1 : 2 + Math.max(0, diffGap + 1) + synthRepBonus;
    }

    if (troubleQuests.length > 0) {
      reputationDelta += troubleQuests.length * 4;
      threatDelta -= troubleQuests.reduce(
        (sum, q) =>
          sum +
          ((q.boardDaysStayed ?? 1) <= 1 ? 8 : (q.troubleThreatValue ?? 15)),
        0
      );
    }
    if (persistentQuests.length > 0) {
      const nonTroublePersistent = persistentQuests.filter((q) => !q.isTrouble);
      reputationDelta += nonTroublePersistent.length * 3;
    }
    const lordsSpecialCount = mission.quests.filter(
      (q) => q.factionSpecial === 'lords'
    ).length;
    if (lordsSpecialCount > 0) {
      reputationDelta += lordsSpecialCount * 2;
    }
    const sanctuarySpecialCount = mission.quests.filter(
      (q) => q.factionSpecial === 'sanctuary'
    ).length;

    party.exp += expEarned;
    party.completedQuests += mission.quests.length;
    party.condition = 'ready';
    while (party.exp >= party.nextExp && party.level < maxPartyLevel) {
      party.exp -= party.nextExp;
      party.level += 1;
      party.nextExp = getExpForNextLevel(party.level, Boolean(party.isHeroParty));
      party.requiredReputation = Math.max(
        party.requiredReputation,
        getRequiredReputationForLevel(party.level)
      );
    }
    if (party.level >= maxPartyLevel) {
      party.exp = party.nextExp;
    }

    const prevFatigue = party.fatigue ?? 0;
    const coverInnFatigueMult =
      coverInnCount > 0 ? Math.max(0.4, 1 - (COVER_INN_FATIGUE_REDUCE_PCT * coverInnCount) / 100) : 1;
    const adjustedFatigueCost = Math.round(baseFatigueCost * coverInnFatigueMult);
    party.fatigue = Math.min(100, prevFatigue + adjustedFatigueCost + sanctuaryFatiguePenalty);
    fatigueDelta = party.fatigue - prevFatigue;

    const prevMorale = party.morale ?? 65;
    party.morale = Math.min(
      100,
      prevMorale +
        (outcome === 'great_success' ? 8 : 4) +
        sanctuarySpecialCount * 6 +
        rallyCount * 15
    );
    moraleDelta = party.morale - prevMorale;
    if (rallyCount > 0) {
      party.underTierStreak = Math.max(0, (party.underTierStreak ?? 0) - rallyCount);
      detailLines.push(
        `【鼓舞・労い】クリアにより報酬+${RALLY_BONUS_GOLD_PCT * rallyCount}%・機嫌+${15 * rallyCount}・満足+${10 * rallyCount}・格下不満緩和が発動！`
      );
    }
    if (coverInnCount > 0) {
      party.innCoveredThisWeek = true;
      detailLines.push(
        `【宿代立替】クリアにより次回宿代が免除され、遠征疲労を軽減した！`
      );
    }
    for (let i = 0; i < debtNegCount; i += 1) {
      const curDebt = party.debt ?? 0;
      if (curDebt > 0) {
        const cut = Math.min(curDebt, Math.max(25, Math.round(curDebt * 0.5)));
        const nextDebt = Math.max(0, curDebt - cut);
        party.debt = nextDebt;
        if (nextDebt === 0) party.debtGraceWeeks = 0;
        detailLines.push(
          `【負債交渉】クリアにより負債を ${cut}G 圧縮した（残 ${nextDebt}G）！`
        );
      } else {
        goldEarned += DEBT_NEGOTIATE_FALLBACK_GOLD;
        detailLines.push(
          `【負債交渉】負債なしのため臨時報奨 +${DEBT_NEGOTIATE_FALLBACK_GOLD}G を獲得した！`
        );
      }
    }

    const prevBond = party.bondLevel ?? 15;
    const bondRes = applyDiminishingBondGain(
      prevBond,
      outcome === 'great_success' ? 3 : 2
    );
    party.bondLevel = bondRes.nextBond;
    bondDelta = bondRes.gained;

    for (const q of mission.quests) {
      detailLines.push(`【${q.title}】${pickRandomLine(q.successLogs)}`);
    }

    const equipmentGains: EquipmentGainEvent[] = [];
    let autoEquippedCount = 0;
    for (const q of mission.quests) {
      if (!q.rewardEquipment) continue;
      const item = q.rewardEquipment;
      const equipResult = equipBestMemberUpgrade(party, item);
      if (equipResult.equipped) {
        const finalItem = equipResult.equippedItem ?? item;
        autoEquippedCount += 1;
        equipmentGains.push({
          questTitle: q.title,
          item: finalItem,
          equipped: true,
          partyId: party.id,
          partyName: party.name,
          memberId: equipResult.memberId,
          memberName: equipResult.memberName,
          replacedItemName: equipResult.replacedItemName,
        });
        detailLines.push(
          `【装備獲得】${equipResult.memberName}が報酬「${finalItem.name}（戦力+${finalItem.power}）」を装備しました${
            equipResult.replacedItemName
              ? `（旧装備「${equipResult.replacedItemName}」から更新）`
              : ''
          }。`
        );
      } else {
        const salvageGold = Math.max(
          25,
          Math.round(getGuildSupplyCost(item.tier) * 0.25)
        );
        goldEarned += salvageGold;
        if (smithyLevel > 0) {
          materialsEarned += smithyLevel;
          salvageMaterials += smithyLevel;
        }
        equipmentGains.push({
          questTitle: q.title,
          item,
          equipped: false,
          partyId: party.id,
          partyName: party.name,
          blockedByKeepsake: equipResult.blockedByKeepsakeOnly,
          salvageGold,
        });
        const matNote = smithyLevel > 0 ? `＆資材+${smithyLevel}` : '';
        detailLines.push(
          equipResult.blockedByKeepsakeOnly
            ? `【装備売却】報酬「${item.name}（戦力+${item.power}）」は思い出の品や既存装備より優先されず、売却して +${salvageGold}G${matNote} になりました。`
            : `【装備売却】報酬「${item.name}（戦力+${item.power}）」は全員の装備が同等以上のため、売却して +${salvageGold}G${matNote} になりました。`
        );
      }
    }

    const sanctuarySatBonus =
      mission.quests.filter((q) => q.factionSpecial === 'sanctuary').length * 6;
    const prevSatisfaction = party.satisfaction ?? INITIAL_PARTY_SATISFACTION;
    const rawSatGain =
      estimateMissionSatisfactionDelta(
        mission.quests,
        partyLevelBefore,
        prevBond
      ) +
      (outcome === 'great_success' ? 3 : 0) +
      autoEquippedCount * 4 +
      sanctuarySatBonus +
      rallyCount * 10;
    party.satisfaction = Math.max(0, Math.min(100, prevSatisfaction + rawSatGain));
    satisfactionDelta = party.satisfaction - prevSatisfaction;

    return {
      wipedOut,
      salvageMaterials,
      guildPenaltyGold,
      earnedInnCover: coverInnCount > 0,
      resolution: {
        partyId: party.id,
        partyName: party.name,
        partyElement: party.element,
        memberCount: party.memberCount,
        quests: mission.quests,
        totalDays: mission.totalDays,
        combinedDifficulty: mission.combinedDifficulty,
        matchedElementsCount: mission.matchedElementsCount,
        partyLevelBefore,
        partyLevelAfter: party.level,
        leveledUp: party.level > partyLevelBefore,
        outcome,
        successRateUsed: mission.successRate,
        goldEarned,
        prosperityEarned,
        materialsEarned,
        reputationDelta,
        threatDelta,
        expEarned,
        injuryDaysInflicted,
        fatigueDelta,
        moraleDelta,
        bondDelta,
        satisfactionDelta,
        detailLines,
        equipmentGains,
        archetypeDeltaPct,
        archetypeLabel,
      },
    };
  } else if (outcome === 'failure') {
    expEarned = Math.round(mission.estimatedExp * 0.25);
    party.exp += expEarned;
    while (party.exp >= party.nextExp && party.level < maxPartyLevel) {
      party.exp -= party.nextExp;
      party.level += 1;
      party.nextExp = getExpForNextLevel(party.level, Boolean(party.isHeroParty));
      party.requiredReputation = Math.max(
        party.requiredReputation,
        getRequiredReputationForLevel(party.level)
      );
    }
    if (party.level >= maxPartyLevel) {
      party.exp = party.nextExp;
    }
    const sanctuaryProtection = sanctuaryTrust >= 60 ? 1 : 0;
    failureSeverity =
      riskProfile.projectedFailureTier === 'wipeout' ||
      riskProfile.projectedFailureTier === 'severe'
        ? 'severe'
        : riskProfile.projectedFailureTier === 'moderate'
          ? 'moderate'
          : 'minor';

    if (failureSeverity === 'severe') {
      injuryDaysInflicted = Math.max(
        2,
        3 + (diffGap >= 2 ? 1 : 0) + (isLongSynthesis ? 1 : 0) - sanctuaryProtection
      );
    } else if (failureSeverity === 'moderate') {
      injuryDaysInflicted = Math.max(
        1,
        2 + (isLongSynthesis ? 1 : 0) - sanctuaryProtection
      );
    } else {
      injuryDaysInflicted = Math.max(
        1,
        1 + (isLongSynthesis ? 1 : 0) - sanctuaryProtection
      );
    }
    party.condition = 'injured';
    party.recoveryDays = injuryDaysInflicted;

    const prevFatigue = party.fatigue ?? 0;
    const extraMinorFatigue = failureSeverity === 'minor' ? 10 : 0;
    party.fatigue = Math.min(
      100,
      prevFatigue +
        Math.round(baseFatigueCost * 0.85) +
        extraMinorFatigue +
        sanctuaryFatiguePenalty
    );
    fatigueDelta = party.fatigue - prevFatigue;

    const prevMorale = party.morale ?? 65;
    const moralePenalty =
      failureSeverity === 'severe'
        ? 18
        : failureSeverity === 'moderate'
          ? 12
          : 6;
    party.morale = Math.max(
      0,
      prevMorale - Math.max(4, moralePenalty - (sanctuaryTrust >= 60 ? 3 : 0))
    );
    moraleDelta = party.morale - prevMorale;

    const prevBond = party.bondLevel ?? 15;
    bondDelta = 0;

    const prevSatisfaction = party.satisfaction ?? INITIAL_PARTY_SATISFACTION;
    const satPenalty =
      failureSeverity === 'severe'
        ? 8
        : failureSeverity === 'moderate'
          ? 6
          : 3;
    party.satisfaction = Math.max(0, prevSatisfaction - satPenalty);
    satisfactionDelta = party.satisfaction - prevSatisfaction;

    // On severe failure, chance to lose 1 NON-keepsake equipped item (keepsakes are 100% protected)
    if (
      failureSeverity === 'severe' &&
      riskProfile.equipLossChanceOnFail > 0 &&
      Math.random() < riskProfile.equipLossChanceOnFail &&
      Array.isArray(party.members)
    ) {
      const candidates: Array<{
        memberIdx: number;
        slot: (typeof EQUIPMENT_SLOT_ORDER)[number];
        name: string;
        slotLabel: string;
        memberName: string;
      }> = [];
      party.members.forEach((m, memberIdx) => {
        for (const slot of EQUIPMENT_SLOT_ORDER) {
          const item = m.equipment[slot];
          if (item && !item.isKeepsake) {
            candidates.push({
              memberIdx,
              slot,
              name: item.name,
              slotLabel: EQUIPMENT_SLOT_META[slot].slotLabel,
              memberName: m.name,
            });
          }
        }
      });
      if (candidates.length > 0) {
        if (sanctuaryWardSaved === 'wipeout') {
          detailLines.push(
            '【聖堂の加護】聖堂魔術院の守護により、全滅・装備喪失を回避して生還しました！'
          );
        } else if (context?.canUseSanctuaryWard) {
          sanctuaryWardSaved = 'equip_loss';
          context.onConsumeSanctuaryWard?.(
            `【聖堂の加護】「${party.name}」の装備喪失を回避した。`
          );
          detailLines.push(
            '【聖堂の加護】聖堂魔術院の守護により、撤退時の装備喪失を防ぎました！'
          );
        } else {
          const lost = candidates[Math.floor(Math.random() * candidates.length)];
          delete party.members[lost.memberIdx].equipment[lost.slot];
          lostEquipmentName = lost.name;
          lostEquipmentSlotLabel = lost.slotLabel;
          detailLines.push(
            `【装備喪失】撤退戦の混乱で${lost.memberName}の${lost.slotLabel}「${lost.name}」を紛失しました。`
          );
        }
      }
    } else if (sanctuaryWardSaved === 'wipeout') {
      detailLines.push(
        '【聖堂の加護】聖堂魔術院の守護により、全滅を回避して生還しました！'
      );
    }

    prosperityEarned = 0;
    const baseFailPenalty = diffGap >= 2 ? 6 : diffGap === 1 ? 3 : 2;
    const extraQuestPenalty =
      diffGap >= 2
        ? Math.max(0, mission.quests.length - 1) * 2
        : Math.max(0, mission.quests.length - 1);
    reputationDelta -= baseFailPenalty + extraQuestPenalty;
    if (troubleQuests.length > 0) {
      threatDelta += troubleQuests.reduce(
        (sum, q) =>
          sum +
          ((q.boardDaysStayed ?? 1) <= 1
            ? DAY1_TROUBLE_THREAT
            : (q.troubleThreatValue ?? 15)),
        0
      );
    }

    for (const q of mission.quests) {
      detailLines.push(`【${q.title}】${pickRandomLine(q.failureLogs)}`);
    }
    if (attachedSupports.length > 0) {
      const names = Array.from(
        new Set(attachedSupports.map((s) => QUEST_SUPPORT_META[s].label))
      ).join('・');
      detailLines.push(
        `【支援不発】任務失敗のため、付与されていた「${names}」は発動せず消滅した。`
      );
    }
    for (const q of mission.quests) {
      if (!hasActivePenaltyContract(q)) continue;
      const amt = q.penaltyAmount ?? 0;
      if (isQuestPenaltyWaived(q)) {
        detailLines.push(
          `【免責契約】「${q.title}」の違約金（双方 ${amt}G）を回避した。`
        );
      } else {
        guildPenaltyGold += amt;
        const purseBefore = Math.max(0, party.purseGold ?? 0);
        const paid = Math.min(purseBefore, amt);
        const debtAdded = Math.max(0, amt - paid);
        party.purseGold = purseBefore - paid;
        if (debtAdded > 0) {
          const wasDebtFree = (party.debt ?? 0) === 0;
          party.debt = (party.debt ?? 0) + debtAdded;
          if (wasDebtFree) party.debtGraceWeeks = 1;
        }
        detailLines.push(
          `【違約金発生】「${q.title}」の失敗によりギルド -${amt}G / ${party.name} -${amt}G（財布-${paid}G${debtAdded > 0 ? `・負債+${debtAdded}G` : ''}）。`
        );
      }
    }
  } else {
    wipedOut = true;
    failureSeverity = 'wipeout';
    prosperityEarned = 0;
    reputationDelta -= 14;
    if (troubleQuests.length > 0) {
      threatDelta += troubleQuests.reduce(
        (sum, q) =>
          sum +
          ((q.boardDaysStayed ?? 1) <= 1
            ? DAY1_TROUBLE_THREAT
            : (q.troubleThreatValue ?? 15)),
        0
      );
    }
    const leadQuest = mission.quests[0];
    detailLines.push(
      leadQuest
        ? `【${leadQuest.title}】${pickRandomLine(leadQuest.failureLogs)} その後、部隊の消息が途絶えた。`
        : '無謀な合成難度に飲まれ、パーティーは帰還しませんでした。'
    );
    if (attachedSupports.length > 0) {
      const names = Array.from(
        new Set(attachedSupports.map((s) => QUEST_SUPPORT_META[s].label))
      ).join('・');
      detailLines.push(
        `【支援不発】全滅により、付与されていた「${names}」は消滅した。`
      );
    }
    for (const q of mission.quests) {
      if (!hasActivePenaltyContract(q)) continue;
      const amt = q.penaltyAmount ?? 0;
      if (isQuestPenaltyWaived(q)) {
        detailLines.push(
          `【免責契約】「${q.title}」の違約金（ギルド ${amt}G）を回避した。`
        );
      } else {
        guildPenaltyGold += amt;
        detailLines.push(
          `【違約金発生】「${q.title}」の全滅によりギルドへ違約金 -${amt}G が課された。`
        );
      }
    }
  }

  return {
    wipedOut,
    salvageMaterials,
    guildPenaltyGold,
    earnedInnCover: false,
    resolution: {
      partyId: party.id,
      partyName: party.name,
      partyElement: party.element,
      memberCount: party.memberCount,
      quests: mission.quests,
      totalDays: mission.totalDays,
      combinedDifficulty: mission.combinedDifficulty,
      matchedElementsCount: mission.matchedElementsCount,
      partyLevelBefore,
      partyLevelAfter: party.level,
      leveledUp: party.level > partyLevelBefore,
      outcome,
      successRateUsed: mission.successRate,
      goldEarned,
      prosperityEarned,
      materialsEarned,
      reputationDelta,
      threatDelta,
      expEarned,
      injuryDaysInflicted,
      fatigueDelta,
      moraleDelta,
      bondDelta,
      satisfactionDelta,
      detailLines,
      failureSeverity,
      lostEquipmentName,
      lostEquipmentSlotLabel,
      archetypeDeltaPct,
      archetypeLabel,
      sanctuaryWardSaved,
    },
  };
}
