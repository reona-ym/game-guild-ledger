import {
  AdventurerParty,
  ChronicleEntry,
  DayReport,
  Quest,
  TownDevelopment,
} from '../types/game';

export type ResumableGameState =
  | 'PLAYING'
  | 'ROUND_SUMMARY'
  | 'SUNRISE'
  | 'VICTORY';

export interface SavedGameData {
  version: 1;
  savedAt: number;
  resumeState: ResumableGameState;
  day: number;
  gold: number;
  development: TownDevelopment;
  townLevel: number;
  reputation: number;
  threat: number;
  freeRecruitTickets: number;
  parties: AdventurerParty[];
  deskQuests: Quest[];
  handCapacity: number;
  partyAssignments: Record<string, Quest[]>;
  selectedQuestId: string | null;
  dayReport: DayReport | null;
  chronicle: ChronicleEntry[];
  victoryAcknowledged: boolean;
  completedScenarioKeys?: string[];
  highestTownLevel?: number;
  tutorialDismissed?: boolean;
  sectorInvestCounts?: TownDevelopment;
  dailyQuestSwapCount?: number;
}

const SAVE_STORAGE_KEY = 'frontier_guild_ledger_save_v1';

const VALID_RESUME_STATES: ReadonlySet<ResumableGameState> = new Set([
  'PLAYING',
  'ROUND_SUMMARY',
  'SUNRISE',
  'VICTORY',
]);

function isValidDevelopment(value: unknown): value is TownDevelopment {
  if (!value || typeof value !== 'object') return false;
  const record = value as Record<string, unknown>;
  return (
    typeof record.fire === 'number' &&
    typeof record.water === 'number' &&
    typeof record.wind === 'number' &&
    typeof record.earth === 'number' &&
    typeof record.light === 'number' &&
    typeof record.dark === 'number'
  );
}

export function loadSavedGame(): SavedGameData | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(SAVE_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<SavedGameData> | null;
    if (!parsed || typeof parsed !== 'object') return null;
    if (parsed.version !== 1) return null;
    if (
      typeof parsed.resumeState !== 'string' ||
      !VALID_RESUME_STATES.has(parsed.resumeState as ResumableGameState)
    ) {
      return null;
    }
    if (
      typeof parsed.day !== 'number' ||
      !Number.isFinite(parsed.day) ||
      parsed.day < 1
    ) {
      return null;
    }
    if (
      typeof parsed.gold !== 'number' ||
      !Number.isFinite(parsed.gold) ||
      parsed.gold < 0
    ) {
      return null;
    }
    if (!isValidDevelopment(parsed.development)) return null;
    if (
      typeof parsed.townLevel !== 'number' ||
      !Number.isFinite(parsed.townLevel) ||
      parsed.townLevel < 1
    ) {
      return null;
    }
    if (
      typeof parsed.reputation !== 'number' ||
      !Number.isFinite(parsed.reputation)
    ) {
      return null;
    }
    if (typeof parsed.threat !== 'number' || !Number.isFinite(parsed.threat)) {
      return null;
    }
    if (
      typeof parsed.freeRecruitTickets !== 'number' ||
      !Number.isFinite(parsed.freeRecruitTickets)
    ) {
      return null;
    }
    if (!Array.isArray(parsed.parties) || parsed.parties.length === 0) {
      return null;
    }
    if (!Array.isArray(parsed.deskQuests)) return null;
    if (
      typeof parsed.handCapacity !== 'number' ||
      !Number.isFinite(parsed.handCapacity) ||
      parsed.handCapacity < 1
    ) {
      return null;
    }
    if (
      !parsed.partyAssignments ||
      typeof parsed.partyAssignments !== 'object' ||
      Array.isArray(parsed.partyAssignments)
    ) {
      return null;
    }
    if (!Array.isArray(parsed.chronicle)) return null;
    if (parsed.resumeState === 'ROUND_SUMMARY' && !parsed.dayReport) {
      return null;
    }

    return {
      version: 1,
      savedAt: typeof parsed.savedAt === 'number' ? parsed.savedAt : Date.now(),
      resumeState: parsed.resumeState as ResumableGameState,
      day: parsed.day,
      gold: parsed.gold,
      development: parsed.development,
      townLevel: parsed.townLevel,
      reputation: parsed.reputation,
      threat: parsed.threat,
      freeRecruitTickets: parsed.freeRecruitTickets,
      parties: parsed.parties,
      deskQuests: parsed.deskQuests,
      handCapacity: parsed.handCapacity,
      partyAssignments: parsed.partyAssignments,
      selectedQuestId:
        typeof parsed.selectedQuestId === 'string'
          ? parsed.selectedQuestId
          : null,
      dayReport: parsed.dayReport ?? null,
      chronicle: parsed.chronicle,
      victoryAcknowledged: Boolean(parsed.victoryAcknowledged),
      completedScenarioKeys: Array.isArray(parsed.completedScenarioKeys)
        ? parsed.completedScenarioKeys.filter(
            (k): k is string => typeof k === 'string'
          )
        : [],
      highestTownLevel:
        typeof parsed.highestTownLevel === 'number' &&
        Number.isFinite(parsed.highestTownLevel)
          ? Math.max(parsed.townLevel, parsed.highestTownLevel)
          : parsed.townLevel,
      tutorialDismissed: Boolean(parsed.tutorialDismissed),
      sectorInvestCounts: isValidDevelopment(parsed.sectorInvestCounts)
        ? parsed.sectorInvestCounts
        : { fire: 0, water: 0, wind: 0, earth: 0, light: 0, dark: 0 },
      dailyQuestSwapCount:
        typeof parsed.dailyQuestSwapCount === 'number' &&
        Number.isFinite(parsed.dailyQuestSwapCount) &&
        parsed.dailyQuestSwapCount >= 0
          ? Math.floor(parsed.dailyQuestSwapCount)
          : 0,
    };
  } catch {
    return null;
  }
}

export function saveGame(data: SavedGameData): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(SAVE_STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage quota / privacy mode errors
  }
}

export function clearSavedGame(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(SAVE_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}
