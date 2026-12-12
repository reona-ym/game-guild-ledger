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

export const APP_SEMVER = '0.2.1';
export const APP_VERSION = `V${APP_SEMVER}`;
// 0.2 以下のセーブデータは「つづきから」無効（非互換な変更を加えた場合のみ引き上げる）
export const MIN_COMPATIBLE_SAVE_VERSION = '0.2.1';

export interface SavedGameData {
  version: 1;
  appVersion?: string;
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

function parseSemverParts(version: string): [number, number, number] | null {
  const normalized = version.trim().replace(/^v/i, '');
  if (!/^\d+(\.\d+){0,2}$/.test(normalized)) return null;
  const [major = 0, minor = 0, patch = 0] = normalized
    .split('.')
    .map((n) => Number(n));
  return [major, minor, patch];
}

function compareSemver(a: string, b: string): number {
  const pa = parseSemverParts(a);
  const pb = parseSemverParts(b);
  if (!pa || !pb) return -1;
  for (let i = 0; i < 3; i += 1) {
    if (pa[i] !== pb[i]) return pa[i] - pb[i];
  }
  return 0;
}

function isCompatibleSaveAppVersion(appVersion: unknown): boolean {
  if (typeof appVersion !== 'string') return false;
  return compareSemver(appVersion, MIN_COMPATIBLE_SAVE_VERSION) >= 0;
}

export function loadSavedGame(): SavedGameData | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(SAVE_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<SavedGameData> | null;
    if (!parsed || typeof parsed !== 'object') return null;
    if (parsed.version !== 1 || !isCompatibleSaveAppVersion(parsed.appVersion)) {
      clearSavedGame();
      return null;
    }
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
      appVersion: parsed.appVersion,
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
    const payload: SavedGameData = {
      ...data,
      appVersion: data.appVersion ?? APP_SEMVER,
    };
    window.localStorage.setItem(SAVE_STORAGE_KEY, JSON.stringify(payload));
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
