import { createStarterParties } from '../src/data/guildData';
import {
  evaluateSynthesizedQuests,
  generateDailyQuestHand,
  generateScoutCandidates,
  getTownStage,
  INITIAL_TOWN_DEVELOPMENT,
  resolveDayDispatches,
} from '../src/utils/gameLogic';
import {
  AdventurerParty,
  Quest,
  ScoutCandidate,
  TownDevelopment,
} from '../src/types/game';

type Policy = 'synthesis' | 'single';

interface RunResult {
  townLevelDays: Record<number, number | null>;
  partyLevelDays: Record<number, number | null>;
  synthesisRatio: number;
  endedEarly: boolean;
  reachedTown5: boolean;
  lastDay: number;
}

interface SimulationState {
  day: number;
  gold: number;
  development: TownDevelopment;
  townLevel: number;
  reputation: number;
  threat: number;
  freeTickets: number;
  parties: AdventurerParty[];
  carriedPersistent: Quest[];
}

const MAX_DAYS = 60;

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
  efficiency: number;
  totalProsperity: number;
  questCount: number;
}

function assignQuests(
  parties: AdventurerParty[],
  hand: Quest[],
  policy: Policy
): Record<string, Quest[]> {
  const readyParties = parties.filter((p) => p.condition === 'ready');
  const candidates: BundleCandidate[] = [];
  const maxBundle = policy === 'single' ? 1 : 3;

  for (const party of readyParties) {
    for (let size = 1; size <= maxBundle; size += 1) {
      for (const bundle of combinations(hand, size)) {
        const assessment = evaluateSynthesizedQuests(bundle, party);
        if (assessment.successRate < 90) continue;
        candidates.push({
          partyId: party.id,
          quests: bundle,
          efficiency: assessment.totalProsperity / assessment.totalDays,
          totalProsperity: assessment.totalProsperity,
          questCount: size,
        });
      }
    }
  }

  candidates.sort((a, b) => {
    if (b.efficiency !== a.efficiency) return b.efficiency - a.efficiency;
    if (b.totalProsperity !== a.totalProsperity) {
      return b.totalProsperity - a.totalProsperity;
    }
    return b.questCount - a.questCount;
  });

  const assignments: Record<string, Quest[]> = {};
  const usedQuestIds = new Set<string>();

  for (const candidate of candidates) {
    if (assignments[candidate.partyId]) continue;
    if (candidate.quests.some((q) => usedQuestIds.has(q.id))) continue;
    const party = readyParties.find((p) => p.id === candidate.partyId);
    if (!party) continue;
    const assessment = evaluateSynthesizedQuests(candidate.quests, party);
    if (assessment.successRate < 90) {
      throw new Error(
        `Chosen bundle below 90%: party Lv.${party.level}, rate ${assessment.successRate}`
      );
    }
    assignments[candidate.partyId] = candidate.quests;
    for (const q of candidate.quests) usedQuestIds.add(q.id);
  }

  return assignments;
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

function tryHiring(state: SimulationState) {
  const cap = getTownStage(state.townLevel).partyCap;
  let guard = 0;
  while (state.parties.length < cap && guard < 12) {
    guard += 1;
    const candidates = sortCandidates(
      generateScoutCandidates(state.parties, state.reputation)
    );
    const useTicket = state.freeTickets > 0;
    const pick = candidates.find(
      (c) => useTicket || state.gold >= c.hireCost
    );
    if (!pick) return;
    if (useTicket) {
      state.freeTickets -= 1;
    } else {
      state.gold -= pick.hireCost;
    }
    state.parties = [...state.parties, pick.party];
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

function simulateSeededRun(policy: Policy, seed: number): RunResult {
  const originalRandom = Math.random;
  Math.random = mulberry32(seed);
  try {
    return simulateRun(policy);
  } finally {
    Math.random = originalRandom;
  }
}

function simulateRun(policy: Policy): RunResult {
  const starterParties = createStarterParties();
  const starterPartyIds = new Set(starterParties.map((p) => p.id));
  const state: SimulationState = {
    day: 1,
    gold: 100,
    development: INITIAL_TOWN_DEVELOPMENT,
    townLevel: 1,
    reputation: 30,
    threat: 0,
    freeTickets: 0,
    parties: starterParties,
    carriedPersistent: [],
  };

  const townLevelDays: Record<number, number | null> = {
    2: null,
    3: null,
    4: null,
    5: null,
  };
  const partyLevelDays: Record<number, number | null> = {
    2: null,
    3: null,
    4: null,
  };

  let synthesisAssignments = 0;
  let totalAssignments = 0;
  let endedEarly = false;

  while (state.day <= MAX_DAYS) {
    tryHiring(state);

    const hand = generateDailyQuestHand(
      state.day,
      state.townLevel,
      state.parties,
      state.carriedPersistent,
      state.threat,
      state.development
    );

    const assignments = assignQuests(state.parties, hand, policy);
    const usedIds = new Set<string>();
    for (const list of Object.values(assignments)) {
      for (const q of list) usedIds.add(q.id);
    }
    const deskQuests = hand.filter((q) => !usedIds.has(q.id));

    if (state.day >= 5 && state.townLevel < 5) {
      for (const list of Object.values(assignments)) {
        totalAssignments += 1;
        if (list.length >= 2) synthesisAssignments += 1;
      }
    }

    const result = resolveDayDispatches(
      state.day,
      deskQuests,
      assignments,
      state.parties,
      state.development,
      state.townLevel,
      state.reputation,
      state.threat
    );

    state.parties = result.updatedParties;
    state.development = result.nextDevelopment;
    state.townLevel = result.nextTownLevel;
    state.reputation = result.nextReputation;
    state.threat = result.nextThreat;
    state.gold = Math.max(0, state.gold + result.report.totalGoldDelta);
    state.freeTickets += result.report.freeTicketsGained;

    const carriedMap = new Map<string, Quest>();
    for (const q of deskQuests) {
      if (q.isPersistent) carriedMap.set(q.id, q);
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
    for (const level of [2, 3, 4]) {
      if (
        partyLevelDays[level] === null &&
        state.parties.some(
          (p) => starterPartyIds.has(p.id) && p.level >= level
        )
      ) {
        partyLevelDays[level] = state.day;
      }
    }

    if (state.parties.length === 0) {
      endedEarly = true;
      break;
    }

    state.day += 1;
  }

  const reachedTown5 = state.townLevel >= 5;
  return {
    townLevelDays: {
      ...townLevelDays,
      5: reachedTown5 ? townLevelDays[5] : null,
    },
    partyLevelDays,
    synthesisRatio:
      totalAssignments > 0 ? synthesisAssignments / totalAssignments : 0,
    endedEarly,
    reachedTown5,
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

function collect(results: RunResult[], key: (r: RunResult) => number | null) {
  return results.map(key).filter((v): v is number => v !== null);
}

function printSection(title: string, results: RunResult[]) {
  const maxDays = MAX_DAYS + 1;
  const townKey = (level: number) => (r: RunResult) =>
    r.townLevelDays[level] ?? (r.reachedTown5 ? r.lastDay : maxDays);
  const partyKey = (level: number) => (r: RunResult) =>
    r.partyLevelDays[level];

  console.log(`\n=== ${title} (${results.length} runs) ===`);

  for (const level of [2, 3, 4, 5]) {
    const values = collect(results, townKey(level));
    const s = summarize(values);
    const unreached = results.filter((r) => r.townLevelDays[level] === null).length;
    console.log(
      `Town Lv${level}: median ${s.median.toFixed(1)} (p10 ${s.p10.toFixed(
        1
      )} / p90 ${s.p90.toFixed(1)}) unreached ${unreached}`
    );
  }

  for (const level of [2, 3, 4]) {
    const values = collect(results, partyKey(level));
    if (values.length === 0) {
      console.log(`Starter party Lv${level}: no data`);
      continue;
    }
    const s = summarize(values);
    const unreached = results.length - values.length;
    console.log(
      `Starter party Lv${level}: median ${s.median.toFixed(1)} (p10 ${s.p10.toFixed(
        1
      )} / p90 ${s.p90.toFixed(1)}) unreached ${unreached}`
    );
  }

  const ratios = results.map((r) => r.synthesisRatio * 100);
  const ratioSummary = summarize(ratios);
  console.log(
    `Synthesis (2+ quests) share after day 5: median ${ratioSummary.median.toFixed(
      1
    )}% (p10 ${ratioSummary.p10.toFixed(1)} / p90 ${ratioSummary.p90.toFixed(1)})`
  );

  const early = results.filter((r) => r.endedEarly).length;
  console.log(`Ended early (all parties lost): ${early}/${results.length}`);

  const unreachedTown5 = results.filter((r) => !r.reachedTown5).length;
  console.log(`Did not reach Town Lv5 by day ${MAX_DAYS}: ${unreachedTown5}`);
}

const runs = Number(process.argv[2] ?? 300);
const synthesisResults: RunResult[] = [];
const singleResults: RunResult[] = [];

for (let i = 0; i < runs; i += 1) {
  synthesisResults.push(simulateSeededRun('synthesis', 1000 + i));
  singleResults.push(simulateSeededRun('single', 500000 + i));
  if ((i + 1) % 50 === 0) {
    console.log(`completed ${i + 1}/${runs} runs`);
  }
}

printSection('Synthesis policy', synthesisResults);
printSection('Single-quest-only policy', singleResults);

const synthTown5 = summarize(
  collect(
    synthesisResults,
    (r) => r.townLevelDays[5] ?? (r.reachedTown5 ? r.lastDay : MAX_DAYS + 1)
  )
);
const singleTown5 = summarize(
  collect(
    singleResults,
    (r) => r.townLevelDays[5] ?? (r.reachedTown5 ? r.lastDay : MAX_DAYS + 1)
  )
);

console.log(
  `\nTown Lv5 lead: synthesis ${synthTown5.median.toFixed(
    1
  )} vs single ${singleTown5.median.toFixed(1)} => ${(
    singleTown5.median - synthTown5.median
  ).toFixed(1)} days`
);

const synthesisRatioMedian = summarize(
  synthesisResults.map((r) => r.synthesisRatio)
).median;
const earlyRate =
  synthesisResults.filter((r) => r.endedEarly).length / synthesisResults.length;

const checks = [
  {
    label: 'Town Lv5 median 24-26',
    pass: synthTown5.median >= 24 && synthTown5.median <= 26,
  },
  {
    label: 'Town Lv5 p10-p90 within 22-28',
    pass: synthTown5.p10 >= 22 && synthTown5.p90 <= 28,
  },
  {
    label: 'Synthesis share after day5 >= 50%',
    pass: synthesisRatioMedian >= 0.5,
  },
  {
    label: 'Single-only at least 4 days slower',
    pass: singleTown5.median - synthTown5.median >= 4,
  },
  {
    label: 'Early termination < 5%',
    pass: earlyRate < 0.05,
  },
];

console.log('\nAcceptance checks:');
for (const check of checks) {
  console.log(`${check.pass ? 'PASS' : 'FAIL'} ${check.label}`);
}
