import {
  createStarterParties,
  getRequiredReputationForLevel,
  QUEST_CATEGORY_META,
  TOWN_RANK_UP_PROSPERITY_BONUS,
  TOWN_STAGES,
} from '../src/data/guildData';
import {
  addProsperityToDevelopment,
  autoAssignQuests,
  evaluateBossAssault,
  evaluateSiegeWeek,
  evaluateSynthesizedQuests,
  generateDailyQuestHand,
  generateScoutCandidates,
  getDismissSeveranceCost,
  getHealInjuryCost,
  getSectorInvestCost,
  getSiegeRemainingWeeks,
  getTotalProsperity,
  getTownLevelFromProsperity,
  getTownStage,
  INITIAL_TOWN_DEVELOPMENT,
  isSiegeQuest,
  resolveDayDispatches,
  resolveNextScenarioQuestForDay,
} from '../src/utils/gameLogic';
import {
  AdventurerParty,
  DevelopmentSector,
  Quest,
  ScenarioRoute,
  ScoutCandidate,
  TownDevelopment,
} from '../src/types/game';

type Policy = 'synth65' | 'safe90' | 'single' | 'neglect' | 'auto80';

interface RunResult {
  townLevelDays: Record<number, number | null>;
  campaignClearDay: number | null;
  scenarioRoute: ScenarioRoute | null;
  maxPartyLevelReached: number;
  heroPartyMaxLevel: number;
  maxPartyLevelAtBoss: number;
  avgAssignedSuccessRate: number;
  avgQuestsPerReadyParty: number;
  replacementsDone: number;
  siegeAssignedCount: number;
  siegeCompletedCount: number;
  siegeFailedCount: number;
  endedEarly: boolean;
  endedBankrupt: boolean;
  endedCollapsed: boolean;
  reachedTown5: boolean;
  lastDay: number;
}

interface SimulationState {
  day: number;
  gold: number;
  development: TownDevelopment;
  sectorInvestCounts: TownDevelopment;
  townLevel: number;
  highestTownLevel: number;
  reputation: number;
  threat: number;
  freeTickets: number;
  parties: AdventurerParty[];
  carriedPersistent: Quest[];
  scenarioQuest: Quest | null;
  completedScenarioKeys: string[];
  scenarioRoute: ScenarioRoute | null;
  cooldowns: Record<string, number>;
  replacementsDone: number;
  nextPrereqEligibleWeek: number;
  nextBossEligibleWeek: number;
}

const MAX_DAYS = 80;
const SECTORS: DevelopmentSector[] = [
  'fire',
  'water',
  'wind',
  'earth',
];

function combinations<T>(items: T[], size: number): T[][] {
  if (size === 0) return [[]];
  if (items.length < size) return [];
  const result: T[][] = [];
  const current: T[] = [];
  const walk = (start: number) => {
    if (current.length === size) {
      result.push([...current]);
      return;
    }
    const remaining = size - current.length;
    for (let i = start; i <= items.length - remaining; i += 1) {
      current.push(items[i]);
      walk(i + 1);
      current.pop();
    }
  };
  walk(0);
  return result;
}

interface BundleCandidate {
  partyId: string;
  quests: Quest[];
  score: number;
  successRate: number;
  questCount: number;
}

function assignQuests(
  parties: AdventurerParty[],
  hand: Quest[],
  policy: Policy,
  forcedFocusSector?: DevelopmentSector
): {
  assignments: Record<string, Quest[]>;
  successRates: number[];
  bundleSizes: number[];
} {
  const readyParties = parties.filter((p) => p.condition === 'ready');
  const assignments: Record<string, Quest[]> = {};
  const usedQuestIds = new Set<string>();
  const successRates: number[] = [];
  const bundleSizes: number[] = [];

  if (readyParties.length === 0 || hand.length === 0) {
    return { assignments, successRates, bundleSizes };
  }

  const canCompleteSiegeInTime = (party: AdventurerParty, quest: Quest) => {
    const remaining = getSiegeRemainingWeeks(quest);
    let simQuest: Quest = { ...quest };
    for (let w = 0; w < remaining; w += 1) {
      const ev = evaluateSiegeWeek(party, simQuest);
      if (ev.willWipeout) return false;
      if (ev.willComplete) return true;
      if (ev.willRetreat) return false;
      simQuest = {
        ...simQuest,
        siegeProgress: ev.progressAfter,
        siegeWeeksElapsed: ev.weeksElapsedAfter,
      };
    }
    return false;
  };

  const assignSiegeQuests = () => {
    const siegeQuests = hand
      .filter((q) => isSiegeQuest(q) && !usedQuestIds.has(q.id))
      .sort((a, b) => getSiegeRemainingWeeks(a) - getSiegeRemainingWeeks(b));
    for (const sQuest of siegeQuests) {
      const eligibleParties = readyParties.filter(
        (p) =>
          !assignments[p.id] &&
          (!sQuest.designatedPartyId || sQuest.designatedPartyId === p.id)
      );
      let bestParty: AdventurerParty | null = null;
      let bestScore = -Infinity;
      for (const p of eligibleParties) {
        if (!canCompleteSiegeInTime(p, sQuest)) continue;
        const siegeEval = evaluateSiegeWeek(p, sQuest);
        if (siegeEval.willWipeout || siegeEval.willRetreat) continue;
        const score =
          siegeEval.progressGain + (siegeEval.willComplete ? 1000 : 0);
        if (score > bestScore) {
          bestScore = score;
          bestParty = p;
        }
      }
      if (!bestParty) continue;
      assignments[bestParty.id] = [sQuest];
      usedQuestIds.add(sQuest.id);
      bundleSizes.push(1);
    }
  };

  if (policy === 'auto80') {
    const auto = autoAssignQuests(parties, hand, {}, 80);
    for (const party of readyParties) {
      const list = auto.nextAssignments[party.id];
      if (!list || list.length === 0) continue;
      assignments[party.id] = list;
      for (const q of list) usedQuestIds.add(q.id);
      const evalRes = evaluateSynthesizedQuests(list, party);
      successRates.push(evalRes.successRate);
      bundleSizes.push(list.length);
    }
    assignSiegeQuests();
    return { assignments, successRates, bundleSizes };
  }

  // 2. Build candidate bundles for ready parties (prerequisite scenario missions + normal desk quests)
  const remainingParties = readyParties.filter((p) => !assignments[p.id]);
  const remainingHand = hand.filter(
    (q) =>
      !usedQuestIds.has(q.id) &&
      !q.isBoss &&
      !isSiegeQuest(q) &&
      !(
        policy === 'neglect' &&
        (q.isTrouble ||
          (!q.isScenario && q.isPersistent && q.persistenceKind === 'escalating'))
      )
  );
  const candidates: BundleCandidate[] = [];
  const maxBundle = policy === 'single' ? 1 : 3;
  const minRate = policy === 'synth65' ? 56 : 90;

  for (const party of remainingParties) {
    const partyAllowedHand = remainingHand.filter(
      (q) => !q.designatedPartyId || q.designatedPartyId === party.id
    );
    for (let size = 1; size <= maxBundle; size += 1) {
      for (const bundle of combinations(partyAllowedHand, size)) {
        const assessment = evaluateSynthesizedQuests(bundle, party);
        if (assessment.successRate < minRate) continue;
        if (assessment.wipeoutRiskPercent > 0) continue;

        const hasScenario = bundle.some((q) => q.isScenario);
        const hasTrouble = bundle.some((q) => q.isTrouble);
        const hasEscalating = bundle.some(
          (q) => !q.isScenario && q.isPersistent && q.persistenceKind === 'escalating'
        );
        const eff = assessment.totalProsperity / assessment.totalDays;
        const expPerDay = assessment.estimatedExp / assessment.totalDays;

        // Under synth65, prefer 2-3 quest bundles right around 60-75% success
        let policyBonus = 0;
        if (policy === 'synth65') {
          if (size >= 2) policyBonus += 350 + size * 80;
          if (assessment.successRate >= 56 && assessment.successRate <= 78) {
            policyBonus += 450 - Math.abs(assessment.successRate - 66) * 8;
          }
        } else if (policy === 'safe90' || policy === 'neglect') {
          if (size >= 2) policyBonus += 60;
        }

        const focusSectorBonus = forcedFocusSector
          ? bundle.reduce(
              (sum, q) =>
                sum +
                (QUEST_CATEGORY_META[q.category].sector === forcedFocusSector
                  ? 700
                  : 0),
              0
            )
          : 0;

        const priorityBonus =
          policy === 'neglect'
            ? hasScenario
              ? 500
              : 0
            : (hasScenario ? 500 : 0) +
              (hasEscalating ? 160 : 0) +
              (hasTrouble ? 120 : 0);

        const score =
          priorityBonus +
          focusSectorBonus +
          policyBonus +
          eff * 1.1 +
          expPerDay * 0.35;

        candidates.push({
          partyId: party.id,
          quests: bundle,
          score,
          successRate: assessment.successRate,
          questCount: size,
        });
      }
    }
  }

  // Assign lower-level parties first among tied scores so they don't get starved of low-diff quests
  const partyLvMap = new Map(remainingParties.map((p) => [p.id, p.level]));
  candidates.sort((a, b) => {
    const lvA = partyLvMap.get(a.partyId) ?? 1;
    const lvB = partyLvMap.get(b.partyId) ?? 1;
    if (lvA !== lvB) return lvA - lvB;
    return b.score - a.score;
  });

  // Pass 1: give each party its best bundle (starting from lowest-Lv party)
  for (const party of [...remainingParties].sort((a, b) => a.level - b.level)) {
    const pick = candidates.find(
      (c) =>
        c.partyId === party.id &&
        !c.quests.some((q) => usedQuestIds.has(q.id))
    );
    if (!pick) continue;
    assignments[pick.partyId] = pick.quests;
    for (const q of pick.quests) usedQuestIds.add(q.id);
    successRates.push(pick.successRate);
    bundleSizes.push(pick.questCount);
  }

  // Fallback: if any ready party still has no quest and single quests remain, assign safest available
  for (const party of remainingParties) {
    if (assignments[party.id]) continue;
    const avail = remainingHand.filter(
      (q) =>
        !usedQuestIds.has(q.id) &&
        (!q.designatedPartyId || q.designatedPartyId === party.id)
    );
    if (avail.length === 0) continue;
    let bestQ: Quest | null = null;
    let bestScore = -1;
    for (const q of avail) {
      const a = evaluateSynthesizedQuests([q], party);
      const score = a.wipeoutRiskPercent === 0 ? a.successRate : a.successRate - 200;
      if (score > bestScore) {
        bestScore = score;
        bestQ = q;
      }
    }
    if (bestQ) {
      const a = evaluateSynthesizedQuests([bestQ], party);
      assignments[party.id] = [bestQ];
      usedQuestIds.add(bestQ.id);
      successRates.push(a.successRate);
      bundleSizes.push(1);
    }
  }

  assignSiegeQuests();
  return { assignments, successRates, bundleSizes };
}

function sortCandidates(candidates: ScoutCandidate[]): ScoutCandidate[] {
  return [...candidates].sort((a, b) => {
    if (b.party.level !== a.party.level) return b.party.level - a.party.level;
    if (b.party.memberCount !== a.party.memberCount) {
      return b.party.memberCount - a.party.memberCount;
    }
    return a.hireCost - b.hireCost;
  });
}

function tryHiringAndReplacing(state: SimulationState, allowReplace: boolean) {
  const cap = getTownStage(state.townLevel).partyCap;

  // 1. Immediately fill empty party slots using free ticket or gold
  let guard = 0;
  while (state.parties.length < cap && guard < 12) {
    guard += 1;
    const candidates = sortCandidates(
      generateScoutCandidates(state.parties, state.reputation, state.townLevel)
    );
    const useTicket = state.freeTickets > 0;
    const pick = candidates.find(
      (c) => useTicket || state.gold >= c.hireCost
    );
    if (!pick) break;
    if (useTicket) {
      state.freeTickets -= 1;
    } else {
      state.gold -= pick.hireCost;
    }
    state.parties = [...state.parties, pick.party];
  }

  if (!allowReplace || state.parties.length < cap) return;

  // 2. Replace lowest-level non-hero ready/injured party if a scout has >= +2 Lv (or +1 Lv when >= Lv.5) and affordable
  const replaceable = [...state.parties]
    .filter((p) => p.condition !== 'on_mission' && !p.isHeroParty)
    .sort((a, b) => a.level - b.level);

  if (replaceable.length === 0) return;

  const weakest = replaceable[0];
  const candidates = sortCandidates(
    generateScoutCandidates(state.parties, state.reputation, state.townLevel)
  );
  const topScout = candidates[0];
  if (!topScout) return;

  const minLvJump = topScout.party.level >= 5 ? 1 : 2;
  if (topScout.party.level < weakest.level + minLvJump) return;

  const severance = getDismissSeveranceCost(weakest);
  const totalCost = severance + topScout.hireCost;
  // Keep small gold buffer for injury healing
  if (state.gold < totalCost + getHealInjuryCost(state.townLevel)) return;

  // Ensure new party won't immediately depart from reputation
  if (state.reputation < getRequiredReputationForLevel(topScout.party.level)) {
    return;
  }

  state.gold -= totalCost;
  state.parties = state.parties
    .filter((p) => p.id !== weakest.id)
    .concat(topScout.party);
  state.carriedPersistent = state.carriedPersistent.filter(
    (q) => q.designatedPartyId !== weakest.id
  );
  state.replacementsDone += 1;
}

function tryHealingAndInvesting(
  state: SimulationState,
  policy: Policy,
  forcedFocusSector?: DevelopmentSector
) {
  const healCost = getHealInjuryCost(state.townLevel);
  // Heal injured parties when affordable so all parties stay active
  for (let i = 0; i < state.parties.length; i += 1) {
    const p = state.parties[i];
    if (p.condition === 'injured' && state.gold >= healCost + 40) {
      state.gold -= healCost;
      const nextRecovery = Math.max(0, p.recoveryDays - 1);
      state.parties[i] = {
        ...p,
        recoveryDays: nextRecovery,
        condition: nextRecovery === 0 ? 'ready' : 'injured',
      };
    }
  }

  if (policy === 'neglect') return;

  // Invest surplus gold: push leading (or forcedFocusSector) to 250+ before Ch.3 lock, otherwise bolster lagging sector
  if (state.townLevel < 5) {
    const sortedAsc = [...SECTORS].sort(
      (a, b) => state.development[a] - state.development[b]
    );
    const sortedDesc = [...SECTORS].sort(
      (a, b) => state.development[b] - state.development[a]
    );
    const maxVal = state.development[sortedDesc[0]];
    const targetSector =
      !state.scenarioRoute && forcedFocusSector
        ? forcedFocusSector
        : !state.scenarioRoute && maxVal < 350
          ? sortedDesc[0]
          : sortedAsc[0];
    const investCost = getSectorInvestCost(
      state.sectorInvestCounts[targetSector] ?? 0,
      state.townLevel
    );
    const minGoldReserve =
      !state.scenarioRoute && (forcedFocusSector || maxVal < 350)
        ? investCost + 25
        : Math.max(400, investCost * 2);
    if (state.gold >= minGoldReserve) {
      const nextStage = TOWN_STAGES.find((s) => s.level === state.townLevel + 1);
      const currentProsperity = getTotalProsperity(state.development);
      const gain = nextStage
        ? Math.max(
            25,
            Math.min(320, Math.round((nextStage.minProsperity - currentProsperity) * 0.05))
          )
        : 25;
      state.gold -= investCost;
      state.development = {
        ...state.development,
        [targetSector]: state.development[targetSector] + gain,
      };
      const newProsperity = getTotalProsperity(state.development);
      const newLv = Math.max(
        state.townLevel,
        getTownLevelFromProsperity(newProsperity)
      );
      if (newLv > state.townLevel) {
        let gainedTickets = 0;
        let gainedGold = 0;
        let gainedProsperity = 0;
        for (let lv = state.highestTownLevel + 1; lv <= newLv; lv += 1) {
          const prevS = getTownStage(lv - 1);
          const nextS = getTownStage(lv);
          if (nextS.partyCap > prevS.partyCap) gainedTickets += 1;
          gainedGold += nextS.rankUpGoldBonus;
          gainedProsperity += TOWN_RANK_UP_PROSPERITY_BONUS;
        }
        if (gainedProsperity > 0) {
          state.development = addProsperityToDevelopment(
            state.development,
            gainedProsperity
          );
        }
        state.gold += gainedGold;
        state.townLevel = newLv;
        state.highestTownLevel = Math.max(state.highestTownLevel, newLv);
        state.freeTickets += gainedTickets;
        state.sectorInvestCounts = { ...INITIAL_TOWN_DEVELOPMENT };
      } else {
        state.sectorInvestCounts = {
          ...state.sectorInvestCounts,
          [targetSector]: (state.sectorInvestCounts[targetSector] ?? 0) + 1,
        };
      }
    }
  }
}

function mulberry32(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function simulateSeededRun(
  policy: Policy,
  seed: number,
  forcedFocusSector?: DevelopmentSector
): RunResult {
  const originalRandom = Math.random;
  Math.random = mulberry32(seed);
  try {
    return simulateRun(policy, forcedFocusSector);
  } finally {
    Math.random = originalRandom;
  }
}

function simulateRun(
  policy: Policy,
  forcedFocusSector?: DevelopmentSector
): RunResult {
  const starterParties = createStarterParties();
  const initialDevelopment = forcedFocusSector
    ? { ...INITIAL_TOWN_DEVELOPMENT, [forcedFocusSector]: 40 }
    : { ...INITIAL_TOWN_DEVELOPMENT };
  const state: SimulationState = {
    day: 1,
    gold: 100,
    development: initialDevelopment,
    sectorInvestCounts: { ...INITIAL_TOWN_DEVELOPMENT },
    townLevel: 1,
    highestTownLevel: 1,
    reputation: 30,
    threat: 0,
    freeTickets: 0,
    parties: starterParties,
    carriedPersistent: [],
    scenarioQuest: resolveNextScenarioQuestForDay(
      1,
      1,
      starterParties,
      null,
      [],
      null,
      initialDevelopment,
      'main'
    ),
    completedScenarioKeys: [],
    scenarioRoute: null,
    cooldowns: {},
    replacementsDone: 0,
    nextPrereqEligibleWeek: 3,
    nextBossEligibleWeek: 1,
  };

  const townLevelDays: Record<number, number | null> = {
    2: null,
    3: null,
    4: null,
    5: null,
  };

  let campaignClearDay: number | null = null;
  let maxPartyLevelReached = 1;
  let heroPartyMaxLevel = 1;
  let maxPartyLevelAtBoss = 1;
  const allRates: number[] = [];
  const allBundleSizes: number[] = [];
  let siegeAssignedCount = 0;
  let siegeCompletedCount = 0;
  let siegeFailedCount = 0;
  let endedEarly = false;
  let endedBankrupt = false;
  let endedCollapsed = false;

  while (state.day <= MAX_DAYS) {
    tryHealingAndInvesting(
      state,
      policy,
      !state.scenarioRoute ? forcedFocusSector : undefined
    );
    tryHiringAndReplacing(state, policy !== 'single' && policy !== 'neglect');

    for (const p of state.parties) {
      if (p.level > maxPartyLevelReached) maxPartyLevelReached = p.level;
      if (p.isHeroParty && p.level > heroPartyMaxLevel) {
        heroPartyMaxLevel = p.level;
      }
    }

    const activeCooldownSet = new Set(
      Object.entries(state.cooldowns)
        .filter(([, untilDay]) => untilDay >= state.day)
        .map(([title]) => title)
    );
    const currentScenarioQuest = resolveNextScenarioQuestForDay(
      state.day,
      state.townLevel,
      state.parties,
      state.scenarioQuest,
      state.completedScenarioKeys,
      state.scenarioRoute,
      state.development,
      'main',
      state.nextPrereqEligibleWeek,
      state.nextBossEligibleWeek
    );
    const hasActiveBoss = Boolean(currentScenarioQuest?.isBoss);
    const hand = generateDailyQuestHand(
      state.day,
      state.townLevel,
      state.parties,
      state.carriedPersistent,
      state.threat,
      state.development,
      state.completedScenarioKeys,
      state.scenarioRoute,
      activeCooldownSet,
      hasActiveBoss,
      'main',
      state.reputation,
      state.nextPrereqEligibleWeek,
      state.nextBossEligibleWeek
    );

    let bossAssaultCommitted = false;
    let assignments: Record<string, Quest[]> = {};

    if (
      currentScenarioQuest?.isBoss &&
      policy !== 'neglect' &&
      policy !== 'auto80'
    ) {
      const bossEval = evaluateBossAssault(
        state.parties,
        currentScenarioQuest,
        state.townLevel
      );
      const boardStay = currentScenarioQuest.boardDaysStayed ?? 1;
      const minBossRate =
        policy === 'safe90'
          ? currentScenarioQuest.isFinalBoss
            ? 82
            : 78
          : currentScenarioQuest.isFinalBoss
            ? 72
            : 64;
      if (
        bossEval.readyCount > 0 &&
        ((bossEval.isFullForce && bossEval.successRate >= minBossRate) ||
          (boardStay >= 3 && bossEval.successRate >= 58))
      ) {
        bossAssaultCommitted = true;
        allRates.push(bossEval.successRate);
        allBundleSizes.push(bossEval.readyCount);
      }
    }

    if (!bossAssaultCommitted) {
      const assignedRes = assignQuests(
        state.parties,
        hand,
        policy,
        !state.scenarioRoute ? forcedFocusSector : undefined
      );
      assignments = assignedRes.assignments;
      allRates.push(...assignedRes.successRates);
      allBundleSizes.push(...assignedRes.bundleSizes);
    }

    const usedIds = new Set<string>();
    for (const list of Object.values(assignments)) {
      for (const q of list) {
        usedIds.add(q.id);
        if (isSiegeQuest(q)) siegeAssignedCount += 1;
      }
    }
    const deskQuests = hand.filter((q) => !usedIds.has(q.id));
    const scenarioAssignedToParty = Boolean(
      currentScenarioQuest && usedIds.has(currentScenarioQuest.id)
    );

    const result = resolveDayDispatches(
      state.day,
      deskQuests,
      assignments,
      state.parties,
      state.development,
      state.townLevel,
      state.reputation,
      state.threat,
      state.highestTownLevel,
      state.completedScenarioKeys,
      state.gold,
      state.scenarioRoute,
      {
        scenarioQuest: scenarioAssignedToParty ? null : currentScenarioQuest,
        bossAssaultCommitted,
        nextPrereqEligibleWeek: state.nextPrereqEligibleWeek,
        nextBossEligibleWeek: state.nextBossEligibleWeek,
      }
    );

    for (const su of result.report.siegeUpdates ?? []) {
      if (su.progressAfter >= 100) siegeCompletedCount += 1;
      else if (su.wipedOut || su.deadlineFailed) siegeFailedCount += 1;
    }
    state.scenarioQuest = result.nextScenarioQuest;
    state.nextPrereqEligibleWeek = result.nextPrereqEligibleWeek;
    state.nextBossEligibleWeek = result.nextBossEligibleWeek;

    state.parties = result.updatedParties;
    state.development = result.nextDevelopment;
    if (result.nextTownLevel > state.townLevel) {
      state.sectorInvestCounts = { ...INITIAL_TOWN_DEVELOPMENT };
    }
    state.townLevel = result.nextTownLevel;
    state.highestTownLevel = result.nextHighestTownLevel;
    state.reputation = result.nextReputation;
    state.threat = result.nextThreat;
    state.scenarioRoute = result.nextScenarioRoute;
    state.gold = Math.max(0, state.gold + result.report.totalGoldDelta);
    state.freeTickets += result.report.freeTicketsGained;
    if (result.newlyCompletedScenarioKeys.length > 0) {
      state.completedScenarioKeys = Array.from(
        new Set([
          ...state.completedScenarioKeys,
          ...result.newlyCompletedScenarioKeys,
        ])
      );
    }
    const nextCooldowns: Record<string, number> = {};
    for (const [t, untilDay] of Object.entries(state.cooldowns)) {
      if (untilDay >= state.day) nextCooldowns[t] = untilDay;
    }
    for (const title of result.newlyResolvedCooldownTitles) {
      nextCooldowns[title] = Math.max(nextCooldowns[title] ?? 0, state.day + 2);
    }
    state.cooldowns = nextCooldowns;

    for (const p of state.parties) {
      if (p.level > maxPartyLevelReached) maxPartyLevelReached = p.level;
      if (p.isHeroParty && p.level > heroPartyMaxLevel) {
        heroPartyMaxLevel = p.level;
      }
    }

    const carriedMap = new Map<string, Quest>();
    const carriedSource =
      result.report.updatedCarriedDeskQuests ??
      deskQuests.filter((q) => q.isPersistent || isSiegeQuest(q));
    for (const q of carriedSource) {
      carriedMap.set(q.id, q);
    }
    for (const q of result.report.returnedPersistentQuests) {
      carriedMap.set(q.id, q);
    }
    state.carriedPersistent = Array.from(carriedMap.values());

    for (const level of [2, 3, 4, 5]) {
      if (townLevelDays[level] === null && state.townLevel >= level) {
        townLevelDays[level] = state.day;
      }
    }

    if (result.report.finalBossDefeated) {
      campaignClearDay = state.day;
      maxPartyLevelAtBoss = Math.max(...state.parties.map((p) => p.level), 1);
      break;
    }

    if (
      state.parties.length === 0 ||
      result.report.bankrupt ||
      result.report.townCollapsed
    ) {
      endedEarly = true;
      endedBankrupt = Boolean(result.report.bankrupt);
      endedCollapsed = Boolean(result.report.townCollapsed);
      break;
    }

    state.day += 1;
  }

  return {
    townLevelDays,
    campaignClearDay,
    scenarioRoute: state.scenarioRoute,
    maxPartyLevelReached,
    heroPartyMaxLevel,
    maxPartyLevelAtBoss,
    avgAssignedSuccessRate:
      allRates.length > 0
        ? allRates.reduce((a, b) => a + b, 0) / allRates.length
        : 0,
    avgQuestsPerReadyParty:
      allBundleSizes.length > 0
        ? allBundleSizes.reduce((a, b) => a + b, 0) / allBundleSizes.length
        : 0,
    replacementsDone: state.replacementsDone,
    siegeAssignedCount,
    siegeCompletedCount,
    siegeFailedCount,
    endedEarly,
    endedBankrupt,
    endedCollapsed,
    reachedTown5: townLevelDays[5] !== null,
    lastDay: Math.min(state.day, MAX_DAYS),
  };
}

function quantile(sorted: number[], q: number): number {
  if (sorted.length === 0) return Number.NaN;
  const pos = (sorted.length - 1) * q;
  const base = Math.floor(pos);
  const rest = pos - base;
  if (sorted[base + 1] !== undefined) {
    return sorted[base] + rest * (sorted[base + 1] - sorted[base]);
  }
  return sorted[base];
}

function summarize(values: number[]) {
  const sorted = [...values].sort((a, b) => a - b);
  return {
    median: quantile(sorted, 0.5),
    p10: quantile(sorted, 0.1),
    p90: quantile(sorted, 0.9),
  };
}

function printSection(title: string, results: RunResult[]) {
  console.log(`\n=== ${title} (${results.length} runs) ===`);

  for (const level of [2, 3, 4, 5]) {
    const vals = results
      .map((r) => r.townLevelDays[level])
      .filter((v): v is number => v !== null);
    const unreached = results.length - vals.length;
    if (vals.length === 0) {
      console.log(`Town Lv${level}: unreached (${unreached}/${results.length})`);
      continue;
    }
    const s = summarize(vals);
    console.log(
      `Town Lv${level}: median ${s.median.toFixed(1)}d (p10 ${s.p10.toFixed(
        1
      )} / p90 ${s.p90.toFixed(1)}) unreached ${unreached}`
    );
  }

  const clearDays = results
    .map((r) => r.campaignClearDay)
    .filter((v): v is number => v !== null);
  const unclear = results.length - clearDays.length;
  if (clearDays.length > 0) {
    const cs = summarize(clearDays);
    console.log(
      `Campaign Clear (Final Boss): median ${cs.median.toFixed(1)}d (p10 ${cs.p10.toFixed(
        1
      )} / p90 ${cs.p90.toFixed(1)}) uncleared ${unclear}/${results.length}`
    );
  } else {
    console.log(`Campaign Clear: 0/${results.length} cleared`);
  }

  const maxLv = summarize(results.map((r) => r.maxPartyLevelReached));
  const heroLv = summarize(results.map((r) => r.heroPartyMaxLevel));
  const rate = summarize(results.map((r) => r.avgAssignedSuccessRate));
  const bundle = summarize(results.map((r) => r.avgQuestsPerReadyParty));
  const repCount = summarize(results.map((r) => r.replacementsDone));

  console.log(
    `Max Party Lv: median ${maxLv.median.toFixed(1)} (Hero Lv: median ${heroLv.median.toFixed(
      1
    )} / p90 ${heroLv.p90.toFixed(1)}) | Avg Rate: ${rate.median.toFixed(
      1
    )}% | Avg Quests/Party: ${bundle.median.toFixed(2)} | Replacements: ${repCount.median.toFixed(
      1
    )}`
  );
  console.log(
    `Ended early: ${results.filter((r) => r.endedEarly).length}/${results.length} (Bankrupt: ${
      results.filter((r) => r.endedBankrupt).length
    }/${results.length}, Collapsed: ${
      results.filter((r) => r.endedCollapsed).length
    }/${results.length})`
  );
  const avgSiegeAssigned =
    results.reduce((sum, r) => sum + r.siegeAssignedCount, 0) / results.length;
  const avgSiegeCompleted =
    results.reduce((sum, r) => sum + r.siegeCompletedCount, 0) / results.length;
  const avgSiegeFailed =
    results.reduce((sum, r) => sum + r.siegeFailedCount, 0) / results.length;
  console.log(
    `Siege (avg/run): assigned ${avgSiegeAssigned.toFixed(2)} | completed ${avgSiegeCompleted.toFixed(
      2
    )} | failed ${avgSiegeFailed.toFixed(2)}`
  );
}

const runs = Number(process.argv[2] ?? 200);
const synth65Results: RunResult[] = [];
const safe90Results: RunResult[] = [];
const singleResults: RunResult[] = [];
const neglectResults: RunResult[] = [];
const auto80Results: RunResult[] = [];

for (let i = 0; i < runs; i += 1) {
  synth65Results.push(simulateSeededRun('synth65', 1000 + i));
  safe90Results.push(simulateSeededRun('safe90', 200000 + i));
  singleResults.push(simulateSeededRun('single', 500000 + i));
  neglectResults.push(simulateSeededRun('neglect', 700000 + i));
  auto80Results.push(simulateSeededRun('auto80', 900000 + i));
}

printSection('60-70% Synthesis (max 3 parties + keep Hero + replace others)', synth65Results);
printSection('Safe 90%+ Synthesis', safe90Results);
printSection('Auto-Assign ~80% Only (no manual intervention)', auto80Results);
printSection('Single-quest-only', singleResults);
printSection('Neglect Trouble / No Replace (softlock test)', neglectResults);

const synthLv2 = summarize(
  synth65Results.map((r) => r.townLevelDays[2] ?? MAX_DAYS + 1)
);
const synthClear = summarize(
  synth65Results.map((r) => r.campaignClearDay ?? MAX_DAYS + 1)
);
const earlyRate =
  synth65Results.filter((r) => r.endedEarly).length / synth65Results.length;
const neglectBankruptRate =
  neglectResults.filter((r) => r.endedBankrupt).length / neglectResults.length;
const auto80Lv2 = summarize(
  auto80Results.map((r) => r.townLevelDays[2] ?? MAX_DAYS + 1)
);
const auto80FailRate =
  auto80Results.filter((r) => r.endedEarly || r.campaignClearDay === null).length /
  auto80Results.length;

console.log('\nTarget checks (synth65 & auto80 & neglect):');
console.log(
  `${synthLv2.median <= 4 ? 'PASS' : 'FAIL'} Town Lv.2 fast reach (<= 4d): ${synthLv2.median.toFixed(1)}d`
);
console.log(
  `${synthClear.median >= 18 && synthClear.median <= 32 ? 'PASS' : 'FAIL'} Campaign clear median (18-32d, decoupled from Town Lv.4-5): ${synthClear.median.toFixed(1)}d`
);
console.log(
  `${earlyRate < 0.08 ? 'PASS' : 'FAIL'} Early termination < 8%: ${(earlyRate * 100).toFixed(1)}%`
);
console.log(
  `${neglectBankruptRate > 0 ? 'PASS' : 'INFO'} Neglect bankruptcy triggered: ${(neglectBankruptRate * 100).toFixed(1)}%`
);
console.log(
  `${auto80Lv2.median <= 4 ? 'PASS' : 'FAIL'} Auto80 reaches Lv.2 easily (${auto80Lv2.median.toFixed(1)}d) while Lv.3+ needs manual (${(auto80FailRate * 100).toFixed(1)}% uncleared/lost on auto-only)`
);

console.log('\n=== 4-Sector Forced Focus Verification (20 runs per sector) ===');
const routeRuns = Math.max(10, Math.min(20, runs));
for (const sector of SECTORS) {
  const perRoute: RunResult[] = [];
  for (let i = 0; i < routeRuns; i += 1) {
    perRoute.push(
      simulateSeededRun(
        'synth65',
        300000 + i * 7 + SECTORS.indexOf(sector),
        sector
      )
    );
  }
  const clearedList = perRoute
    .map((r) => r.campaignClearDay)
    .filter((v): v is number => v !== null);
  const clearMedian =
    clearedList.length > 0 ? summarize(clearedList).median.toFixed(1) : 'N/A';
  console.log(
    `Sector [${sector}]: cleared ${clearedList.length}/${routeRuns} (median ${clearMedian}d)`
  );
}
