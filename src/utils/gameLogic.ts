import {
  DAILY_HAND_SIZE,
  getExpForNextLevel,
  getGrowthMultiplierForMembers,
  getMaxPatienceForMembers,
  getRequiredReputationForLevel,
  PARTY_TEMPLATES,
  QUEST_CATEGORY_META,
  QUEST_POOL,
  QuestTemplate,
  RECEPTIONIST_DIARY_LOGS,
  TOWN_STAGES,
  TownStageInfo,
} from '../data/guildData';
import {
  AdventurerParty,
  DayReport,
  DispatchOutcome,
  ElementType,
  OngoingMissionUpdate,
  PartyIdleUpdate,
  Quest,
  QuestCategory,
  QuestResolution,
  ReputationDepartureUpdate,
  RiskAssessment,
  ScoutCandidate,
  TownDevelopment,
} from '../types/game';

export function getTownStage(townLevel: number): TownStageInfo {
  const clamped = Math.max(1, Math.min(TOWN_STAGES.length, townLevel));
  return TOWN_STAGES[clamped - 1];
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

export function getThreatStage(threat: number): {
  label: string;
  colorClass: string;
  dailyRepPenalty: number;
  goldDeductionRate: number;
} {
  if (threat >= 75) {
    return {
      label: '危機的状況',
      colorClass: 'text-rose-400',
      dailyRepPenalty: 6,
      goldDeductionRate: 0.3,
    };
  }
  if (threat >= 50) {
    return {
      label: '治安悪化',
      colorClass: 'text-orange-300',
      dailyRepPenalty: 3,
      goldDeductionRate: 0.15,
    };
  }
  if (threat >= 25) {
    return {
      label: 'やや不穏',
      colorClass: 'text-amber-300',
      dailyRepPenalty: 0,
      goldDeductionRate: 0,
    };
  }
  return {
    label: '平穏',
    colorClass: 'text-emerald-300',
    dailyRepPenalty: 0,
    goldDeductionRate: 0,
  };
}

export function getDismissSeveranceCost(party: AdventurerParty): number {
  return 20 + party.level * 10;
}

export function getTroubleValues(difficulty: number): {
  troubleThreatValue: number;
  hushCost: number;
} {
  return {
    troubleThreatValue: 10 + difficulty * 4,
    hushCost: 65 + difficulty * 15,
  };
}

const PERSISTENT_QUEST_CHANCE = 0.05;

const ELEMENT_KEYS: ElementType[] = [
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
  light: 0,
  dark: 0,
};

export function getTotalProsperity(dev: TownDevelopment): number {
  return (
    dev.fire +
    dev.water +
    dev.wind +
    dev.earth +
    dev.light +
    dev.dark
  );
}

export function getQuestCategoryWeights(dev: TownDevelopment): {
  weights: Record<QuestCategory, number>;
  sharesPct: Record<QuestCategory, number>;
} {
  const total = getTotalProsperity(dev);
  const avg = total / ELEMENT_KEYS.length;
  const scale = Math.max(45, total * 0.28 + 45);

  const calcWeight = (sectorVal: number) =>
    Math.max(0.22, Math.min(1.9, 1 - (sectorVal - avg) / scale));

  const weights: Record<QuestCategory, number> = {
    fire: calcWeight(dev.fire),
    water: calcWeight(dev.water),
    wind: calcWeight(dev.wind),
    earth: calcWeight(dev.earth),
    light: calcWeight(dev.light),
    dark: calcWeight(dev.dark),
  };

  const sum = ELEMENT_KEYS.reduce((acc, key) => acc + weights[key], 0);
  const rawEntries = ELEMENT_KEYS.map((key) => {
    const exact = (weights[key] / sum) * 100;
    const floored = Math.floor(exact);
    return { key, floored, remainder: exact - floored };
  });

  const baseSum = rawEntries.reduce((acc, e) => acc + e.floored, 0);
  let remaining = 100 - baseSum;
  const byRemainder = [...rawEntries].sort((a, b) => b.remainder - a.remainder);
  const adjusted = new Map<ElementType, number>(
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

export function getTroubleChanceForDevelopment(
  currentThreat: number,
  dev: TownDevelopment
): number {
  const base = currentThreat >= 50 ? 0.3 : 0.2;
  const avg = getTotalProsperity(dev) / ELEMENT_KEYS.length;
  const securityLead = Math.max(0, dev.dark - avg);
  return Math.max(0.06, base - securityLead * 0.0025);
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
}

export function drawSingleQuest(
  day: number,
  townLevel: number,
  excludeTitles: Set<string>,
  options: DrawQuestOptions = {}
): Quest {
  const {
    allowPersistent = true,
    allowTrouble = true,
    currentThreat = 0,
    development = INITIAL_TOWN_DEVELOPMENT,
  } = options;
  const stage = getTownStage(townLevel);
  const maxDiff = stage.maxQuestDifficulty;
  const minDiff = townLevel >= 4 ? 2 : 1;

  let eligible = QUEST_POOL.filter(
    (q) =>
      q.difficulty >= minDiff &&
      q.difficulty <= maxDiff &&
      !excludeTitles.has(q.title)
  );

  if (eligible.length === 0) {
    eligible = QUEST_POOL.filter(
      (q) => q.difficulty >= minDiff && q.difficulty <= maxDiff
    );
  }

  const pick = pickWeightedQuestTemplate(eligible, development);
  const isPersistent =
    allowPersistent && Math.random() < PERSISTENT_QUEST_CHANCE;
  const troubleChance = getTroubleChanceForDevelopment(currentThreat, development) + 0.02;
  const isTrouble =
    !isPersistent && allowTrouble && Math.random() < troubleChance;
  const troubleMeta = isTrouble
    ? getTroubleValues(pick.difficulty)
    : undefined;

  return {
    ...pick,
    isPersistent,
    isTrouble,
    troubleThreatValue: troubleMeta?.troubleThreatValue,
    hushCost: troubleMeta?.hushCost,
    id: `quest-d${day}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
  };
}

export function generateDailyQuestHand(
  day: number,
  townLevel: number,
  activeParties: AdventurerParty[],
  carriedQuests: Quest[] = [],
  currentThreat = 0,
  development: TownDevelopment = INITIAL_TOWN_DEVELOPMENT
): Quest[] {
  const stage = getTownStage(townLevel);
  const maxDiff = stage.maxQuestDifficulty;
  const minDiff = townLevel >= 4 ? 2 : 1;

  const eligible = QUEST_POOL.filter(
    (q) => q.difficulty >= minDiff && q.difficulty <= maxDiff
  );

  const kept = carriedQuests.slice(0, DAILY_HAND_SIZE);
  const slotsNeeded = Math.max(0, DAILY_HAND_SIZE - kept.length);

  const selectedTemplates: typeof eligible = [];
  const usedTitles = new Set<string>(kept.map((q) => q.title));

  const readyParties = activeParties.filter((p) => p.condition === 'ready');
  const minPartyLv =
    readyParties.length > 0
      ? Math.min(...readyParties.map((p) => p.level))
      : 1;

  // Guarantee at least two safe/low-tier quests for combining
  const safePool = eligible.filter(
    (q) =>
      q.difficulty <= Math.min(maxDiff, minPartyLv) && !usedTitles.has(q.title)
  );
  for (let i = 0; i < 2; i += 1) {
    if (selectedTemplates.length >= slotsNeeded) break;
    const availSafe = safePool.filter((q) => !usedTitles.has(q.title));
    if (availSafe.length === 0) break;
    const pick = pickWeightedQuestTemplate(availSafe, development);
    selectedTemplates.push(pick);
    usedTitles.add(pick.title);
  }

  // Guarantee a multi-day quest if town maxDiff >= 2
  if (maxDiff >= 2 && selectedTemplates.length < slotsNeeded) {
    const multiDayPool = eligible.filter(
      (q) => q.durationDays > 1 && !usedTitles.has(q.title)
    );
    if (multiDayPool.length > 0) {
      const pick = pickWeightedQuestTemplate(multiDayPool, development);
      selectedTemplates.push(pick);
      usedTitles.add(pick.title);
    }
  }

  // Guarantee at least one top-tier quest
  const topTier = eligible.filter(
    (q) => q.difficulty === maxDiff && !usedTitles.has(q.title)
  );
  if (topTier.length > 0 && selectedTemplates.length < slotsNeeded) {
    const pick = pickWeightedQuestTemplate(topTier, development);
    selectedTemplates.push(pick);
    usedTitles.add(pick.title);
  }

  while (selectedTemplates.length < slotsNeeded) {
    const remainingPool = eligible.filter((q) => !usedTitles.has(q.title));
    const drawPool = remainingPool.length > 0 ? remainingPool : eligible;
    const pick = pickWeightedQuestTemplate(drawPool, development);
    selectedTemplates.push(pick);
    usedTitles.add(pick.title);
  }

  selectedTemplates.sort((a, b) => a.difficulty - b.difficulty);

  const troubleChance = getTroubleChanceForDevelopment(currentThreat, development);
  const newlyDrawn: Quest[] = selectedTemplates.map((tpl, idx) => {
    const isPersistent = Math.random() < PERSISTENT_QUEST_CHANCE;
    const isTrouble = !isPersistent && Math.random() < troubleChance;
    const troubleMeta = isTrouble
      ? getTroubleValues(tpl.difficulty)
      : undefined;
    return {
      ...tpl,
      isPersistent,
      isTrouble,
      troubleThreatValue: troubleMeta?.troubleThreatValue,
      hushCost: troubleMeta?.hushCost,
      id: `quest-d${day}-${idx}-${Math.random().toString(36).slice(2, 6)}`,
    };
  });

  // Ensure at least 1 town trouble quest appears from Day 2 onward so ignoring high-risk tasks stays meaningful
  if (
    day >= 2 &&
    newlyDrawn.length > 0 &&
    !newlyDrawn.some((q) => q.isTrouble)
  ) {
    const candidateIdx = newlyDrawn
      .map((q, i) => ({ q, i }))
      .reverse()
      .find((entry) => !entry.q.isPersistent)?.i;
    if (candidateIdx !== undefined) {
      const target = newlyDrawn[candidateIdx];
      const troubleMeta = getTroubleValues(target.difficulty);
      newlyDrawn[candidateIdx] = {
        ...target,
        isTrouble: true,
        troubleThreatValue: troubleMeta.troubleThreatValue,
        hushCost: troubleMeta.hushCost,
      };
    }
  }

  return [...kept, ...newlyDrawn];
}

export function evaluateSynthesizedQuests(
  quests: Quest[],
  party: AdventurerParty
): RiskAssessment {
  const questCount = quests.length;
  const combinedDifficulty = quests.reduce((sum, q) => sum + q.difficulty, 0);
  const maxBaseDays =
    questCount > 0 ? Math.max(...quests.map((q) => q.durationDays)) : 1;
  const totalDays =
    questCount > 0 ? maxBaseDays + Math.max(0, questCount - 1) : 1;

  const matchedElementsCount = quests.filter(
    (q) => q.weakness === party.element
  ).length;

  const diffGap = combinedDifficulty - party.level;

  let baseRate: number;
  if (diffGap <= -2) {
    baseRate = 97;
  } else if (diffGap === -1) {
    baseRate = 90;
  } else if (diffGap === 0) {
    baseRate = 76;
  } else if (diffGap === 1) {
    baseRate = 50;
  } else if (diffGap === 2) {
    baseRate = 25;
  } else if (diffGap === 3) {
    baseRate = 13;
  } else {
    baseRate = 6;
  }

  const elementRatio = questCount > 0 ? matchedElementsCount / questCount : 0;
  const elementBonus = Math.round(22 * elementRatio);
  const successRate = Math.max(5, Math.min(99, baseRate + elementBonus));

  let wipeoutChanceOnFail = 0;
  if (diffGap >= 2) {
    wipeoutChanceOnFail = diffGap === 2 ? 0.42 : diffGap === 3 ? 0.65 : 0.82;
    wipeoutChanceOnFail *= 1 - elementRatio * 0.45;
  } else if (diffGap === 1 && elementRatio < 0.5) {
    wipeoutChanceOnFail = 0.08;
  }

  const failRate = (100 - successRate) / 100;
  const wipeoutRiskPercent = Math.round(failRate * wipeoutChanceOnFail * 100);

  const batchBonus = questCount === 3 ? 1.2 : questCount === 2 ? 1.1 : 1.0;
  const totalGold = Math.round(
    quests.reduce((s, q) => s + q.rewardGold, 0) * batchBonus
  );
  const totalProsperity = Math.round(
    quests.reduce((s, q) => s + q.rewardProsperity, 0) * batchBonus
  );

  // Slower party growth curve, heavily penalizing safe low-difficulty stomps
  const baseExpSum = quests.reduce((s, q) => s + q.rewardExp, 0);
  const expGapFactor =
    diffGap <= -2 ? 0.18 : diffGap === -1 ? 0.42 : diffGap === 0 ? 0.9 : 1.35;
  const elementExpFactor = 1 + elementRatio * 0.25;
  const memberGrowthFactor = getGrowthMultiplierForMembers(party.memberCount);
  const estimatedExp = Math.round(
    baseExpSum * expGapFactor * elementExpFactor * memberGrowthFactor * batchBonus
  );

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
      adviceText:
        '合成難易度がパーティーLvを大きく上回っています。失敗時は全滅の危険があります。',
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
      adviceText:
        elementRatio >= 0.5
          ? '気質・得手が噛み合っており突破可能です。大きな成長と評判向上を見込めます。'
          : 'やや背伸びした合成難度です。失敗・負傷の恐れがあります。',
    };
  }

  if (diffGap === 0) {
    return {
      combinedDifficulty,
      totalDays,
      questCount,
      matchedElementsCount,
      successRate,
      wipeoutRiskPercent: 0,
      totalGold,
      totalProsperity,
      estimatedExp,
      tierLabel: elementRatio >= 0.5 ? '理想的な構成' : '適正水準',
      riskTag: 'safe',
      adviceText:
        elementRatio >= 0.5
          ? '難易度・性格ともに好条件です。堅実に評判と成果を伸ばせます。'
          : 'Lv相応の堅実な依頼構成です。',
    };
  }

  return {
    combinedDifficulty,
    totalDays,
    questCount,
    matchedElementsCount,
    successRate,
    wipeoutRiskPercent: 0,
    totalGold,
    totalProsperity,
    estimatedExp,
    tierLabel: '余裕あり（低成長）',
    riskTag: 'safe',
    adviceText:
      '安全に達成できますが、難度が低すぎるため経験値も評判の伸びも控えめです。',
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
  const maxPatience = getMaxPatienceForMembers(tpl.memberCount);
  const clampedLv = Math.max(1, Math.min(8, initialLevel));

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
    nextExp: getExpForNextLevel(clampedLv),
    requiredReputation: getRequiredReputationForLevel(clampedLv),
    element: tpl.element,
    emblemId: tpl.emblemId,
    trait: tpl.trait,
    condition: 'ready',
    recoveryDays: 0,
    activeMission: null,
    patienceDays: maxPatience,
    maxPatienceDays: maxPatience,
    completedQuests: 0,
  };
}

export function generateScoutCandidates(
  existingParties: AdventurerParty[],
  reputation: number
): ScoutCandidate[] {
  let repBaseLv = 1;
  if (reputation >= 82) repBaseLv = 5;
  else if (reputation >= 65) repBaseLv = 4;
  else if (reputation >= 45) repBaseLv = 3;
  else if (reputation >= 25) repBaseLv = 2;

  const slotConfigs =
    repBaseLv === 1
      ? [
          { lv: 1, tierLabel: '駆け出し', costBase: 45, costPerLv: 0 },
          { lv: 1, tierLabel: '駆け出し', costBase: 55, costPerLv: 0 },
          { lv: 2, tierLabel: '有望株', costBase: 40, costPerLv: 40 },
          { lv: 2, tierLabel: '熟練寄り', costBase: 55, costPerLv: 42 },
        ]
      : [
          {
            lv: Math.max(1, repBaseLv - 1),
            tierLabel: '若手枠',
            costBase: 45,
            costPerLv: 22,
          },
          {
            lv: repBaseLv,
            tierLabel: '中堅枠',
            costBase: 60,
            costPerLv: 36,
          },
          {
            lv: repBaseLv,
            tierLabel: '実力派',
            costBase: 70,
            costPerLv: 38,
          },
          {
            lv: Math.min(6, repBaseLv + 1),
            tierLabel: '精鋭枠',
            costBase: 90,
            costPerLv: 52,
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
      cfg.costBase + cfg.lv * cfg.costPerLv + (party.memberCount - 2) * 5;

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

export function resolveDayDispatches(
  day: number,
  deskQuests: Quest[],
  partyAssignments: Record<string, Quest[]>,
  parties: AdventurerParty[],
  currentDevelopment: TownDevelopment,
  currentTownLevel: number,
  currentReputation: number,
  currentThreat: number
): {
  updatedParties: AdventurerParty[];
  nextDevelopment: TownDevelopment;
  nextProsperity: number;
  nextTownLevel: number;
  nextReputation: number;
  nextThreat: number;
  report: DayReport;
} {
  const workingParties: AdventurerParty[] = parties.map((p) => ({ ...p }));
  const resolutions: QuestResolution[] = [];
  const ongoingMissions: OngoingMissionUpdate[] = [];
  const idleUpdates: PartyIdleUpdate[] = [];
  const lostPartyIds = new Set<string>();
  const returnedPersistentQuests: Quest[] = [];

  let grossGoldEarned = 0;
  let totalProsperityGain = 0;
  const developmentDeltas: TownDevelopment = {
    fire: 0,
    water: 0,
    wind: 0,
    earth: 0,
    light: 0,
    dark: 0,
  };
  let totalReputationDelta = 0;
  let totalThreatDelta = 0;
  let troubleResolvedCount = 0;
  let dispatchedOrOngoingCount = 0;
  let readyBeforeCount = 0;

  const reputationNotes: string[] = [];
  const threatNotes: string[] = [];

  const recordMissionDevelopment = (quests: Quest[], prosperityEarned: number) => {
    const gain = Math.max(0, prosperityEarned);
    if (gain === 0 || quests.length === 0) return;
    const baseTotal = quests.reduce((s, q) => s + Math.max(1, q.rewardProsperity), 0);
    let distributed = 0;
    quests.forEach((q, idx) => {
      const sector = QUEST_CATEGORY_META[q.category].sector;
      const portion =
        idx === quests.length - 1
          ? gain - distributed
          : Math.round((gain * Math.max(1, q.rewardProsperity)) / baseTotal);
      developmentDeltas[sector] += Math.max(0, portion);
      distributed += Math.max(0, portion);
    });
  };

  for (const party of workingParties) {
    // 1. Injured party rests
    if (party.condition === 'injured') {
      const nextDays = Math.max(0, party.recoveryDays - 1);
      party.recoveryDays = nextDays;
      party.condition = nextDays === 0 ? 'ready' : 'injured';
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

      // Final day of multi-day mission -> resolve
      const resolved = finishMissionForParty(party, mission);
      grossGoldEarned += resolved.resolution.goldEarned;
      totalProsperityGain += Math.max(0, resolved.resolution.prosperityEarned);
      recordMissionDevelopment(mission.quests, resolved.resolution.prosperityEarned);
      totalReputationDelta += resolved.resolution.reputationDelta;
      totalThreatDelta += resolved.resolution.threatDelta;
      if (
        resolved.resolution.outcome === 'great_success' ||
        resolved.resolution.outcome === 'success'
      ) {
        troubleResolvedCount += mission.quests.filter((q) => q.isTrouble).length;
      }
      if (resolved.wipedOut) {
        lostPartyIds.add(party.id);
      }
      if (
        resolved.resolution.outcome === 'failure' ||
        resolved.resolution.outcome === 'wiped_out'
      ) {
        for (const q of mission.quests) {
          if (q.isPersistent) returnedPersistentQuests.push(q);
        }
      }
      party.activeMission = null;
      resolutions.push(resolved.resolution);
      continue;
    }

    // 3. Ready party at the start of the day
    readyBeforeCount += 1;
    const assignedQuests = partyAssignments[party.id] ?? [];

    if (assignedQuests.length === 0) {
      const before = party.patienceDays;
      const after = Math.max(0, before - 1);
      party.patienceDays = after;
      const departed = after === 0;
      if (departed) {
        lostPartyIds.add(party.id);
        totalReputationDelta -= 6;
        reputationNotes.push(`${party.name}の離脱（仕事不足） -6`);
      }
      idleUpdates.push({
        partyId: party.id,
        partyName: party.name,
        patienceBefore: before,
        patienceAfter: after,
        departed,
      });
      continue;
    }

    dispatchedOrOngoingCount += 1;
    const assessment = evaluateSynthesizedQuests(assignedQuests, party);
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
      const resolved = finishMissionForParty(party, missionData);
      grossGoldEarned += resolved.resolution.goldEarned;
      totalProsperityGain += Math.max(0, resolved.resolution.prosperityEarned);
      recordMissionDevelopment(assignedQuests, resolved.resolution.prosperityEarned);
      totalReputationDelta += resolved.resolution.reputationDelta;
      totalThreatDelta += resolved.resolution.threatDelta;
      if (
        resolved.resolution.outcome === 'great_success' ||
        resolved.resolution.outcome === 'success'
      ) {
        troubleResolvedCount += assignedQuests.filter((q) => q.isTrouble).length;
      }
      if (resolved.wipedOut) {
        lostPartyIds.add(party.id);
      }
      if (
        resolved.resolution.outcome === 'failure' ||
        resolved.resolution.outcome === 'wiped_out'
      ) {
        for (const q of assignedQuests) {
          if (q.isPersistent) returnedPersistentQuests.push(q);
        }
      }
      resolutions.push(resolved.resolution);
    }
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

  // Idle guild penalty -> hurts Reputation (not irreversible Town Prosperity!)
  const unrestReputationPenalty =
    dispatchedOrOngoingCount === 0 && readyBeforeCount > 0 ? 8 : 0;
  if (unrestReputationPenalty > 0) {
    totalReputationDelta -= unrestReputationPenalty;
    reputationNotes.push(`全軍未派遣 -${unrestReputationPenalty}`);
  }

  // Ignored town trouble quests left on the desk increase Threat
  const ignoredTroubles = deskQuests.filter((q) => q.isTrouble);
  const troubleIgnoredCount = ignoredTroubles.length;
  const ignoredThreatDelta = ignoredTroubles.reduce(
    (sum, q) => sum + (q.troubleThreatValue ?? 14),
    0
  );
  if (ignoredThreatDelta > 0) {
    totalThreatDelta += ignoredThreatDelta;
    threatNotes.push(
      `厄介ごと ${troubleIgnoredCount}件の放置 +${ignoredThreatDelta}%`
    );
  }

  const nextThreat = Math.max(0, Math.min(100, currentThreat + totalThreatDelta));
  const threatStageAfter = getThreatStage(nextThreat);

  if (threatStageAfter.dailyRepPenalty > 0) {
    totalReputationDelta -= threatStageAfter.dailyRepPenalty;
    reputationNotes.push(
      `${threatStageAfter.label}による評判低下 -${threatStageAfter.dailyRepPenalty}`
    );
  }

  const securityDeductionGold =
    grossGoldEarned > 0 && threatStageAfter.goldDeductionRate > 0
      ? Math.round(grossGoldEarned * threatStageAfter.goldDeductionRate)
      : 0;
  const totalGoldDelta = grossGoldEarned - securityDeductionGold;

  const nextReputation = Math.max(
    0,
    Math.min(100, currentReputation + totalReputationDelta)
  );

  // Check if any non-expedition party leaves due to guild reputation falling below their requirement
  const survivingAfterMissions = workingParties.filter(
    (p) => !lostPartyIds.has(p.id)
  );
  const reputationDepartures: ReputationDepartureUpdate[] = [];
  const reputationDepartedIds = new Set<string>();

  for (const party of survivingAfterMissions) {
    if (party.condition === 'on_mission') continue;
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
      }
    }
  }

  const updatedParties = survivingAfterMissions.filter(
    (p) => !reputationDepartedIds.has(p.id)
  );

  // Town Prosperity is strictly irreversible (only goes up!)
  const nextDevelopment: TownDevelopment = {
    fire: currentDevelopment.fire + developmentDeltas.fire,
    water: currentDevelopment.water + developmentDeltas.water,
    wind: currentDevelopment.wind + developmentDeltas.wind,
    earth: currentDevelopment.earth + developmentDeltas.earth,
    light: currentDevelopment.light + developmentDeltas.light,
    dark: currentDevelopment.dark + developmentDeltas.dark,
  };
  const nextProsperity = getTotalProsperity(nextDevelopment);
  const nextTownLevel = Math.max(
    currentTownLevel,
    getTownLevelFromProsperity(nextProsperity)
  );
  const freeTicketsGained = Math.max(0, nextTownLevel - currentTownLevel);

  const carriedFromDeskCount = deskQuests.filter((q) => q.isPersistent).length;
  const discardedDeskCount = deskQuests.length - carriedFromDeskCount;
  const carriedPersistentCount =
    carriedFromDeskCount + returnedPersistentQuests.length;

  const receptionistNote =
    RECEPTIONIST_DIARY_LOGS[
      Math.floor(Math.random() * RECEPTIONIST_DIARY_LOGS.length)
    ];

  return {
    updatedParties,
    nextDevelopment,
    nextProsperity,
    nextTownLevel,
    nextReputation,
    nextThreat,
    report: {
      day,
      receptionistNote,
      resolutions,
      ongoingMissions,
      idleUpdates,
      reputationDepartures,
      discardedDeskCount,
      carriedPersistentCount,
      returnedPersistentQuests,
      troubleIgnoredCount,
      troubleResolvedCount,
      unrestReputationPenalty,
      securityDeductionGold,
      townLevelBefore: currentTownLevel,
      townLevelAfter: nextTownLevel,
      freeTicketsGained,
      reputationBefore: currentReputation,
      reputationAfter: nextReputation,
      reputationDelta: nextReputation - currentReputation,
      reputationNotes,
      threatBefore: currentThreat,
      threatAfter: nextThreat,
      threatDelta: nextThreat - currentThreat,
      threatNotes,
      totalGoldDelta,
      totalProsperityDelta: Math.max(0, totalProsperityGain),
      developmentDeltas,
    },
  };
}

function finishMissionForParty(
  party: AdventurerParty,
  mission: NonNullable<AdventurerParty['activeMission']>
): { resolution: QuestResolution; wipedOut: boolean } {
  const diffGap = mission.combinedDifficulty - party.level;
  const elementRatio =
    mission.quests.length > 0
      ? mission.matchedElementsCount / mission.quests.length
      : 0;

  const roll = Math.random() * 100;
  let outcome: DispatchOutcome;

  if (roll <= mission.successRate) {
    if (roll <= mission.successRate * 0.32 && diffGap >= 0) {
      outcome = 'great_success';
    } else {
      outcome = 'success';
    }
  } else {
    let wipeoutChanceOnFail = 0;
    if (diffGap >= 2) {
      wipeoutChanceOnFail = diffGap === 2 ? 0.42 : diffGap === 3 ? 0.65 : 0.82;
      wipeoutChanceOnFail *= 1 - elementRatio * 0.45;
    } else if (diffGap === 1 && elementRatio < 0.5) {
      wipeoutChanceOnFail = 0.08;
    }
    outcome = Math.random() < wipeoutChanceOnFail ? 'wiped_out' : 'failure';
  }

  const partyLevelBefore = party.level;
  let goldEarned = 0;
  let prosperityEarned = 0;
  let reputationDelta = 0;
  let threatDelta = 0;
  let expEarned = 0;
  let injuryDaysInflicted = 0;
  let patienceRecovered = false;
  let wipedOut = false;
  const detailLines: string[] = [];

  const troubleQuests = mission.quests.filter((q) => q.isTrouble);
  const persistentQuests = mission.quests.filter((q) => q.isPersistent);

  if (outcome === 'great_success' || outcome === 'success') {
    const mult = outcome === 'great_success' ? 1.3 : 1.0;
    goldEarned = Math.round(mission.totalGold * mult);
    prosperityEarned = Math.round(mission.totalProsperity * mult);
    expEarned = Math.round(mission.estimatedExp * mult);

    if (outcome === 'great_success') {
      reputationDelta +=
        diffGap <= -2 ? 3 : 4 + Math.max(0, diffGap + 1) * 2;
    } else {
      reputationDelta += diffGap <= -2 ? 1 : 2 + Math.max(0, diffGap + 1);
    }

    if (troubleQuests.length > 0) {
      reputationDelta += troubleQuests.length * 4;
      threatDelta -= troubleQuests.reduce(
        (sum, q) => sum + (q.troubleThreatValue ?? 14),
        0
      );
    }
    if (persistentQuests.length > 0) {
      reputationDelta += persistentQuests.length * 3;
    }

    party.exp += expEarned;
    party.completedQuests += mission.quests.length;
    party.condition = 'ready';
    while (party.exp >= party.nextExp && party.level < 8) {
      party.exp -= party.nextExp;
      party.level += 1;
      party.nextExp = getExpForNextLevel(party.level);
      party.requiredReputation = Math.max(
        party.requiredReputation,
        getRequiredReputationForLevel(party.level)
      );
    }

    party.patienceDays = party.maxPatienceDays;
    patienceRecovered = true;

    for (const q of mission.quests) {
      detailLines.push(`【${q.title}】${pickRandomLine(q.successLogs)}`);
    }
  } else if (outcome === 'failure') {
    expEarned = Math.round(mission.estimatedExp * 0.2);
    party.exp += expEarned;
    while (party.exp >= party.nextExp && party.level < 8) {
      party.exp -= party.nextExp;
      party.level += 1;
      party.nextExp = getExpForNextLevel(party.level);
      party.requiredReputation = Math.max(
        party.requiredReputation,
        getRequiredReputationForLevel(party.level)
      );
    }
    injuryDaysInflicted = diffGap >= 2 ? 2 : 1;
    party.condition = 'injured';
    party.recoveryDays = injuryDaysInflicted;
    prosperityEarned = 0;
    reputationDelta -= 5 + Math.max(0, mission.quests.length - 1) * 2;
    if (troubleQuests.length > 0) {
      threatDelta += troubleQuests.reduce(
        (sum, q) => sum + (q.troubleThreatValue ?? 14),
        0
      );
    }

    for (const q of mission.quests) {
      detailLines.push(`【${q.title}】${pickRandomLine(q.failureLogs)}`);
    }
  } else {
    wipedOut = true;
    prosperityEarned = 0;
    reputationDelta -= 14;
    if (troubleQuests.length > 0) {
      threatDelta += troubleQuests.reduce(
        (sum, q) => sum + (q.troubleThreatValue ?? 14),
        0
      );
    }
    const leadQuest = mission.quests[0];
    detailLines.push(
      leadQuest
        ? `【${leadQuest.title}】${pickRandomLine(leadQuest.failureLogs)} その後、部隊の消息が途絶えた。`
        : '無謀な合成難度に飲まれ、パーティーは帰還しませんでした。'
    );
  }

  return {
    wipedOut,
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
      reputationDelta,
      threatDelta,
      expEarned,
      injuryDaysInflicted,
      patienceRecovered,
      detailLines,
    },
  };
}
