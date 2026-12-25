import { createMembersForParty } from '../data/equipmentData';
import {
  createInitialSurveyRegions,
  INITIAL_FACTION_STANDING,
  INITIAL_GUILD_FACILITIES,
  INITIAL_MATERIALS,
} from '../data/sevenAxesData';
import {
  getExpForNextLevel,
  getMaxLevelForParty,
  getRequiredReputationForLevel,
} from '../data/guildData';
import { getDefeatedAttributeRoutes, MAIN_FINAL_BOSS_KEY } from '../data/scenarioData';
import { inferPartyArchetype } from '../data/archetypeData';
import {
  AdventurerParty,
  ChronicleEntry,
  DayReport,
  DevelopmentSector,
  FactionDominanceState,
  FactionStanding,
  GuildFacilities,
  HeroRecruitState,
  NpcActorState,
  NpcId,
  PlayerHandCard,
  Quest,
  ScenarioRoute,
  ScenarioTrack,
  SurveyRegionId,
  SurveyRegionState,
  TownDevelopment,
  TurnPhase,
} from '../types/game';
import {
  createInitialNpcStates,
  getInitialPartyPurse,
  refillPlayerHand,
} from '../data/npcCardData';
import { normalizeSiegeQuestFields } from './gameLogic';

export type ResumableGameState =
  | 'CARD_BATTLE'
  | 'PLAYING'
  | 'ROUND_SUMMARY'
  | 'SUNRISE'
  | 'VICTORY';

export const APP_SEMVER = '2.3.3';
export const APP_VERSION = `V${APP_SEMVER}`;
// 2.3.0 未満のセーブデータは攻略戦導入に伴い非互換として無効化
export const MIN_COMPATIBLE_SAVE_VERSION = '2.3.0';

export interface SavedGameData {
  version: 1;
  appVersion?: string;
  savedAt: number;
  resumeState: ResumableGameState;
  day: number;
  gold: number;
  materials?: number;
  facilities?: GuildFacilities;
  factions?: FactionStanding;
  surveyRegions?: SurveyRegionState[];
  surveyAssignments?: Record<string, SurveyRegionId>;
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
  scenarioRoute?: ScenarioRoute | null;
  activeScenarioTrack?: ScenarioTrack;
  completedScenarioKeys?: string[];
  mainStoryVersion?: number;
  factionDominance?: FactionDominanceState;
  heroRecruitState?: HeroRecruitState;
  highestTownLevel?: number;
  tutorialDismissed?: boolean;
  sectorInvestCounts?: TownDevelopment;
  dailyQuestSwapCount?: number;
  questCooldowns?: Record<string, number>;
  scenarioQuest?: Quest | null;
  bossAssaultCommitted?: boolean;
  weeklyMarketPurchased?: number;
  nextPrereqEligibleWeek?: number;
  nextBossEligibleWeek?: number;
  factionFavorUsedWeek?: Partial<Record<import('../types/game').FactionId, number>>;
  sanctuaryWardUsedWeek?: number;
  merchantDiscountTicket?: boolean;
  freeSwapBonus?: number;
  npcActors?: NpcActorState[];
  playerHand?: PlayerHandCard[];
  turnPhase?: TurnPhase;
  remainingBattleActions?: number;
}

export interface ClearedRouteRecord {
  route: ScenarioRoute;
  clearedDays: number;
  clearedAt: number;
  finalProsperity: number;
  finalReputation: number;
}

const SAVE_STORAGE_KEY = 'frontier_guild_ledger_save_v1';
const CLEARED_ROUTES_STORAGE_KEY = 'frontier_guild_ledger_cleared_routes_v1';
const VALID_ROUTES: ReadonlySet<ScenarioRoute> = new Set([
  'fire',
  'water',
  'wind',
  'earth',
  'light',
  'dark',
]);

const VALID_RESUME_STATES: ReadonlySet<ResumableGameState> = new Set([
  'CARD_BATTLE',
  'PLAYING',
  'ROUND_SUMMARY',
  'SUNRISE',
  'VICTORY',
]);

const LEGACY_ALIGNMENT_PREFIX_PATTERN =
  /(?:正義|善|混沌|悪)・(?=(?:領主衛兵隊|聖堂魔術院|冒険者連盟|商業組合))/g;
const LEGACY_CONFLICT_LOG_PATTERN = /［競合 [^］]*］/g;
const LEGACY_CONFLICT_BONUS_SUFFIX_PATTERN = /\s*·\s*競合\+\d+%G$/;

/** 旧セーブに残る属性ラベル・競合ラベルの表示文字列だけを除去する */
export function normalizeLegacyDisplayText(text: string): string {
  return text
    .replace(LEGACY_CONFLICT_LOG_PATTERN, '')
    .replace(LEGACY_CONFLICT_BONUS_SUFFIX_PATTERN, '')
    .replace(LEGACY_ALIGNMENT_PREFIX_PATTERN, '');
}

function normalizeLegacyChronicle(entries: ChronicleEntry[]): ChronicleEntry[] {
  return entries.map((entry) =>
    entry && typeof entry === 'object' && typeof entry.message === 'string'
      ? { ...entry, message: normalizeLegacyDisplayText(entry.message) }
      : entry
  );
}

const DEV_SECTOR_KEYS: DevelopmentSector[] = [
  'fire',
  'water',
  'wind',
  'earth',
];

function normalizeLegacySector(value: unknown): DevelopmentSector | null {
  if (value === 'light') return 'wind';
  if (value === 'dark') return 'earth';
  if (
    value === 'fire' ||
    value === 'water' ||
    value === 'wind' ||
    value === 'earth'
  ) {
    return value;
  }
  return null;
}

function normalizeQuestPersistenceSector(quest: Quest): Quest {
  if (!quest || typeof quest !== 'object' || quest.persistenceSector === undefined) {
    return quest;
  }
  const normalized = normalizeLegacySector(quest.persistenceSector);
  if (normalized === null) {
    const { persistenceSector: _drop, ...rest } = quest;
    return rest;
  }
  if (normalized === quest.persistenceSector) return quest;
  return { ...quest, persistenceSector: normalized };
}

function normalizeSavedQuest(quest: Quest): Quest {
  return normalizeSiegeQuestFields(normalizeQuestPersistenceSector(quest));
}

function normalizeQuestAssignments(
  assignments: Record<string, Quest[]>
): Record<string, Quest[]> {
  const next: Record<string, Quest[]> = {};
  for (const [partyId, quests] of Object.entries(assignments)) {
    next[partyId] = Array.isArray(quests)
      ? quests.map(normalizeSavedQuest)
      : quests;
  }
  return next;
}

function migrateReportDevelopmentDeltas(value: unknown): TownDevelopment {
  const record =
    value && typeof value === 'object'
      ? (value as Record<string, unknown>)
      : {};
  const num = (key: string) =>
    typeof record[key] === 'number' && Number.isFinite(record[key])
      ? (record[key] as number)
      : 0;
  const legacyLight = num('light');
  const legacyDark = num('dark');
  return {
    fire: num('fire') + Math.ceil(legacyLight / 2),
    water: num('water') + Math.floor(legacyDark / 2),
    wind: num('wind') + Math.floor(legacyLight / 2),
    earth: num('earth') + Math.ceil(legacyDark / 2),
  };
}

function normalizeLegacyDayReport(report: DayReport | null): DayReport | null {
  if (!report || typeof report !== 'object') return report;
  const normalized: DayReport = {
    ...report,
    developmentDeltas: migrateReportDevelopmentDeltas(
      (report as unknown as { developmentDeltas?: unknown }).developmentDeltas
    ),
    npcThreatEvents: Array.isArray(report.npcThreatEvents)
      ? report.npcThreatEvents.map((ev) =>
          ev && typeof ev === 'object' && typeof ev.npcName === 'string'
            ? { ...ev, npcName: normalizeLegacyDisplayText(ev.npcName) }
            : ev
        )
      : report.npcThreatEvents,
  };
  if (Array.isArray(report.escalatedQuests)) {
    normalized.escalatedQuests = report.escalatedQuests.map((eq) => {
      const sector = normalizeLegacySector(
        (eq as unknown as { sector?: unknown }).sector
      );
      return sector ? { ...eq, sector } : eq;
    });
  }
  if (Array.isArray(report.updatedCarriedDeskQuests)) {
    normalized.updatedCarriedDeskQuests = report.updatedCarriedDeskQuests.map(
      normalizeSavedQuest
    );
  }
  if (Array.isArray(report.returnedPersistentQuests)) {
    normalized.returnedPersistentQuests =
      report.returnedPersistentQuests.map(normalizeSavedQuest);
  }
  if (Array.isArray(report.resolutions)) {
    normalized.resolutions = report.resolutions.map((res) =>
      res && Array.isArray(res.quests)
        ? { ...res, quests: res.quests.map(normalizeSavedQuest) }
        : res
    );
  }
  return normalized;
}

function normalizeLegacyNpcActors(npcs: NpcActorState[]): NpcActorState[] {
  return npcs.map((npc) => {
    if (!npc || typeof npc !== 'object') return npc;
    const last = npc.lastActionCard;
    if (!last || typeof last !== 'object') return npc;
    return {
      ...npc,
      lastActionCard: {
        ...last,
        npcName:
          typeof last.npcName === 'string'
            ? normalizeLegacyDisplayText(last.npcName)
            : last.npcName,
        upsideText:
          typeof last.upsideText === 'string'
            ? normalizeLegacyDisplayText(last.upsideText)
            : last.upsideText,
      },
    };
  });
}

function isValidDevelopment(value: unknown): value is TownDevelopment {
  if (!value || typeof value !== 'object') return false;
  const record = value as Record<string, unknown>;
  const hasBase = DEV_SECTOR_KEYS.every(
    (key) => typeof record[key] === 'number'
  );
  if (!hasBase) return false;
  const hasLegacy =
    record.light !== undefined || record.dark !== undefined;
  if (!hasLegacy) return true;
  return typeof record.light === 'number' && typeof record.dark === 'number';
}

function migrateDevelopment(value: unknown): TownDevelopment {
  const record =
    value && typeof value === 'object'
      ? (value as Record<string, unknown>)
      : {};
  const num = (key: string) =>
    typeof record[key] === 'number' && Number.isFinite(record[key])
      ? (record[key] as number)
      : 0;
  const legacyLight = num('light');
  const legacyDark = num('dark');
  return {
    fire: num('fire') + Math.ceil(legacyLight / 2),
    water: num('water') + Math.floor(legacyDark / 2),
    wind: num('wind') + Math.floor(legacyLight / 2),
    earth: num('earth') + Math.ceil(legacyDark / 2),
  };
}

function migrateSectorInvestCounts(value: unknown): TownDevelopment {
  if (!isValidDevelopment(value)) {
    return { fire: 0, water: 0, wind: 0, earth: 0 };
  }
  const record = value as unknown as Record<string, number>;
  return {
    fire: record.fire,
    water: record.water,
    wind: record.wind,
    earth: record.earth,
  };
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

    const rawCompletedKeys = Array.isArray(parsed.completedScenarioKeys)
      ? parsed.completedScenarioKeys.filter(
          (k): k is string => typeof k === 'string'
        )
      : [];
    const legacyFinalCleared = rawCompletedKeys.some(
      (k) => k === 'ch5_final_boss' || k.endsWith('_ch5_final_boss')
    );
    const isLegacyMainSave = parsed.mainStoryVersion !== 2;
    const migratedCompletedKeys =
      isLegacyMainSave &&
      (legacyFinalCleared || parsed.resumeState === 'VICTORY') &&
      !rawCompletedKeys.includes(MAIN_FINAL_BOSS_KEY)
        ? [...rawCompletedKeys, MAIN_FINAL_BOSS_KEY]
        : rawCompletedKeys;
    const defeatedAttrRoutes = getDefeatedAttributeRoutes(rawCompletedKeys);
    const parsedRoute =
      typeof parsed.scenarioRoute === 'string' &&
      VALID_ROUTES.has(parsed.scenarioRoute as ScenarioRoute) &&
      defeatedAttrRoutes.length > 0
        ? (parsed.scenarioRoute as ScenarioRoute)
        : null;
    const parsedHighestTownLevel =
      typeof parsed.highestTownLevel === 'number' &&
      Number.isFinite(parsed.highestTownLevel)
        ? Math.max(parsed.townLevel, parsed.highestTownLevel)
        : parsed.townLevel;
    const resolvedRoute: ScenarioRoute | null =
      parsedRoute ?? defeatedAttrRoutes[0] ?? null;
    const resolvedTrack: ScenarioTrack =
      parsed.activeScenarioTrack === 'main'
        ? 'main'
        : typeof parsed.activeScenarioTrack === 'string' &&
            VALID_ROUTES.has(parsed.activeScenarioTrack as ScenarioRoute)
          ? (parsed.activeScenarioTrack as ScenarioRoute)
          : 'main';

    const rawDeskQuests = parsed.deskQuests as Quest[];
    const rawScenarioQuest =
      parsed.scenarioQuest !== undefined &&
      parsed.scenarioQuest &&
      typeof parsed.scenarioQuest === 'object'
        ? (parsed.scenarioQuest as Quest)
        : null;
    const baseDeskQuests = rawDeskQuests.filter((q) => !q.isBoss);
    const cleanDeskQuests =
      rawScenarioQuest &&
      !rawScenarioQuest.isBoss &&
      !baseDeskQuests.some((q) => q.id === rawScenarioQuest.id)
        ? [rawScenarioQuest, ...baseDeskQuests]
        : baseDeskQuests;
    const legacyBossFromDesk = rawDeskQuests.find((q) => q.isBoss) ?? null;
    const bossCandidate =
      rawScenarioQuest && rawScenarioQuest.isBoss
        ? rawScenarioQuest
        : legacyBossFromDesk;
    const resolvedScenarioQuest = bossCandidate
      ? {
          ...bossCandidate,
          durationDays: 1,
        }
      : null;

    return {
      version: 1,
      appVersion: parsed.appVersion,
      savedAt: typeof parsed.savedAt === 'number' ? parsed.savedAt : Date.now(),
      resumeState: parsed.resumeState as ResumableGameState,
      day: parsed.day,
      gold: parsed.gold,
      materials:
        typeof parsed.materials === 'number' && Number.isFinite(parsed.materials)
          ? Math.max(0, Math.floor(parsed.materials))
          : INITIAL_MATERIALS,
      facilities:
        parsed.facilities && typeof parsed.facilities === 'object'
          ? {
              smithy:
                typeof (parsed.facilities as Record<string, unknown>).smithy === 'number'
                  ? ((parsed.facilities as Record<string, unknown>).smithy as number)
                  : INITIAL_GUILD_FACILITIES.smithy,
              armory:
                typeof (parsed.facilities as Record<string, unknown>).armory === 'number'
                  ? ((parsed.facilities as Record<string, unknown>).armory as number)
                  : INITIAL_GUILD_FACILITIES.armory,
              vestment:
                typeof (parsed.facilities as Record<string, unknown>).vestment === 'number'
                  ? ((parsed.facilities as Record<string, unknown>).vestment as number)
                  : INITIAL_GUILD_FACILITIES.vestment,
              training:
                typeof (parsed.facilities as Record<string, unknown>).training === 'number'
                  ? ((parsed.facilities as Record<string, unknown>).training as number)
                  : INITIAL_GUILD_FACILITIES.training,
              market:
                typeof (parsed.facilities as Record<string, unknown>).market === 'number'
                  ? ((parsed.facilities as Record<string, unknown>).market as number)
                  : INITIAL_GUILD_FACILITIES.market,
              infirmary:
                typeof (parsed.facilities as Record<string, unknown>).infirmary === 'number'
                  ? ((parsed.facilities as Record<string, unknown>).infirmary as number)
                  : INITIAL_GUILD_FACILITIES.infirmary,
              tavern:
                typeof (parsed.facilities as Record<string, unknown>).tavern === 'number'
                  ? ((parsed.facilities as Record<string, unknown>).tavern as number)
                  : INITIAL_GUILD_FACILITIES.tavern,
              onsen:
                typeof (parsed.facilities as Record<string, unknown>).onsen === 'number'
                  ? ((parsed.facilities as Record<string, unknown>).onsen as number)
                  : INITIAL_GUILD_FACILITIES.onsen,
            }
          : { ...INITIAL_GUILD_FACILITIES },
      weeklyMarketPurchased:
        typeof parsed.weeklyMarketPurchased === 'number' &&
        Number.isFinite(parsed.weeklyMarketPurchased)
          ? Math.max(0, Math.floor(parsed.weeklyMarketPurchased))
          : 0,
      factions:
        parsed.factions && typeof parsed.factions === 'object'
          ? {
              ...INITIAL_FACTION_STANDING,
              ...parsed.factions,
            }
          : { ...INITIAL_FACTION_STANDING },
      surveyRegions:
        Array.isArray(parsed.surveyRegions) && parsed.surveyRegions.length > 0
          ? parsed.surveyRegions
          : createInitialSurveyRegions(),
      surveyAssignments:
        parsed.surveyAssignments &&
        typeof parsed.surveyAssignments === 'object' &&
        !Array.isArray(parsed.surveyAssignments)
          ? parsed.surveyAssignments
          : {},
      development: migrateDevelopment(parsed.development),
      townLevel: parsed.townLevel,
      reputation: parsed.reputation,
      threat: parsed.threat,
      freeRecruitTickets: parsed.freeRecruitTickets,
      parties: (parsed.parties as AdventurerParty[]).map((p) => {
        const isHero = Boolean(p.isHeroParty);
        const maxLv = getMaxLevelForParty(isHero);
        const clampedLv = Math.max(1, Math.min(maxLv, p.level ?? 1));
        const clampedExp = clampedLv >= maxLv ? 0 : Math.max(0, p.exp ?? 0);
        return {
          ...p,
          activeMission: p.activeMission
            ? {
                ...p.activeMission,
                quests: Array.isArray(p.activeMission.quests)
                  ? p.activeMission.quests.map(normalizeSavedQuest)
                  : p.activeMission.quests,
              }
            : p.activeMission,
          archetype: p.archetype ?? inferPartyArchetype(p),
          level: clampedLv,
          exp: clampedExp,
          nextExp: getExpForNextLevel(clampedLv, isHero),
          requiredReputation: getRequiredReputationForLevel(clampedLv),
          fatigue: typeof p.fatigue === 'number' ? p.fatigue : 0,
          morale: typeof p.morale === 'number' ? p.morale : 65,
          bondLevel: typeof p.bondLevel === 'number' ? p.bondLevel : 15,
          satisfaction: typeof p.satisfaction === 'number' ? p.satisfaction : 70,
          purseGold:
            typeof p.purseGold === 'number' && Number.isFinite(p.purseGold)
              ? Math.max(0, Math.round(p.purseGold))
              : getInitialPartyPurse(clampedLv),
          debt:
            typeof p.debt === 'number' && Number.isFinite(p.debt)
              ? Math.max(0, Math.round(p.debt))
              : 0,
          debtGraceWeeks:
            typeof p.debtGraceWeeks === 'number' &&
            Number.isFinite(p.debtGraceWeeks)
              ? Math.max(0, Math.floor(p.debtGraceWeeks))
              : 0,
          underTierStreak:
            typeof p.underTierStreak === 'number' &&
            Number.isFinite(p.underTierStreak)
              ? Math.max(0, Math.floor(p.underTierStreak))
              : 0,
          npcBonusPowerPct:
            typeof p.npcBonusPowerPct === 'number' &&
            Number.isFinite(p.npcBonusPowerPct)
              ? Math.max(0, Math.min(20, Math.round(p.npcBonusPowerPct)))
              : 0,
          innCoveredThisWeek: Boolean(p.innCoveredThisWeek),
          npcBlockedQuestFaction: p.npcBlockedQuestFaction ?? null,
          members:
            Array.isArray(p.members) && p.members.length > 0
              ? p.members
              : createMembersForParty(
                  p.membersNote ?? '',
                  p.memberCount ?? 3,
                  p.element,
                  clampedLv,
                  isHero
                ),
        };
      }),
      deskQuests: cleanDeskQuests.map(normalizeSavedQuest),
      handCapacity: parsed.handCapacity,
      partyAssignments: normalizeQuestAssignments(
        parsed.partyAssignments as Record<string, Quest[]>
      ),
      selectedQuestId:
        typeof parsed.selectedQuestId === 'string'
          ? parsed.selectedQuestId
          : null,
      dayReport: normalizeLegacyDayReport(parsed.dayReport ?? null),
      chronicle: normalizeLegacyChronicle(parsed.chronicle),
      victoryAcknowledged: Boolean(parsed.victoryAcknowledged),
      scenarioRoute: resolvedRoute,
      activeScenarioTrack: resolvedTrack,
      completedScenarioKeys: migratedCompletedKeys,
      mainStoryVersion: 2,
      factionDominance: (() => {
        const raw = parsed.factionDominance;
        const validNpcIds: NpcId[] = ['merchant', 'commander', 'priest', 'explorers'];
        const active =
          raw &&
          typeof raw === 'object' &&
          typeof raw.activeNpcId === 'string' &&
          validNpcIds.includes(raw.activeNpcId as NpcId)
            ? (raw.activeNpcId as NpcId)
            : null;
        return {
          activeNpcId: active,
          startedWeek:
            active &&
            typeof raw?.startedWeek === 'number' &&
            Number.isFinite(raw.startedWeek)
              ? Math.max(1, Math.floor(raw.startedWeek))
              : null,
          pendingCheck: Boolean(raw && raw.pendingCheck),
        };
      })(),
      heroRecruitState: (() => {
        const raw = parsed.heroRecruitState;
        if (!raw || typeof raw !== 'object') return undefined;
        const phase =
          raw.phase === 'quest' || raw.phase === 'available'
            ? raw.phase
            : 'idle';
        const questStage =
          raw.questStage === 1 || raw.questStage === 2 || raw.questStage === 3
            ? raw.questStage
            : 0;
        const safeNum = (v: unknown): number | null =>
          typeof v === 'number' && Number.isFinite(v) && v >= 1
            ? Math.floor(v)
            : null;
        return {
          phase,
          questStage,
          availableFromDay: safeNum(raw.availableFromDay),
          availableUntilDay: safeNum(raw.availableUntilDay),
          nextEligibleWeek: safeNum(raw.nextEligibleWeek),
          candidate:
            raw.candidate &&
            typeof raw.candidate === 'object' &&
            raw.candidate.party &&
            typeof raw.candidate.party === 'object'
              ? {
                  ...raw.candidate,
                  hireCost: 0,
                }
              : null,
          ...(typeof raw.lastHeroName === 'string' && raw.lastHeroName.trim()
            ? { lastHeroName: raw.lastHeroName }
            : {}),
        };
      })(),
      highestTownLevel: parsedHighestTownLevel,
      tutorialDismissed: Boolean(parsed.tutorialDismissed),
      sectorInvestCounts: migrateSectorInvestCounts(parsed.sectorInvestCounts),
      dailyQuestSwapCount:
        typeof parsed.dailyQuestSwapCount === 'number' &&
        Number.isFinite(parsed.dailyQuestSwapCount) &&
        parsed.dailyQuestSwapCount >= 0
          ? Math.floor(parsed.dailyQuestSwapCount)
          : 0,
      questCooldowns:
        parsed.questCooldowns &&
        typeof parsed.questCooldowns === 'object' &&
        !Array.isArray(parsed.questCooldowns)
          ? Object.fromEntries(
              Object.entries(parsed.questCooldowns).filter(
                ([k, v]) => typeof k === 'string' && typeof v === 'number' && Number.isFinite(v)
              )
            )
          : {},
      scenarioQuest: resolvedScenarioQuest
        ? normalizeSavedQuest(resolvedScenarioQuest)
        : null,
      bossAssaultCommitted: Boolean(
        resolvedScenarioQuest?.isBoss && parsed.bossAssaultCommitted
      ),
      nextPrereqEligibleWeek:
        typeof parsed.nextPrereqEligibleWeek === 'number' &&
        Number.isFinite(parsed.nextPrereqEligibleWeek) &&
        parsed.nextPrereqEligibleWeek >= 1
          ? Math.floor(parsed.nextPrereqEligibleWeek)
          : 1,
      nextBossEligibleWeek:
        typeof parsed.nextBossEligibleWeek === 'number' &&
        Number.isFinite(parsed.nextBossEligibleWeek) &&
        parsed.nextBossEligibleWeek >= 1
          ? Math.floor(parsed.nextBossEligibleWeek)
          : 1,
      factionFavorUsedWeek:
        parsed.factionFavorUsedWeek &&
        typeof parsed.factionFavorUsedWeek === 'object' &&
        !Array.isArray(parsed.factionFavorUsedWeek)
          ? (parsed.factionFavorUsedWeek as SavedGameData['factionFavorUsedWeek'])
          : {},
      sanctuaryWardUsedWeek:
        typeof parsed.sanctuaryWardUsedWeek === 'number' &&
        Number.isFinite(parsed.sanctuaryWardUsedWeek)
          ? Math.floor(parsed.sanctuaryWardUsedWeek)
          : 0,
      merchantDiscountTicket: Boolean(parsed.merchantDiscountTicket),
      freeSwapBonus:
        typeof parsed.freeSwapBonus === 'number' &&
        Number.isFinite(parsed.freeSwapBonus) &&
        parsed.freeSwapBonus >= 0
          ? Math.floor(parsed.freeSwapBonus)
          : 0,
      npcActors:
        Array.isArray(parsed.npcActors) &&
        parsed.npcActors.length === 4 &&
        parsed.npcActors.some((n) => n?.id === 'explorers')
          ? normalizeLegacyNpcActors(parsed.npcActors)
          : createInitialNpcStates(),
      playerHand: Array.isArray(parsed.playerHand)
        ? parsed.playerHand
        : refillPlayerHand([]),
      turnPhase:
        parsed.turnPhase === 'npc_turn' ? 'npc_turn' : 'player_turn',
      remainingBattleActions:
        typeof parsed.remainingBattleActions === 'number' &&
        Number.isFinite(parsed.remainingBattleActions)
          ? Math.max(0, Math.min(2, Math.floor(parsed.remainingBattleActions)))
          : 2,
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
    // Ignore storage storage quota / privacy mode errors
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

export function loadClearedRoutes(): Partial<
  Record<ScenarioRoute, ClearedRouteRecord>
> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(CLEARED_ROUTES_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, unknown> | null;
    if (!parsed || typeof parsed !== 'object') return {};
    const result: Partial<Record<ScenarioRoute, ClearedRouteRecord>> = {};
    for (const route of VALID_ROUTES) {
      const entry = parsed[route] as Partial<ClearedRouteRecord> | undefined;
      if (
        entry &&
        typeof entry.clearedDays === 'number' &&
        Number.isFinite(entry.clearedDays)
      ) {
        result[route] = {
          route,
          clearedDays: entry.clearedDays,
          clearedAt:
            typeof entry.clearedAt === 'number' ? entry.clearedAt : Date.now(),
          finalProsperity:
            typeof entry.finalProsperity === 'number'
              ? entry.finalProsperity
              : 0,
          finalReputation:
            typeof entry.finalReputation === 'number'
              ? entry.finalReputation
              : 0,
        };
      }
    }
    return result;
  } catch {
    return {};
  }
}

export function saveClearedRoute(
  record: ClearedRouteRecord
): Partial<Record<ScenarioRoute, ClearedRouteRecord>> {
  const existing = loadClearedRoutes();
  const prev = existing[record.route];
  const merged: Partial<Record<ScenarioRoute, ClearedRouteRecord>> = {
    ...existing,
    [record.route]: {
      route: record.route,
      clearedDays: prev
        ? Math.min(prev.clearedDays, record.clearedDays)
        : record.clearedDays,
      clearedAt: record.clearedAt,
      finalProsperity: prev
        ? Math.max(prev.finalProsperity, record.finalProsperity)
        : record.finalProsperity,
      finalReputation: prev
        ? Math.max(prev.finalReputation, record.finalReputation)
        : record.finalReputation,
    },
  };
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(
        CLEARED_ROUTES_STORAGE_KEY,
        JSON.stringify(merged)
      );
    } catch {
      // Ignore storage errors
    }
  }
  return merged;
}
