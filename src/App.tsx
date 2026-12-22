import { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Building2,
  CheckCircle2,
  Crown,
  Hammer,
  Handshake,
  HelpCircle,
  RotateCcw,
  ScrollText,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { ElementSymbol } from './components/AttributeIcon';
import { DayTransitionOverlay } from './components/DayTransitionOverlay';
import { PartyAssignModal } from './components/PartyAssignModal';
import { PartyDetailModal } from './components/PartyDetailModal';
import { QuestDetailModal } from './components/QuestDetailModal';
import { QuestSwapModal } from './components/QuestSwapModal';
import { RoundSummaryModal } from './components/RoundSummaryModal';
import { ScoutModal } from './components/ScoutModal';
import { TownRankUpEvent, TownRankUpModal } from './components/TownRankUpModal';
import { ChapterObjectiveCard } from './components/game/ChapterObjectiveCard';
import { CommandBar } from './components/game/CommandBar';
import { DeskView } from './components/game/DeskView';
import { DesktopHud, MobileHud } from './components/game/GameHud';
import { MobileDock, type ActiveArea } from './components/game/MobileDock';
import { PartyContractNotice } from './components/game/PartyContractNotice';
import { PartyInjuryNotice } from './components/game/PartyInjuryNotice';
import { PartyPanel } from './components/game/PartyPanel';
import { RecordsView } from './components/game/RecordsView';
import { SheetFrame } from './components/game/SheetFrame';
import {
  FacilityServiceModal,
  type ServiceFacilityId,
} from './components/game/FacilityServiceModal';
import {
  DiplomacyList,
  FacilitiesList,
  TownPanel,
} from './components/game/TownPanel';
import { TutorialTip } from './components/game/TutorialTip';
import {
  createStarterParties,
  DESK_TEXTURE_PATH,
  DEVELOPMENT_SECTOR_META,
  getExpForNextLevel,
  getMaxLevelForParty,
  getRequiredReputationForLevel,
  MAX_QUESTS_PER_PARTY,
  TOWN_RANK_UP_PROSPERITY_BONUS,
  TOWN_STAGES,
} from './data/guildData';
import { getDailyHandSize } from './data/balance';
import {
  buildScenarioQuest,
  getRecommendedRouteFromDevelopment,
  getScenarioProgress,
  getTutorialTip,
  isFinalBossCleared,
  ROUTE_ORDER,
  SCENARIO_ROUTES,
} from './data/scenarioData';
import {
  buildGuildSupplyItem,
  buildMerchantCustomOrderItem,
  canEquipItemOnMember,
  EQUIPMENT_SLOT_META,
  getGuildSupplyCost,
} from './data/equipmentData';
import {
  applyDiminishingBondGain,
  canUpgradeAnyFatigueFacility,
  createInitialSurveyRegions,
  FACTION_FAVOR_META,
  FACTION_META,
  FACTION_ORDER,
  FACILITY_META,
  FACILITY_ORDER,
  getEquipmentShopPolicy,
  getFacilityUpgradeCost,
  getFactionAidCost,
  getHealDiscountRate,
  getMarketPolicy,
  getSwapDiscountRate,
  getTrainingPolicy,
  INITIAL_FACTION_STANDING,
  INITIAL_GUILD_FACILITIES,
  INITIAL_MATERIALS,
  SURVEY_REGION_META,
} from './data/sevenAxesData';
import {
  AdventurerParty,
  ChronicleEntry,
  DayReport,
  DevelopmentSector,
  DispatchTransitionData,
  ElementType,
  EquipmentSlot,
  FacilityId,
  FactionId,
  FactionStanding,
  GameState,
  GuildFacilities,
  Quest,
  ScenarioRoute,
  ScenarioTrack,
  ScoutCandidate,
  SurveyRegionId,
  SurveyRegionState,
  TownDevelopment,
} from './types/game';
import {
  addProsperityToDevelopment,
  autoAssignQuests,
  drawSingleQuest,
  generateDailyQuestHand,
  generateScoutCandidates,
  getDismissSeveranceCost,
  getHealInjuryCost,
  getQuestSwapCost,
  getQuestSwapOptionPricing,
  getReputationPenaltyGold,
  getReputationRank,
  getSectorInvestCost,
  getThreatStage,
  getTotalProsperity,
  getTownLevelFromProsperity,
  getTownStage,
  INITIAL_TOWN_DEVELOPMENT,
  resolveDayDispatches,
  resolveNextScenarioQuestForDay,
} from './utils/gameLogic';
import { sortQuests } from './utils/questSort';
import {
  APP_SEMVER,
  APP_VERSION,
  ClearedRouteRecord,
  clearSavedGame,
  loadClearedRoutes,
  loadSavedGame,
  ResumableGameState,
  saveClearedRoute,
  SavedGameData,
  saveGame,
} from './utils/saveGame';
import { sound } from './utils/sound';

const INITIAL_REPUTATION = 30;
const FREE_DISMISS_REP_PENALTY = 5;
const REROLL_SCOUT_COST = 15;
const INVEST_PROSPERITY_GAIN_MIN = 25;
const INVEST_PROSPERITY_GAIN_MAX = 320;

export default function App() {
  const [gameState, setGameState] = useState<GameState>('TITLE_MENU');
  const [day, setDay] = useState<number>(1);
  const [gold, setGold] = useState<number>(100);
  const [materials, setMaterials] = useState<number>(INITIAL_MATERIALS);
  const [facilities, setFacilities] = useState<GuildFacilities>(
    INITIAL_GUILD_FACILITIES
  );
  const [factions, setFactions] = useState<FactionStanding>(
    INITIAL_FACTION_STANDING
  );
  const [surveyRegions, setSurveyRegions] = useState<SurveyRegionState[]>(() =>
    createInitialSurveyRegions()
  );
  const [surveyAssignments, setSurveyAssignments] = useState<
    Record<string, SurveyRegionId>
  >({});
  const [development, setDevelopment] = useState<TownDevelopment>(
    INITIAL_TOWN_DEVELOPMENT
  );
  const [sectorInvestCounts, setSectorInvestCounts] = useState<TownDevelopment>(
    INITIAL_TOWN_DEVELOPMENT
  );
  const [townLevel, setTownLevel] = useState<number>(1);
  const [reputation, setReputation] = useState<number>(INITIAL_REPUTATION);
  const [threat, setThreat] = useState<number>(0);
  const [freeRecruitTickets, setFreeRecruitTickets] = useState<number>(0);
  const [parties, setParties] = useState<AdventurerParty[]>(() =>
    createStarterParties()
  );
  const [deskQuests, setDeskQuests] = useState<Quest[]>([]);
  const [handCapacity, setHandCapacity] = useState<number>(() =>
    getDailyHandSize(2)
  );
  const [partyAssignments, setPartyAssignments] = useState<
    Record<string, Quest[]>
  >({});
  const [selectedQuestId, setSelectedQuestId] = useState<string | null>(null);
  const [scenarioQuest, setScenarioQuest] = useState<Quest | null>(null);
  const [bossAssaultCommitted, setBossAssaultCommitted] =
    useState<boolean>(false);
  const [detailModalQuest, setDetailModalQuest] = useState<Quest | null>(null);
  const [assignModalQuest, setAssignModalQuest] = useState<Quest | null>(null);
  const [detailPartyId, setDetailPartyId] = useState<string | null>(null);
  const [dayReport, setDayReport] = useState<DayReport | null>(null);
  const [dispatchTransition, setDispatchTransition] =
    useState<DispatchTransitionData | null>(null);
  const [chronicle, setChronicle] = useState<ChronicleEntry[]>([]);
  const [scenarioRoute, setScenarioRoute] = useState<ScenarioRoute | null>(
    null
  );
  const [activeScenarioTrack, setActiveScenarioTrack] =
    useState<ScenarioTrack>('main');
  const [completedScenarioKeys, setCompletedScenarioKeys] = useState<string[]>(
    []
  );
  const [highestTownLevel, setHighestTownLevel] = useState<number>(1);
  const [dailyQuestSwapCount, setDailyQuestSwapCount] = useState<number>(0);
  const [swapModalQuestId, setSwapModalQuestId] = useState<string | null>(null);
  const [questCooldowns, setQuestCooldowns] = useState<Record<string, number>>(
    {}
  );
  const [gameOverReason, setGameOverReason] = useState<
    'no_parties' | 'bankrupt' | 'town_collapsed'
  >('no_parties');
  const [tutorialDismissed, setTutorialDismissed] = useState<boolean>(false);
  const [victoryAcknowledged, setVictoryAcknowledged] = useState<boolean>(false);

  const [savedGame, setSavedGame] = useState<SavedGameData | null>(() =>
    loadSavedGame()
  );
  const [clearedRoutes, setClearedRoutes] = useState<
    Partial<Record<ScenarioRoute, ClearedRouteRecord>>
  >(() => loadClearedRoutes());
  const [activeArea, setActiveArea] = useState<ActiveArea>('desk');
  const [townTabRequest, setTownTabRequest] = useState<{
    tab: 'town' | 'facilities' | 'diplomacy';
    seq: number;
  } | null>(null);
  const [isSummaryFacilitiesOpen, setIsSummaryFacilitiesOpen] =
    useState<boolean>(false);
  const [summaryFacilitiesTab, setSummaryFacilitiesTab] = useState<
    'facilities' | 'diplomacy'
  >('facilities');
  const [activeServiceFacility, setActiveServiceFacility] =
    useState<ServiceFacilityId | null>(null);
  const [weeklyMarketPurchased, setWeeklyMarketPurchased] = useState<number>(0);
  const [nextPrereqEligibleWeek, setNextPrereqEligibleWeek] =
    useState<number>(3);
  const [nextBossEligibleWeek, setNextBossEligibleWeek] =
    useState<number>(1);
  const [factionFavorUsedWeek, setFactionFavorUsedWeek] = useState<
    Partial<Record<FactionId, number>>
  >({});
  const [sanctuaryWardUsedWeek, setSanctuaryWardUsedWeek] = useState<number>(0);
  const [merchantDiscountTicket, setMerchantDiscountTicket] =
    useState<boolean>(false);
  const [freeSwapBonus, setFreeSwapBonus] = useState<number>(0);
  const [isRecordsOpen, setIsRecordsOpen] = useState<boolean>(false);
  const [isPartyDrawerOpen, setIsPartyDrawerOpen] = useState<boolean>(false);
  const [isTownSheetOpen, setIsTownSheetOpen] = useState<boolean>(false);
  const [townRankUpEvent, setTownRankUpEvent] =
    useState<TownRankUpEvent | null>(null);
  const [isHelpOpen, setIsHelpOpen] = useState<boolean>(false);
  const [isScoutOpen, setIsScoutOpen] = useState<boolean>(false);
  const [isQuestDetailOpen, setIsQuestDetailOpen] = useState<boolean>(false);
  const [isPartyAssignOpen, setIsPartyAssignOpen] = useState<boolean>(false);
  const [isAssignManageMode, setIsAssignManageMode] = useState<boolean>(false);
  const [isConfirmNextDayOpen, setIsConfirmNextDayOpen] = useState<boolean>(false);
  const [isConfirmNewGameOpen, setIsConfirmNewGameOpen] = useState<boolean>(false);
  const [scoutCandidates, setScoutCandidates] = useState<ScoutCandidate[]>([]);
  const [deskImgError, setDeskImgError] = useState<boolean>(false);
  const [heroImgError, setHeroImgError] = useState<boolean>(false);
  const [isSoundMuted, setIsSoundMuted] = useState<boolean>(() => sound.isMuted());

  useEffect(() => {
    return sound.bindUnlock();
  }, []);

  const anyModalOpen =
    isRecordsOpen ||
    isPartyDrawerOpen ||
    isTownSheetOpen ||
    Boolean(townRankUpEvent) ||
    isHelpOpen ||
    isScoutOpen ||
    (isQuestDetailOpen && Boolean(detailModalQuest || deskQuests.length > 0)) ||
    Boolean(swapModalQuestId) ||
    isPartyAssignOpen ||
    isConfirmNextDayOpen ||
    isConfirmNewGameOpen ||
    Boolean(detailPartyId) ||
    gameState === 'DISPATCH_ANIMATION' ||
    gameState === 'ROUND_SUMMARY' ||
    gameState === 'SUNRISE' ||
    gameState === 'VICTORY' ||
    gameState === 'GAME_OVER';

  useEffect(() => {
    if (!anyModalOpen) return;
    const htmlEl = document.documentElement;
    const bodyEl = document.body;
    const prevHtmlOverflow = htmlEl.style.overflow;
    const prevBodyOverflow = bodyEl.style.overflow;
    htmlEl.style.overflow = 'hidden';
    bodyEl.style.overflow = 'hidden';
    return () => {
      htmlEl.style.overflow = prevHtmlOverflow;
      bodyEl.style.overflow = prevBodyOverflow;
    };
  }, [anyModalOpen]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (window.matchMedia('(min-width: 1024px)').matches) return;
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [activeArea]);

  useEffect(() => {
    if (gameState === 'TITLE_MENU') return;
    if (gameState === 'GAME_OVER') {
      clearSavedGame();
      setSavedGame(null);
      return;
    }
    const resumeState: ResumableGameState =
      gameState === 'DISPATCH_ANIMATION' ? 'ROUND_SUMMARY' : gameState;
    saveGame({
      version: 1,
      appVersion: APP_SEMVER,
      savedAt: Date.now(),
      resumeState,
      day,
      gold,
      materials,
      facilities,
      factions,
      surveyRegions,
      surveyAssignments,
      development,
      townLevel,
      reputation,
      threat,
      freeRecruitTickets,
      parties,
      deskQuests,
      handCapacity,
      partyAssignments,
      selectedQuestId,
      dayReport,
      chronicle,
      scenarioRoute,
      activeScenarioTrack,
      completedScenarioKeys,
      highestTownLevel,
      tutorialDismissed,
      victoryAcknowledged,
      sectorInvestCounts,
      dailyQuestSwapCount,
      questCooldowns,
      scenarioQuest,
      bossAssaultCommitted,
      weeklyMarketPurchased,
      nextPrereqEligibleWeek,
      nextBossEligibleWeek,
      factionFavorUsedWeek,
      sanctuaryWardUsedWeek,
      merchantDiscountTicket,
      freeSwapBonus,
    });
  }, [
    gameState,
    day,
    gold,
    materials,
    facilities,
    factions,
    surveyRegions,
    surveyAssignments,
    development,
    sectorInvestCounts,
    townLevel,
    reputation,
    threat,
    freeRecruitTickets,
    parties,
    deskQuests,
    handCapacity,
    partyAssignments,
    selectedQuestId,
    dayReport,
    chronicle,
    scenarioRoute,
    activeScenarioTrack,
    completedScenarioKeys,
    highestTownLevel,
    dailyQuestSwapCount,
    questCooldowns,
    scenarioQuest,
    bossAssaultCommitted,
    weeklyMarketPurchased,
    nextPrereqEligibleWeek,
    nextBossEligibleWeek,
    factionFavorUsedWeek,
    sanctuaryWardUsedWeek,
    merchantDiscountTicket,
    freeSwapBonus,
    tutorialDismissed,
    victoryAcknowledged,
  ]);

  const prosperity = getTotalProsperity(development);
  const currentStage = getTownStage(townLevel);
  const nextStage = TOWN_STAGES.find((s) => s.level === townLevel + 1) ?? null;
  const investProsperityGain = useMemo(() => {
    if (!nextStage) return INVEST_PROSPERITY_GAIN_MIN;
    return Math.max(
      INVEST_PROSPERITY_GAIN_MIN,
      Math.min(
        INVEST_PROSPERITY_GAIN_MAX,
        Math.round((nextStage.minProsperity - prosperity) * 0.05)
      )
    );
  }, [nextStage, prosperity]);
  const penaltyTownLevel = Math.max(townLevel, highestTownLevel);
  const repRank = getReputationRank(reputation);
  const threatStage = getThreatStage(threat, penaltyTownLevel);
  const repPenaltyGold = getReputationPenaltyGold(reputation, penaltyTownLevel);
  const healDiscountRate = getHealDiscountRate(facilities, factions);
  const healMarkup = (factions.sanctuary ?? 50) < 30 ? 0.15 : 0;
  const healInjuryCost = Math.max(
    10,
    Math.round(
      getHealInjuryCost(townLevel) * Math.max(0.45, 1 - healDiscountRate + healMarkup)
    )
  );
  const swapDiscountRate = getSwapDiscountRate(facilities);
  const normalSwapCost = Math.round(
    getQuestSwapCost(dailyQuestSwapCount) * (1 - swapDiscountRate)
  );
  const effectiveRerollScoutCost =
    (factions.explorers ?? 50) < 30
      ? Math.round(REROLL_SCOUT_COST * 1.25)
      : REROLL_SCOUT_COST;

  const sortedDeskQuests = useMemo(() => sortQuests(deskQuests), [deskQuests]);
  const deskDangerCount = useMemo(
    () =>
      deskQuests.filter(
        (q) =>
          q.isBoss ||
          q.isTrouble ||
          (!q.isScenario &&
            !q.isTrouble &&
            q.isPersistent &&
            q.persistenceKind === 'escalating')
      ).length,
    [deskQuests]
  );

  const selectedQuest = useMemo(
    () =>
      deskQuests.find((q) => q.id === selectedQuestId) ??
      sortedDeskQuests[0] ??
      null,
    [deskQuests, sortedDeskQuests, selectedQuestId]
  );

  const selectedQuestSwapCost = selectedQuest?.isTrouble
    ? (selectedQuest.hushCost ?? 90)
    : selectedQuest?.designatedPartyId
      ? (selectedQuest.cancelFee ?? 40)
      : freeSwapBonus > 0
        ? 0
        : normalSwapCost;

  const swapModalQuest = useMemo(
    () => deskQuests.find((q) => q.id === swapModalQuestId) ?? null,
    [deskQuests, swapModalQuestId]
  );

  const detailParty = useMemo(
    () => parties.find((p) => p.id === detailPartyId) ?? null,
    [parties, detailPartyId]
  );

  const totalAssignedQuestsCount = useMemo(
    () =>
      Object.values(partyAssignments).reduce(
        (sum, list) => sum + list.length,
        0
      ),
    [partyAssignments]
  );

  const activeDispatchedPartiesCount = useMemo(
    () =>
      Object.values(partyAssignments).filter((list) => list.length > 0).length,
    [partyAssignments]
  );

  const readyPartyCount = useMemo(
    () => parties.filter((p) => p.condition === 'ready').length,
    [parties]
  );

  const isAutoAssignUnlocked = townLevel >= 2;

  const canAutoAssign = useMemo(
    () =>
      !bossAssaultCommitted &&
      isAutoAssignUnlocked &&
      gameState === 'PLAYING' &&
      parties.some(
        (p) =>
          p.condition === 'ready' && (partyAssignments[p.id]?.length ?? 0) === 0
      ) &&
      deskQuests.some((q) => !q.isBoss),
    [
      bossAssaultCommitted,
      isAutoAssignUnlocked,
      gameState,
      parties,
      partyAssignments,
      deskQuests,
    ]
  );

  const ongoingPartyCount = useMemo(
    () => parties.filter((p) => p.condition === 'on_mission').length,
    [parties]
  );

  const injuredParties = useMemo(
    () => parties.filter((p) => p.condition === 'injured'),
    [parties]
  );

  const recommendedRoute = useMemo(
    () => getRecommendedRouteFromDevelopment(development),
    [development]
  );

  const scenarioProgress = useMemo(
    () =>
      getScenarioProgress(
        completedScenarioKeys,
        townLevel,
        scenarioRoute,
        development,
        activeScenarioTrack,
        parties,
        day,
        nextPrereqEligibleWeek,
        nextBossEligibleWeek
      ),
    [
      completedScenarioKeys,
      townLevel,
      scenarioRoute,
      development,
      activeScenarioTrack,
      parties,
      day,
      nextPrereqEligibleWeek,
      nextBossEligibleWeek,
    ]
  );

  const activeBossInDesk = useMemo(
    () => (scenarioQuest?.isBoss ? scenarioQuest : null),
    [scenarioQuest]
  );

  const activeBossInProgress = useMemo(
    () => Boolean(activeBossInDesk || bossAssaultCommitted),
    [activeBossInDesk, bossAssaultCommitted]
  );

  useEffect(() => {
    const isBossContext =
      (gameState === 'PLAYING' && bossAssaultCommitted) ||
      (gameState === 'DISPATCH_ANIMATION' && Boolean(activeBossInDesk));
    if (isBossContext) {
      sound.setBgmTrack('boss');
      return;
    }
    if (isSummaryFacilitiesOpen) {
      sound.setBgmTrack('town');
      return;
    }
    if (
      gameState === 'TITLE_MENU' ||
      gameState === 'ROUND_SUMMARY' ||
      gameState === 'SUNRISE' ||
      gameState === 'VICTORY' ||
      gameState === 'GAME_OVER' ||
      isRecordsOpen ||
      activeArea === 'records'
    ) {
      sound.setBgmTrack('normal');
      return;
    }
    if (activeArea === 'party' || isPartyDrawerOpen || Boolean(detailPartyId)) {
      sound.setBgmTrack('party');
      return;
    }
    if (activeArea === 'town' || isTownSheetOpen || Boolean(activeServiceFacility)) {
      sound.setBgmTrack('town');
      return;
    }
    sound.setBgmTrack('desk');
  }, [
    gameState,
    activeArea,
    bossAssaultCommitted,
    activeBossInDesk,
    isSummaryFacilitiesOpen,
    isRecordsOpen,
    isPartyDrawerOpen,
    detailPartyId,
    isTownSheetOpen,
    activeServiceFacility,
  ]);

  const tutorialTip = useMemo(() => {
    if (tutorialDismissed) return null;
    const hasAnyLv2Plus = parties.some((p) => p.level >= 2);
    const hasTroubleInHand = deskQuests.some((q) => q.isTrouble);
    return getTutorialTip(
      day,
      parties,
      hasAnyLv2Plus,
      hasTroubleInHand,
      Boolean(activeBossInDesk)
    );
  }, [tutorialDismissed, parties, deskQuests, day, activeBossInDesk]);

  function startNewGame() {
    const starterParties = createStarterParties();
    const initialScenario = resolveNextScenarioQuestForDay(
      1,
      1,
      starterParties,
      null,
      [],
      null,
      INITIAL_TOWN_DEVELOPMENT,
      'main',
      3,
      1
    );
    const initialHand = generateDailyQuestHand(
      1,
      1,
      starterParties,
      [],
      0,
      INITIAL_TOWN_DEVELOPMENT,
      [],
      null,
      undefined,
      Boolean(initialScenario?.isBoss),
      'main',
      INITIAL_REPUTATION,
      3,
      1,
      INITIAL_FACTION_STANDING
    );
    setDay(1);
    setGold(100);
    setMaterials(INITIAL_MATERIALS);
    setFacilities({ ...INITIAL_GUILD_FACILITIES });
    setFactions({ ...INITIAL_FACTION_STANDING });
    setSurveyRegions(createInitialSurveyRegions());
    setSurveyAssignments({});
    setDevelopment(INITIAL_TOWN_DEVELOPMENT);
    setSectorInvestCounts(INITIAL_TOWN_DEVELOPMENT);
    setTownLevel(1);
    setReputation(INITIAL_REPUTATION);
    setThreat(0);
    setFreeRecruitTickets(0);
    setParties(starterParties);
    setDeskQuests(initialHand);
    setScenarioQuest(initialScenario);
    setBossAssaultCommitted(false);
    setDetailModalQuest(null);
    setAssignModalQuest(null);
    setHandCapacity(getDailyHandSize(starterParties.length));
    setPartyAssignments({});
    setSelectedQuestId(sortQuests(initialHand)[0]?.id ?? null);
    setDetailPartyId(null);
    setDayReport(null);
    setDispatchTransition(null);
    setChronicle([
      {
        day: 1,
        message:
          '辺境の開拓村にギルド出張所を開いた。まずは届いた依頼を捌き、この土地の暮らしを立て直さねば。',
        kind: 'info',
      },
    ]);
    setScenarioRoute(null);
    setActiveScenarioTrack('main');
    setCompletedScenarioKeys([]);
    setHighestTownLevel(1);
    setDailyQuestSwapCount(0);
    setWeeklyMarketPurchased(0);
    setNextPrereqEligibleWeek(3);
    setNextBossEligibleWeek(1);
    setFactionFavorUsedWeek({});
    setSanctuaryWardUsedWeek(0);
    setMerchantDiscountTicket(false);
    setFreeSwapBonus(0);
    setActiveServiceFacility(null);
    setSwapModalQuestId(null);
    setQuestCooldowns({});
    setGameOverReason('no_parties');
    setTutorialDismissed(false);
    setVictoryAcknowledged(false);
    setActiveArea('desk');
    setIsRecordsOpen(false);
    setIsPartyDrawerOpen(false);
    setIsTownSheetOpen(false);
    setIsSummaryFacilitiesOpen(false);
    setSummaryFacilitiesTab('facilities');
    setTownRankUpEvent(null);
    setIsHelpOpen(false);
    setIsScoutOpen(false);
    setIsQuestDetailOpen(false);
    setIsPartyAssignOpen(false);
    setIsAssignManageMode(false);
    setIsConfirmNextDayOpen(false);
    setIsConfirmNewGameOpen(false);
    setScoutCandidates([]);
    setGameState('PLAYING');
    sound.playPaperSelect();
  }

  function resumeSavedGame() {
    const data = loadSavedGame() ?? savedGame;
    if (!data) {
      startNewGame();
      return;
    }
    const restoredTrack: ScenarioTrack = data.activeScenarioTrack ?? 'main';
    const hasScenarioInProgress =
      Object.values(data.partyAssignments).flat().some((q) => q.isScenario) ||
      data.parties.some((p) => p.activeMission?.quests.some((q) => q.isScenario));
    const restoredNextPrereqWeek = data.nextPrereqEligibleWeek ?? 1;
    const restoredNextBossWeek = data.nextBossEligibleWeek ?? 1;
    const restoredScenario = hasScenarioInProgress
      ? null
      : resolveNextScenarioQuestForDay(
          data.day,
          data.townLevel,
          data.parties,
          data.scenarioQuest ?? null,
          data.completedScenarioKeys ?? [],
          data.scenarioRoute ?? null,
          data.development,
          restoredTrack,
          restoredNextPrereqWeek,
          restoredNextBossWeek
        );
    let migratedDeskQuests = data.deskQuests.filter((q) => !q.isBoss);
    if (!hasScenarioInProgress && !restoredScenario?.isBoss) {
      const restoredProgress = getScenarioProgress(
        data.completedScenarioKeys ?? [],
        data.townLevel,
        data.scenarioRoute ?? null,
        data.development,
        restoredTrack,
        data.parties,
        data.day,
        restoredNextPrereqWeek,
        restoredNextBossWeek
      );
      const expectedPrereq =
        !restoredProgress.waitingForTownLevel &&
        !restoredProgress.waitingForAttributeThreshold &&
        !restoredProgress.waitingForPrereqPower &&
        !restoredProgress.waitingForPrereqInterval &&
        !restoredProgress.waitingForBossInterval &&
        restoredProgress.activeQuestTemplate &&
        !restoredProgress.activeQuestTemplate.isBoss
          ? restoredProgress.activeQuestTemplate
          : null;
      if (expectedPrereq) {
        const cleaned = migratedDeskQuests.filter(
          (q) => !q.isScenario || q.scenarioKey === expectedPrereq.scenarioKey
        );
        if (!cleaned.some((q) => q.scenarioKey === expectedPrereq.scenarioKey)) {
          cleaned.unshift(buildScenarioQuest(expectedPrereq, data.day));
        }
        migratedDeskQuests = cleaned;
      } else {
        migratedDeskQuests = migratedDeskQuests.filter((q) => !q.isScenario);
      }
    }
    const sortedLoaded = sortQuests(migratedDeskQuests);
    const validSelectedId =
      data.selectedQuestId &&
      migratedDeskQuests.some((q) => q.id === data.selectedQuestId)
        ? data.selectedQuestId
        : (sortedLoaded[0]?.id ?? null);
    const alreadyClearedFinal = isFinalBossCleared(
      data.completedScenarioKeys ?? [],
      data.scenarioRoute ?? null
    );

    setDay(data.day);
    setGold(data.gold);
    setMaterials(data.materials ?? INITIAL_MATERIALS);
    setFacilities(data.facilities ?? { ...INITIAL_GUILD_FACILITIES });
    setFactions(data.factions ?? { ...INITIAL_FACTION_STANDING });
    setSurveyRegions(data.surveyRegions ?? createInitialSurveyRegions());
    setSurveyAssignments(data.surveyAssignments ?? {});
    setDevelopment(data.development);
    setSectorInvestCounts(data.sectorInvestCounts ?? INITIAL_TOWN_DEVELOPMENT);
    setTownLevel(data.townLevel);
    setReputation(data.reputation);
    setThreat(data.threat);
    setFreeRecruitTickets(data.freeRecruitTickets);
    setParties(data.parties);
    setDeskQuests(migratedDeskQuests);
    setScenarioQuest(restoredScenario);
    setBossAssaultCommitted(
      Boolean(restoredScenario?.isBoss && data.bossAssaultCommitted)
    );
    setDetailModalQuest(null);
    setAssignModalQuest(null);
    setHandCapacity(data.handCapacity);
    setPartyAssignments(data.partyAssignments);
    setSelectedQuestId(validSelectedId);
    setDetailPartyId(null);
    setDayReport(data.dayReport);
    setDispatchTransition(null);
    setChronicle(data.chronicle);
    setScenarioRoute(data.scenarioRoute ?? null);
    setActiveScenarioTrack(restoredTrack);
    setCompletedScenarioKeys(data.completedScenarioKeys ?? []);
    setHighestTownLevel(
      Math.max(data.townLevel, data.highestTownLevel ?? data.townLevel)
    );
    setDailyQuestSwapCount(data.dailyQuestSwapCount ?? 0);
    setWeeklyMarketPurchased(data.weeklyMarketPurchased ?? 0);
    setNextPrereqEligibleWeek(restoredNextPrereqWeek);
    setNextBossEligibleWeek(restoredNextBossWeek);
    setFactionFavorUsedWeek(data.factionFavorUsedWeek ?? {});
    setSanctuaryWardUsedWeek(data.sanctuaryWardUsedWeek ?? 0);
    setMerchantDiscountTicket(Boolean(data.merchantDiscountTicket));
    setFreeSwapBonus(data.freeSwapBonus ?? 0);
    setActiveServiceFacility(null);
    setSwapModalQuestId(null);
    setQuestCooldowns(data.questCooldowns ?? {});
    setGameOverReason('no_parties');
    setTutorialDismissed(Boolean(data.tutorialDismissed));
    setVictoryAcknowledged(false);
    setActiveArea('desk');
    setIsRecordsOpen(false);
    setIsPartyDrawerOpen(false);
    setIsTownSheetOpen(false);
    setTownRankUpEvent(null);
    setIsHelpOpen(false);
    setIsScoutOpen(false);
    setIsQuestDetailOpen(false);
    setIsPartyAssignOpen(false);
    setIsAssignManageMode(false);
    setIsConfirmNextDayOpen(false);
    setIsConfirmNewGameOpen(false);
    setScoutCandidates([]);
    // Post-clear saves resume in PLAYING so players can continue and pick another route.
    setGameState(
      alreadyClearedFinal || data.resumeState === 'VICTORY'
        ? 'PLAYING'
        : data.resumeState
    );
    sound.playPaperSelect();
  }

  function returnToTitleMenu(clearSave = false) {
    if (clearSave) {
      clearSavedGame();
      setSavedGame(null);
    } else {
      setSavedGame(loadSavedGame());
    }
    setActiveArea('desk');
    setIsRecordsOpen(false);
    setIsPartyDrawerOpen(false);
    setIsTownSheetOpen(false);
    setTownRankUpEvent(null);
    setIsHelpOpen(false);
    setIsScoutOpen(false);
    setIsQuestDetailOpen(false);
    setIsPartyAssignOpen(false);
    setIsAssignManageMode(false);
    setIsConfirmNextDayOpen(false);
    setIsConfirmNewGameOpen(false);
    setDetailPartyId(null);
    setDispatchTransition(null);
    setGameState('TITLE_MENU');
    sound.playPaperSelect();
  }

  function handleStartFromBeginningClick() {
    if (savedGame) {
      setIsConfirmNewGameOpen(true);
      sound.playPaperSelect();
      return;
    }
    startNewGame();
  }

  function selectQuest(questId: string) {
    setSelectedQuestId(questId);
    sound.playPaperSelect();
  }

  function handleQuestCardClick(questId: string) {
    if (selectedQuest?.id === questId) {
      setDetailModalQuest(null);
      setIsQuestDetailOpen(true);
      sound.playPaperSelect();
    } else {
      selectQuest(questId);
    }
  }

  function handQuestToParty(partyId: string) {
    const handedQuest = assignModalQuest ?? selectedQuest;
    if (!handedQuest || handedQuest.isBoss || bossAssaultCommitted) return;
    if (
      handedQuest.designatedPartyId &&
      handedQuest.designatedPartyId !== partyId
    ) {
      return;
    }
    const targetParty = parties.find((p) => p.id === partyId);
    if (!targetParty || targetParty.condition !== 'ready') return;

    const currentList = partyAssignments[partyId] ?? [];
    if (currentList.length >= MAX_QUESTS_PER_PARTY) return;

    setPartyAssignments((prev) => ({
      ...prev,
      [partyId]: [...(prev[partyId] ?? []), handedQuest],
    }));
    setSurveyAssignments((prev) => {
      if (!prev[partyId]) return prev;
      const next = { ...prev };
      delete next[partyId];
      return next;
    });

    if (scenarioQuest?.id === handedQuest.id) {
      setScenarioQuest(null);
    }
    if (deskQuests.some((q) => q.id === handedQuest.id)) {
      const remaining = deskQuests.filter((q) => q.id !== handedQuest.id);
      const sortedRemaining = sortQuests(remaining);
      const sortedIdx = sortQuests(deskQuests).findIndex(
        (q) => q.id === handedQuest.id
      );
      const nextSelected =
        sortedRemaining[sortedIdx] ?? sortedRemaining[sortedIdx - 1] ?? null;
      setDeskQuests(remaining);
      setSelectedQuestId(nextSelected?.id ?? null);
    }

    setAssignModalQuest(null);
    setDetailModalQuest(null);
    setIsPartyAssignOpen(false);
    setIsAssignManageMode(false);
    setIsQuestDetailOpen(false);
    sound.playStamp();
  }

  function openAssignManager() {
    setAssignModalQuest(null);
    setIsAssignManageMode(true);
    setIsPartyAssignOpen(true);
    sound.playPaperSelect();
  }

  function toggleBossAssaultCommit() {
    if (!scenarioQuest?.isBoss) return;
    if (bossAssaultCommitted) {
      setBossAssaultCommitted(false);
      sound.playSkip();
      return;
    }
    if (readyPartyCount === 0) return;
    const queuedNormals = Object.values(partyAssignments)
      .flat()
      .filter((q) => !q.isBoss);
    if (queuedNormals.length > 0) {
      setDeskQuests((prev) => [
        ...prev,
        ...queuedNormals.filter((rq) => !prev.some((dq) => dq.id === rq.id)),
      ]);
    }
    setPartyAssignments({});
    setSurveyAssignments({});
    setBossAssaultCommitted(true);
    sound.playStamp();
  }

  function launchBossAssaultNow() {
    if (!scenarioQuest?.isBoss || readyPartyCount === 0 || gameState !== 'PLAYING') {
      return;
    }
    executeDayDispatch(true);
  }

  function switchScenarioTrack(track: ScenarioTrack) {
    if (gameState !== 'PLAYING') return;
    if (scenarioQuest?.isBoss || bossAssaultCommitted) return;
    const hasScenarioInProgress =
      Object.values(partyAssignments).flat().some((q) => q.isScenario) ||
      parties.some((p) => p.activeMission?.quests.some((q) => q.isScenario));
    if (hasScenarioInProgress) return;

    const progress = getScenarioProgress(
      completedScenarioKeys,
      townLevel,
      scenarioRoute,
      development,
      track,
      parties,
      day,
      nextPrereqEligibleWeek,
      nextBossEligibleWeek
    );
    setActiveScenarioTrack(track);
    if (
      !progress.waitingForTownLevel &&
      !progress.waitingForAttributeThreshold &&
      !progress.waitingForPrereqPower &&
      !progress.waitingForPrereqInterval &&
      !progress.waitingForBossInterval &&
      progress.activeQuestTemplate
    ) {
      if (progress.activeQuestTemplate.isBoss) {
        setScenarioQuest(buildScenarioQuest(progress.activeQuestTemplate, day));
        setDeskQuests((prev) => prev.filter((q) => !q.isScenario));
      } else {
        const nextPrereq = buildScenarioQuest(progress.activeQuestTemplate, day);
        setScenarioQuest(null);
        setDeskQuests((prev) => {
          const withoutScenario = prev.filter((q) => !q.isScenario);
          const next = [nextPrereq, ...withoutScenario];
          if (next.length > handCapacity) {
            const dropIdx = [...next]
              .reverse()
              .findIndex((q) => !q.isScenario && !q.isTrouble && !q.isPersistent);
            if (dropIdx !== -1) {
              next.splice(next.length - 1 - dropIdx, 1);
            }
          }
          return next;
        });
        setSelectedQuestId(nextPrereq.id);
      }
    }
    sound.playPaperSelect();
  }

  function discardQuestFromParty(partyId: string, questId: string) {
    const list = partyAssignments[partyId] ?? [];
    const targetQuest = list.find((q) => q.id === questId);
    if (!targetQuest) return;

    setPartyAssignments((prev) => ({
      ...prev,
      [partyId]: (prev[partyId] ?? []).filter((q) => q.id !== questId),
    }));
    if (targetQuest.isBoss) {
      setScenarioQuest(targetQuest);
    } else {
      setDeskQuests((prev) =>
        prev.some((q) => q.id === targetQuest.id) ? prev : [...prev, targetQuest]
      );
      setSelectedQuestId((curr) => curr ?? targetQuest.id);
    }
    sound.playSkip();
  }

  function handleAutoAssignQuests() {
    if (!canAutoAssign) return;
    const result = autoAssignQuests(parties, deskQuests, partyAssignments, 80);
    if (result.assignedQuestCount === 0) return;

    const sortedRemaining = sortQuests(result.remainingDeskQuests);
    setPartyAssignments(result.nextAssignments);
    setSurveyAssignments((prev) => {
      const next = { ...prev };
      for (const [pid, list] of Object.entries(result.nextAssignments)) {
        if (list.length > 0) delete next[pid];
      }
      return next;
    });
    setDeskQuests(result.remainingDeskQuests);
    setSelectedQuestId((curr) =>
      curr && result.remainingDeskQuests.some((q) => q.id === curr)
        ? curr
        : (sortedRemaining[0]?.id ?? null)
    );
    sound.playStamp();
  }

  function clearAllAssignments() {
    const returned = Object.values(partyAssignments).flat();
    if (returned.length === 0) return;
    const returnedBoss = returned.find((rq) => rq.isBoss) ?? null;
    const returnedDesk = returned.filter((rq) => !rq.isBoss);
    if (returnedBoss) {
      setScenarioQuest(returnedBoss);
    }
    const merged = [
      ...deskQuests,
      ...returnedDesk.filter((rq) => !deskQuests.some((dq) => dq.id === rq.id)),
    ];
    const sortedMerged = sortQuests(merged);
    setPartyAssignments({});
    setDeskQuests(merged);
    setSelectedQuestId((curr) => curr ?? sortedMerged[0]?.id ?? null);
    sound.playSkip();
  }

  function openScoutModal() {
    if (scoutCandidates.length === 0) {
      setScoutCandidates(
        generateScoutCandidates(parties, reputation, townLevel)
      );
    }
    setIsScoutOpen(true);
    sound.playPaperSelect();
  }

  function openRecords() {
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(min-width: 1024px)').matches
    ) {
      setIsRecordsOpen(true);
    } else {
      setActiveArea('records');
    }
    sound.playPaperSelect();
  }

  function openPartyDrawer() {
    setIsPartyDrawerOpen(true);
    sound.playPaperSelect();
  }

  function rerollScoutCandidates() {
    if (gold < effectiveRerollScoutCost) return;
    setGold((g) => g - effectiveRerollScoutCost);
    setScoutCandidates(
      generateScoutCandidates(parties, reputation, townLevel)
    );
    sound.playPaperSelect();
  }

  function hireScoutCandidate(candidate: ScoutCandidate) {
    if (parties.length >= currentStage.partyCap) return;
    const useTicket = freeRecruitTickets > 0;
    const cost = useTicket ? 0 : candidate.hireCost;
    if (gold < cost) return;

    if (useTicket) {
      setFreeRecruitTickets((t) => Math.max(0, t - 1));
    } else {
      setGold((g) => g - cost);
    }

    setParties((prev) => [...prev, candidate.party]);
    setScoutCandidates([]);
    setIsScoutOpen(false);
    setChronicle((prev) => [
      {
        day,
        message: useTicket
          ? `無料招待枠を使用し、「${candidate.party.name}（Lv.${candidate.party.level} · ${candidate.party.memberCount}名）」をギルドへ招き入れた。`
          : `契約金 ${cost}G を投じ、「${candidate.party.name}（Lv.${candidate.party.level} · ${candidate.party.memberCount}名）」と契約した。`,
        kind: 'growth',
      },
      ...prev,
    ]);
    sound.playLevelUp();
  }

  function renamePartyMember(partyId: string, memberId: string, nextName: string) {
    const cleanName = [...nextName.trim()].slice(0, 10).join('');
    if (!cleanName) return;
    setParties((prev) =>
      prev.map((p) => {
        if (p.id !== partyId) return p;
        return {
          ...p,
          members: p.members.map((m) =>
            m.id === memberId ? { ...m, name: cleanName } : m
          ),
        };
      })
    );
    sound.playPaperSelect();
  }

  function dismissParty(partyId: string, freeFallback = false) {
    const target = parties.find((p) => p.id === partyId);
    if (!target || target.condition === 'on_mission') return;
    const severanceCost = getDismissSeveranceCost(target);

    if (!freeFallback && gold < severanceCost) return;

    const rawReturned = (partyAssignments[partyId] ?? []).filter(
      (rq) => rq.designatedPartyId !== partyId
    );
    const returnedBoss = rawReturned.find((rq) => rq.isBoss) ?? null;
    const returnedQuests = rawReturned.filter((rq) => !rq.isBoss);
    if (returnedBoss) {
      setScenarioQuest(returnedBoss);
    }
    setDeskQuests((prev) => {
      const filteredPrev = prev.filter((q) => q.designatedPartyId !== partyId);
      const merged = [
        ...filteredPrev,
        ...returnedQuests.filter(
          (rq) => !filteredPrev.some((dq) => dq.id === rq.id)
        ),
      ];
      return merged;
    });
    setPartyAssignments((prev) => {
      const next = { ...prev };
      delete next[partyId];
      return next;
    });
    setSurveyAssignments((prev) => {
      if (!prev[partyId]) return prev;
      const next = { ...prev };
      delete next[partyId];
      return next;
    });

    if (freeFallback) {
      setReputation((r) => Math.max(0, r - FREE_DISMISS_REP_PENALTY));
      setChronicle((prev) => [
        {
          day,
          message: `手切れ金なしで「${target.name}（Lv.${target.level}）」との契約を解除し、ギルドの評判が ${FREE_DISMISS_REP_PENALTY} 低下した。`,
          kind: 'warning',
        },
        ...prev,
      ]);
    } else {
      setGold((g) => g - severanceCost);
      setChronicle((prev) => [
        {
          day,
          message: `手切れ金 ${severanceCost}G を支払い、「${target.name}（Lv.${target.level}）」との契約を円満解消した。`,
          kind: 'info',
        },
        ...prev,
      ]);
    }

    setParties((prev) => prev.filter((p) => p.id !== partyId));
    setDetailPartyId(null);
    sound.playSkip();
  }

  function assignPartyToSurvey(
    partyId: string,
    regionId: SurveyRegionId | null
  ) {
    if (bossAssaultCommitted) return;
    const target = parties.find((p) => p.id === partyId);
    if (!target || target.condition !== 'ready') return;

    if (!regionId) {
      setSurveyAssignments((prev) => {
        if (!prev[partyId]) return prev;
        const next = { ...prev };
        delete next[partyId];
        return next;
      });
      sound.playSkip();
      return;
    }

    const meta = SURVEY_REGION_META[regionId];
    if (townLevel < meta.unlockTownLevel) return;

    const returned = partyAssignments[partyId] ?? [];
    if (returned.length > 0) {
      const returnedBoss = returned.find((q) => q.isBoss) ?? null;
      const returnedNormals = returned.filter((q) => !q.isBoss);
      if (returnedBoss) setScenarioQuest(returnedBoss);
      if (returnedNormals.length > 0) {
        setDeskQuests((prev) => [
          ...prev,
          ...returnedNormals.filter((rq) => !prev.some((dq) => dq.id === rq.id)),
        ]);
      }
      setPartyAssignments((prev) => {
        const next = { ...prev };
        delete next[partyId];
        return next;
      });
    }

    setSurveyAssignments((prev) => ({
      ...prev,
      [partyId]: regionId,
    }));
    sound.playStamp();
  }

  function upgradeFacility(facilityId: FacilityId) {
    const curLv = facilities[facilityId] ?? 0;
    const cost = getFacilityUpgradeCost(facilityId, curLv);
    if (!cost || gold < cost.gold || materials < cost.materials) return;
    const nextLv = curLv + 1;
    setGold((g) => g - cost.gold);
    setMaterials((m) => m - cost.materials);
    setFacilities((prev) => ({
      ...prev,
      [facilityId]: nextLv,
    }));
    const meta = FACILITY_META[facilityId];
    setChronicle((prev) =>
      [
        {
          day,
          message: `【施設拡張】「${meta.name}」を Lv.${nextLv} へ拡張した（-${cost.gold}G / 資材-${cost.materials}）。`,
          kind: 'growth' as const,
        },
        ...prev,
      ].slice(0, 45)
    );
    sound.playLevelUp();
  }

  function aidFaction(factionId: FactionId) {
    const cur = factions[factionId] ?? 50;
    if (cur >= 100) return;
    const cost = getFactionAidCost(cur);
    if (gold < cost) return;
    const meta = FACTION_META[factionId];
    const nextSelf = Math.min(100, cur + 10);
    setGold((g) => g - cost);
    setFactions((prev) => ({
      ...prev,
      [factionId]: nextSelf,
    }));
    setChronicle((prev) =>
      [
        {
          day,
          message: `【人脈支援】${meta.name}へ支援物資を贈り信用 ${nextSelf} へ上昇（-${cost}G）。`,
          kind: 'info' as const,
        },
        ...prev,
      ].slice(0, 45)
    );
    sound.playSuccess();
  }

  function triggerFactionFavor(factionId: FactionId) {
    const standing = Math.round(factions[factionId] ?? 50);
    if (standing < 60) return;
    if (factionFavorUsedWeek[factionId] === day) return;
    const isIntimate = standing >= 75;
    const meta = FACTION_META[factionId];
    const favorMeta = FACTION_FAVOR_META[factionId];
    const rivalId = meta.rivalId;
    const rivalMeta = FACTION_META[rivalId];

    setFactionFavorUsedWeek((prev) => ({ ...prev, [factionId]: day }));
    setFactions((prev) => ({
      ...prev,
      [rivalId]: Math.max(0, (prev[rivalId] ?? 50) - 2),
    }));

    let detailNote = '';
    if (factionId === 'merchants') {
      const bonusGold = isIntimate ? 150 : 80;
      setGold((g) => g + bonusGold);
      setMerchantDiscountTicket(true);
      detailNote = `臨時資金 +${bonusGold}G ＆ 次の装備購入-15%割引券を獲得`;
    } else if (factionId === 'lords') {
      const threatDrop = isIntimate ? 20 : 12;
      setThreat((t) => Math.max(0, t - threatDrop));
      setParties((prev) =>
        prev.map((p) =>
          p.condition === 'ready' || p.condition === 'injured'
            ? { ...p, morale: Math.min(100, (p.morale ?? 68) + 8) }
            : p
        )
      );
      detailNote = `脅威度 -${threatDrop}% ＆ 待機部隊の士気 +8`;
    } else if (factionId === 'sanctuary') {
      if (isIntimate) {
        setParties((prev) =>
          prev.map((p) => {
            if (p.condition === 'on_mission') return p;
            const nextRec = Math.max(0, p.recoveryDays - 1);
            return {
              ...p,
              recoveryDays: nextRec,
              condition: p.condition === 'injured' && nextRec === 0 ? 'ready' : p.condition,
              fatigue: Math.max(0, (p.fatigue ?? 0) - 30),
              satisfaction: Math.min(100, (p.satisfaction ?? 70) + 5),
            };
          })
        );
        detailNote = '全待機部隊の療養-1週・疲労-30%・満足度+5';
      } else {
        const injuredSorted = parties
          .filter((p) => p.condition === 'injured')
          .sort((a, b) => b.recoveryDays - a.recoveryDays);
        const fallbackSorted = parties
          .filter((p) => p.condition !== 'on_mission')
          .sort((a, b) => (b.fatigue ?? 0) - (a.fatigue ?? 0));
        const target = injuredSorted[0] ?? fallbackSorted[0];
        if (target) {
          setParties((prev) =>
            prev.map((p) => {
              if (p.id !== target.id) return p;
              const nextRec = Math.max(0, p.recoveryDays - 1);
              return {
                ...p,
                recoveryDays: nextRec,
                condition:
                  p.condition === 'injured' && nextRec === 0 ? 'ready' : p.condition,
                fatigue: Math.max(0, (p.fatigue ?? 0) - 25),
              };
            })
          );
          detailNote = `${target.name}の療養-1週・疲労-25%`;
        } else {
          detailNote = '対象部隊が不在のため祈祷の恩恵のみ記録';
        }
      }
    } else if (factionId === 'explorers') {
      const swapGain = isIntimate ? 2 : 1;
      const surveyGain = isIntimate ? 35 : 20;
      setFreeSwapBonus((n) => n + swapGain);
      const candidates = surveyRegions.filter((r) => r.progress < 100);
      if (candidates.length > 0) {
        const picked =
          candidates[Math.floor(Math.random() * candidates.length)];
        const nextProgress = Math.min(100, picked.progress + surveyGain);
        setSurveyRegions((prev) =>
          prev.map((r) =>
            r.id === picked.id ? { ...r, progress: nextProgress } : r
          )
        );
        detailNote = `無料差し替え+${swapGain}回 ＆ 「${SURVEY_REGION_META[picked.id].name}」開拓進捗+${surveyGain}%（${nextProgress}%）`;
      } else {
        detailNote = `無料差し替え+${swapGain}回（全地域踏破済み）`;
      }
    }

    setChronicle((prev) =>
      [
        {
          day,
          message: `【特別支援：${favorMeta.title}】${meta.name}（${isIntimate ? '親密' : '友好'}）より支援を受けた。${detailNote}（${rivalMeta.name} -2）。`,
          kind: 'growth' as const,
        },
        ...prev,
      ].slice(0, 45)
    );
    sound.playSuccess();
  }

  function healPartyInjury(partyId: string) {
    if (gold < healInjuryCost) return;
    const target = parties.find((p) => p.id === partyId);
    if (!target || target.condition !== 'injured') return;
    const nextRecovery = Math.max(0, target.recoveryDays - 1);
    setGold((g) => g - healInjuryCost);
    setParties((prev) =>
      prev.map((p) =>
        p.id === partyId
          ? {
              ...p,
              recoveryDays: nextRecovery,
              condition: nextRecovery === 0 ? 'ready' : 'injured',
            }
          : p
      )
    );
    setChronicle((prev) => [
      {
        day,
        message: `${target.name}へ治療薬を差し入れ（${healInjuryCost}G）。${
          nextRecovery === 0
            ? '即時復帰が可能になった。'
            : `残り療養週数が ${nextRecovery}週へ短縮された。`
        }`,
        kind: 'info',
      },
      ...prev,
    ]);
    sound.playSuccess();
  }

  function buyFacilityEquipment(
    facilityId: 'smithy' | 'armory',
    partyId: string,
    memberId: string,
    slot: EquipmentSlot,
    tier: 1 | 2 | 3 | 4 | 5,
    isCustomOrder = false
  ) {
    const policy = getEquipmentShopPolicy(
      facilityId,
      facilities,
      factions,
      townLevel
    );
    if (!policy.unlocked || !policy.slots.includes(slot) || tier > policy.maxTier) {
      return;
    }
    if (isCustomOrder && (factions.merchants ?? 50) < 75) {
      return;
    }
    const party = parties.find((p) => p.id === partyId);
    if (!party || party.condition === 'on_mission') return;
    const member = party.members?.find((m) => m.id === memberId);
    if (!member) return;
    const baseCost = isCustomOrder
      ? Math.round(getGuildSupplyCost(tier) * 1.25)
      : getGuildSupplyCost(tier);
    const discounted = baseCost * (1 - policy.discountRate);
    const cost = Math.max(
      10,
      Math.round(merchantDiscountTicket ? discounted * 0.85 : discounted)
    );
    if (gold < cost) return;
    const newItem = isCustomOrder
      ? buildMerchantCustomOrderItem(slot, tier)
      : buildGuildSupplyItem(slot, tier);
    const check = canEquipItemOnMember(member, newItem);
    if (!check.canEquip) return;

    const usedTicket = merchantDiscountTicket;
    setGold((g) => g - cost);
    if (usedTicket) setMerchantDiscountTicket(false);
    setParties((prev) =>
      prev.map((p) => {
        if (p.id !== partyId) return p;
        return {
          ...p,
          satisfaction: Math.min(100, (p.satisfaction ?? 70) + 8),
          members: (p.members ?? []).map((m) => {
            if (m.id !== memberId) return m;
            return {
              ...m,
              equipment: {
                ...m.equipment,
                [slot]: newItem,
              },
            };
          }),
        };
      })
    );
    const slotMeta = EQUIPMENT_SLOT_META[slot];
    const shopName = FACILITY_META[facilityId].name;
    setChronicle((prev) =>
      [
        {
          day,
          message: `【${shopName}${isCustomOrder ? '・特注' : ''}】${party.name}の${member.name}に${slotMeta.slotLabel}「${newItem.name}（戦力+${newItem.power}）」を購入・支給した（-${cost}G${usedTicket ? '・割引券適用' : ''} / 満足度+8）。`,
          kind: 'growth' as const,
        },
        ...prev,
      ].slice(0, 45)
    );
    sound.playSuccess();
  }

  function trainPartyAtFacility(
    partyId: string,
    courseId: 'basic' | 'practical' | 'elite'
  ) {
    const policy = getTrainingPolicy(facilities, factions);
    const course = policy.courses.find((c) => c.id === courseId);
    if (!policy.unlocked || !course || !course.unlocked || gold < course.cost) {
      return;
    }
    const target = parties.find((p) => p.id === partyId);
    if (!target || target.condition === 'on_mission') return;
    const maxLv = getMaxLevelForParty(Boolean(target.isHeroParty));
    if (target.level >= maxLv) return;

    setGold((g) => g - course.cost);
    let leveledTo: number | null = null;
    setParties((prev) =>
      prev.map((p) => {
        if (p.id !== partyId) return p;
        const pMax = getMaxLevelForParty(Boolean(p.isHeroParty));
        let nextLevel = p.level;
        let nextExp = p.exp + course.expGain;
        let nextReq = p.nextExp;
        let nextRep = p.requiredReputation;
        while (nextExp >= nextReq && nextLevel < pMax) {
          nextExp -= nextReq;
          nextLevel += 1;
          nextReq = getExpForNextLevel(nextLevel, Boolean(p.isHeroParty));
          nextRep = Math.max(nextRep, getRequiredReputationForLevel(nextLevel));
        }
        if (nextLevel >= pMax) {
          nextExp = nextReq;
        }
        if (nextLevel > p.level) leveledTo = nextLevel;
        return {
          ...p,
          level: nextLevel,
          exp: nextExp,
          nextExp: nextReq,
          requiredReputation: nextRep,
          bondLevel: applyDiminishingBondGain(
            p.bondLevel ?? 15,
            course.bondGain
          ).nextBond,
        };
      })
    );
    setChronicle((prev) =>
      [
        {
          day,
          message: `【訓練場】${target.name}に「${course.label}」を実施した（-${course.cost}G / EXP+${course.expGain}${leveledTo ? ` / Lv.${leveledTo}昇格!` : ''}）。`,
          kind: 'growth' as const,
        },
        ...prev,
      ].slice(0, 45)
    );
    if (leveledTo) sound.playLevelUp();
    else sound.playSuccess();
  }

  function buyMaterialsAtMarket(lotId: 'small' | 'medium' | 'large') {
    const policy = getMarketPolicy(facilities, factions, weeklyMarketPurchased);
    const lot = policy.lots.find((l) => l.id === lotId);
    if (
      !policy.unlocked ||
      !lot ||
      !lot.unlocked ||
      lot.materials > policy.remainingCap ||
      gold < lot.cost
    ) {
      return;
    }
    setGold((g) => g - lot.cost);
    setMaterials((m) => m + lot.materials);
    setWeeklyMarketPurchased((n) => n + lot.materials);
    setChronicle((prev) =>
      [
        {
          day,
          message: `【取得品市場】開拓資材 +${lot.materials} を購入した（-${lot.cost}G / ${lot.label}）。`,
          kind: 'info' as const,
        },
        ...prev,
      ].slice(0, 45)
    );
    sound.playSuccess();
  }

  function startNextScenarioRoute(route: ScenarioRoute) {
    if (clearedRoutes[route]) return;
    const def = SCENARIO_ROUTES[route];
    const firstTpl = def.chapters[0].prerequisites[0];
    const newQuest = firstTpl ? buildScenarioQuest(firstTpl, day) : null;
    setScenarioRoute(route);
    setActiveScenarioTrack(route);
    setBossAssaultCommitted(false);
    setScenarioQuest(newQuest?.isBoss ? newQuest : null);
    if (newQuest && !newQuest.isBoss) {
      setDeskQuests((prev) => [
        newQuest,
        ...prev.filter((q) => !q.isScenario),
      ]);
      setSelectedQuestId(newQuest.id);
    }
    setChronicle((prev) =>
      [
        {
          day,
          message: `【新たな物語】現在のギルドを引き継ぎ、シナリオ「${def.routeTitle}」への挑戦を開始した。`,
          kind: 'growth' as const,
        },
        ...prev,
      ].slice(0, 45)
    );
    sound.playLevelUp();
  }

  function executeQuestSwap(
    targetQuest: Quest,
    targetCategory: ElementType | null,
    targetDifficulty: 1 | 2 | 3 | 4 | 5 | null = null
  ) {
    if (targetQuest.isScenario) return;
    const isSpecialSwap = Boolean(
      targetQuest.isTrouble || targetQuest.designatedPartyId
    );
    const rawSwapCost = targetQuest.isTrouble
      ? (targetQuest.hushCost ?? 90)
      : targetQuest.designatedPartyId
        ? (targetQuest.cancelFee ?? 40)
        : getQuestSwapOptionPricing(
            dailyQuestSwapCount,
            targetQuest.category,
            targetCategory
          ).cost;
    const usingFreeSwapBonus = !isSpecialSwap && freeSwapBonus > 0;
    const swapCost = usingFreeSwapBonus
      ? 0
      : isSpecialSwap
        ? rawSwapCost
        : Math.round(rawSwapCost * (1 - swapDiscountRate));
    if (gold < swapCost) return;

    const idx = deskQuests.findIndex((q) => q.id === targetQuest.id);
    if (idx === -1) return;
    const existingTitles = new Set(deskQuests.map((q) => q.title));
    const cooldownSet = new Set(
      Object.entries(questCooldowns)
        .filter(([, untilDay]) => untilDay >= day)
        .map(([title]) => title)
    );
    const replacement = drawSingleQuest(day, townLevel, existingTitles, {
      allowPersistent: false,
      allowTrouble: false,
      currentThreat: threat,
      development,
      cooldownTitles: cooldownSet,
      targetCategory,
      targetDifficulty,
    });
    const nextDesk = [...deskQuests];
    nextDesk[idx] = replacement;
    setGold((g) => g - swapCost);
    setDeskQuests(nextDesk);
    setSelectedQuestId(replacement.id);
    setSwapModalQuestId(null);
    setQuestCooldowns((prev) => {
      const next: Record<string, number> = {};
      for (const [t, untilDay] of Object.entries(prev)) {
        if (untilDay >= day) next[t] = untilDay;
      }
      next[targetQuest.title] = day + 2;
      return next;
    });

    if (targetQuest.isTrouble) {
      const threatDrop = (targetQuest.boardDaysStayed ?? 1) >= 2 ? 8 : 5;
      setThreat((t) => Math.max(0, t - threatDrop));
      setChronicle((prev) => [
        {
          day,
          message: `資金 ${swapCost}G を上乗せし、厄介ごと「${targetQuest.title}」を他へまわした（脅威度 -${threatDrop}%）。`,
          kind: 'info',
        },
        ...prev,
      ]);
      sound.playSuccess();
    } else if (targetQuest.designatedPartyId) {
      setChronicle((prev) => [
        {
          day,
          message: `キャンセル料 ${swapCost}G を支払い、「${targetQuest.designatedPartyName ?? '指定部隊'}」への指名依頼「${targetQuest.title}」を断った。`,
          kind: 'info',
        },
        ...prev,
      ]);
      sound.playSkip();
    } else if (usingFreeSwapBonus) {
      setFreeSwapBonus((n) => Math.max(0, n - 1));
      sound.playPaperSelect();
    } else {
      setDailyQuestSwapCount((c) => c + 1);
      sound.playPaperSelect();
    }
  }

  function handleSwapQuestClick() {
    if (!selectedQuest || selectedQuest.isScenario) return;
    setSwapModalQuestId(selectedQuest.id);
    sound.playPaperSelect();
  }

  function investInSector(sector: DevelopmentSector) {
    const currentCount = sectorInvestCounts[sector] ?? 0;
    const cost = getSectorInvestCost(currentCount, townLevel);
    if (gold < cost) return;
    const gain = investProsperityGain;
    const nextDev: TownDevelopment = {
      ...development,
      [sector]: development[sector] + gain,
    };
    const nextProsperity = getTotalProsperity(nextDev);
    const nextLevel = Math.max(
      townLevel,
      getTownLevelFromProsperity(nextProsperity)
    );
    const priorPeak = Math.max(townLevel, highestTownLevel);
    const nextHighest = Math.max(priorPeak, nextLevel);
    let gainedTickets = 0;
    let gainedGoldBonus = 0;
    let gainedProsperityBonus = 0;
    if (nextLevel > priorPeak) {
      for (let lv = priorPeak + 1; lv <= nextLevel; lv += 1) {
        const prevStageInfo = getTownStage(lv - 1);
        const nextStageInfo = getTownStage(lv);
        if (nextStageInfo.partyCap > prevStageInfo.partyCap) {
          gainedTickets += 1;
        }
        gainedGoldBonus += nextStageInfo.rankUpGoldBonus;
        gainedProsperityBonus += TOWN_RANK_UP_PROSPERITY_BONUS;
      }
    }
    const finalDev =
      gainedProsperityBonus > 0
        ? addProsperityToDevelopment(nextDev, gainedProsperityBonus)
        : nextDev;
    const meta = DEVELOPMENT_SECTOR_META[sector];
    setGold((g) => g - cost + gainedGoldBonus);
    setDevelopment(finalDev);

    const effectiveNextBossWeek =
      priorPeak < 2 && nextLevel >= 2
        ? Math.max(nextBossEligibleWeek, day + 1)
        : nextBossEligibleWeek;
    if (effectiveNextBossWeek !== nextBossEligibleWeek) {
      setNextBossEligibleWeek(effectiveNextBossWeek);
    }

    const hasScenarioInProgress =
      Object.values(partyAssignments).flat().some((q) => q.isScenario) ||
      parties.some((p) => p.activeMission?.quests.some((q) => q.isScenario));
    if (!hasScenarioInProgress && !scenarioQuest?.isBoss) {
      const updatedProgress = getScenarioProgress(
        completedScenarioKeys,
        nextLevel,
        scenarioRoute,
        finalDev,
        activeScenarioTrack,
        parties,
        day,
        nextPrereqEligibleWeek,
        effectiveNextBossWeek
      );
      const nextTemplate =
        !updatedProgress.waitingForTownLevel &&
        !updatedProgress.waitingForAttributeThreshold &&
        !updatedProgress.waitingForPrereqPower &&
        !updatedProgress.waitingForPrereqInterval &&
        !updatedProgress.waitingForBossInterval
          ? updatedProgress.activeQuestTemplate
          : null;
      if (nextTemplate?.isBoss) {
        const refreshedBoss = resolveNextScenarioQuestForDay(
          day,
          nextLevel,
          parties,
          scenarioQuest,
          completedScenarioKeys,
          scenarioRoute,
          finalDev,
          activeScenarioTrack,
          nextPrereqEligibleWeek,
          effectiveNextBossWeek
        );
        if (refreshedBoss?.scenarioKey !== scenarioQuest?.scenarioKey) {
          setScenarioQuest(refreshedBoss);
        }
      } else if (nextTemplate && !nextTemplate.isBoss) {
        const alreadyInHand = deskQuests.some(
          (q) => q.scenarioKey === nextTemplate.scenarioKey
        );
        if (!alreadyInHand) {
          const newPrereq = buildScenarioQuest(nextTemplate, day);
          setDeskQuests((prev) => {
            const withoutOldScenario = prev.filter((q) => !q.isScenario);
            const next = [newPrereq, ...withoutOldScenario];
            if (next.length > handCapacity) {
              const dropIdx = [...next]
                .reverse()
                .findIndex((q) => !q.isScenario && !q.isTrouble && !q.isPersistent);
              if (dropIdx !== -1) {
                next.splice(next.length - 1 - dropIdx, 1);
              }
            }
            return next;
          });
          setSelectedQuestId(newPrereq.id);
        }
      }
    }

    const logs: ChronicleEntry[] = [
      {
        day,
        message: `${meta.investLabel}へ ${cost}G を投資し、「${meta.label}」が +${gain} 上昇した（${meta.effectText}）。`,
        kind: 'growth',
      },
    ];

    if (nextLevel > townLevel) {
      setTownLevel(nextLevel);
      setHighestTownLevel(nextHighest);
      setSectorInvestCounts(INITIAL_TOWN_DEVELOPMENT);
      setScoutCandidates([]);
      if (gainedTickets > 0) {
        setFreeRecruitTickets((t) => t + gainedTickets);
      }
      const newStage = getTownStage(nextLevel);
      const rewardSummary = [
        gainedProsperityBonus > 0 ? `発展+${gainedProsperityBonus}` : null,
        gainedTickets > 0 ? `無料招待枠 +${gainedTickets}` : null,
        gainedGoldBonus > 0 ? `発展祝金 +${gainedGoldBonus}G` : null,
      ]
        .filter(Boolean)
        .join('・');
      logs.unshift({
        day,
        message: rewardSummary
          ? `投資により街が「${newStage.title}（Lv.${newStage.level}）」へ発展！ ${rewardSummary} を獲得。`
          : `投資により街が「${newStage.title}（Lv.${newStage.level}）」へ復興した。`,
        kind: 'growth',
      });
      setTownRankUpEvent({
        fromLevel: townLevel,
        toLevel: nextLevel,
        gainedTickets,
        gainedGoldBonus,
        gainedProsperityBonus,
        lockedScenarioRoute: null,
      });
      sound.playLevelUp();
    } else {
      setSectorInvestCounts((prev) => ({
        ...prev,
        [sector]: (prev[sector] ?? 0) + 1,
      }));
      sound.playSuccess();
    }

    setChronicle((prev) => [...logs, ...prev].slice(0, 45));
  }

  function executeDayDispatch(forceBossAssault = false) {
    const injuredPartyCount = parties.filter(
      (p) => p.condition === 'injured'
    ).length;
    const effectiveBossAssault = Boolean(
      (forceBossAssault || bossAssaultCommitted) &&
        scenarioQuest?.isBoss &&
        readyPartyCount > 0
    );
    const queuedReturnedNormals = effectiveBossAssault
      ? Object.values(partyAssignments)
          .flat()
          .filter((q) => !q.isBoss)
      : [];
    const effectiveDeskQuests =
      queuedReturnedNormals.length > 0
        ? [
            ...deskQuests,
            ...queuedReturnedNormals.filter(
              (rq) => !deskQuests.some((dq) => dq.id === rq.id)
            ),
          ]
        : deskQuests;
    const effectiveAssignments = effectiveBossAssault ? {} : partyAssignments;

    const surveyDispatchCount = Object.keys(surveyAssignments).length;
    const dispatchPattern =
      effectiveBossAssault ||
      totalAssignedQuestsCount > 0 ||
      surveyDispatchCount > 0
        ? 'dispatched'
        : readyPartyCount === 0
          ? 'all_busy'
          : 'no_dispatch';

    const {
      updatedParties,
      nextDevelopment,
      nextTownLevel,
      nextHighestTownLevel,
      nextReputation,
      nextThreat,
      nextMaterials,
      nextFactions,
      nextSurveyRegions,
      nextScenarioRoute,
      nextScenarioTrack,
      newlyCompletedScenarioKeys,
      newlyResolvedCooldownTitles,
      nextScenarioQuest,
      nextPrereqEligibleWeek: updatedNextPrereqEligibleWeek,
      nextBossEligibleWeek: updatedNextBossEligibleWeek,
      nextSanctuaryWardUsedWeek: updatedSanctuaryWardUsedWeek,
      report,
    } = resolveDayDispatches(
      day,
      effectiveDeskQuests,
      effectiveAssignments,
      parties,
      development,
      townLevel,
      reputation,
      threat,
      highestTownLevel,
      completedScenarioKeys,
      gold,
      scenarioRoute,
      {
        scenarioQuest,
        bossAssaultCommitted: effectiveBossAssault,
        activeScenarioTrack,
        materials,
        facilities,
        factions,
        surveyRegions,
        surveyAssignments: effectiveBossAssault ? {} : surveyAssignments,
        nextPrereqEligibleWeek,
        nextBossEligibleWeek,
        sanctuaryWardUsedWeek,
      }
    );

    if (effectiveBossAssault && queuedReturnedNormals.length > 0) {
      setDeskQuests(effectiveDeskQuests);
      setPartyAssignments({});
    }
    setSurveyAssignments({});
    setScenarioQuest(nextScenarioQuest);
    setNextPrereqEligibleWeek(updatedNextPrereqEligibleWeek);
    setNextBossEligibleWeek(updatedNextBossEligibleWeek);
    setSanctuaryWardUsedWeek(updatedSanctuaryWardUsedWeek);
    setBossAssaultCommitted(false);
    setParties(updatedParties);
    setGold((g) => Math.max(0, g + report.totalGoldDelta));
    setMaterials(nextMaterials);
    setFactions(nextFactions);
    setSurveyRegions(nextSurveyRegions);
    setDevelopment(nextDevelopment);
    setTownLevel(nextTownLevel);
    if (nextTownLevel > townLevel) {
      setSectorInvestCounts(INITIAL_TOWN_DEVELOPMENT);
    }
    setHighestTownLevel(nextHighestTownLevel);
    setReputation(nextReputation);
    setThreat(nextThreat);
    if (nextScenarioRoute !== scenarioRoute) {
      setScenarioRoute(nextScenarioRoute);
    }
    if (nextScenarioTrack !== activeScenarioTrack) {
      setActiveScenarioTrack(nextScenarioTrack);
    }
    if (newlyCompletedScenarioKeys.length > 0) {
      setCompletedScenarioKeys((prev) =>
        Array.from(new Set([...prev, ...newlyCompletedScenarioKeys]))
      );
    }
    if (newlyResolvedCooldownTitles.length > 0) {
      setQuestCooldowns((prev) => {
        const next: Record<string, number> = {};
        for (const [t, untilDay] of Object.entries(prev)) {
          if (untilDay >= day) next[t] = untilDay;
        }
        for (const title of newlyResolvedCooldownTitles) {
          next[title] = Math.max(next[title] ?? 0, day + 2);
        }
        return next;
      });
    }
    if (report.freeTicketsGained > 0) {
      setFreeRecruitTickets((t) => t + report.freeTicketsGained);
    }
    setDayReport(report);

    const newLogs: ChronicleEntry[] = [];
    if (report.townLevelAfter > report.townLevelBefore) {
      const stage = getTownStage(report.townLevelAfter);
      const bonusNote = [
        (report.rankUpProsperityBonus ?? 0) > 0
          ? `発展+${report.rankUpProsperityBonus}`
          : null,
        report.freeTicketsGained > 0
          ? `無料招待枠 +${report.freeTicketsGained}`
          : null,
        (report.rankUpGoldBonus ?? 0) > 0
          ? `発展祝金 +${report.rankUpGoldBonus}G`
          : null,
      ]
        .filter(Boolean)
        .join('・');
      newLogs.push({
        day,
        message: bonusNote
          ? `街が発展し「${stage.title}（Lv.${stage.level}）」へ昇格！ ${bonusNote} を獲得。`
          : `街が「${stage.title}（Lv.${stage.level}）」へ復興した。`,
        kind: 'growth',
      });
    } else if (report.townLevelAfter < report.townLevelBefore) {
      const stage = getTownStage(report.townLevelAfter);
      newLogs.push({
        day,
        message: `【街Lv低下】敵の襲撃により街が「${stage.title}（Lv.${stage.level}）」へ後退した！`,
        kind: 'warning',
      });
    }
    for (const ev of report.bossApproachingEvents ?? []) {
      newLogs.push({
        day,
        message: `【敵接近警告】「${ev.enemyTitle}」が街へ迫っている！ 脅威度 +${ev.threatAdded}%・評判 -${ev.repPenalty}（明日放置で発展 -${ev.raidDamageTomorrow}）。`,
        kind: 'warning',
      });
    }
    for (const ev of report.enemyRaidEvents ?? []) {
      const escText =
        (ev.consecutiveDays ?? 1) >= 2
          ? `（連週${ev.consecutiveDays}週目・被害${ev.multiplier ?? 1}倍）`
          : '';
      newLogs.push({
        day,
        message: `【敵襲】「${ev.enemyTitle}」の${
          ev.reason === 'ignored' ? '放置' : '討伐失敗'
        }${escText}により、街の発展度が ${ev.prosperityLost} 失われた！`,
        kind: 'warning',
      });
    }
    for (const title of report.completedScenarioTitles ?? []) {
      newLogs.push({
        day,
        message: `【連続任務達成】「${title}」を完了した。`,
        kind: 'growth',
      });
    }
    if (report.lockedScenarioRoute) {
      newLogs.push({
        day,
        message: `【主軸ルート確定】「${DEVELOPMENT_SECTOR_META[report.lockedScenarioRoute].label}」の属性試練を制し、「${SCENARIO_ROUTES[report.lockedScenarioRoute].routeTitle}」の第4章・最終章が開かれた！`,
        kind: 'growth',
      });
    } else if (report.defeatedAttributeRoute) {
      newLogs.push({
        day,
        message: `【属性試練制覇】「${SCENARIO_ROUTES[report.defeatedAttributeRoute].routeTitle}」の第3章ボスを討伐した！`,
        kind: 'growth',
      });
    }
    if (report.unlockedBossTitle) {
      newLogs.push({
        day,
        message: `【討伐目標出現】「${report.unlockedBossTitle}」が迫っている！`,
        kind: 'warning',
      });
    }
    if (report.finalBossDefeated) {
      newLogs.push({
        day,
        message: `【祝・完全制覇】最終目標「${report.defeatedFinalBossTitle ?? '最終決戦'}」を達成した！`,
        kind: 'growth',
      });
    }
    for (const d of report.reputationDepartures) {
      newLogs.push({
        day,
        message: `${d.partyName}（Lv.${d.partyLevel}）がギルド評判不足（要求${d.requiredReputation}）のため街を去った。`,
        kind: 'warning',
      });
    }
    for (const sd of report.satisfactionDepartures ?? []) {
      newLogs.push({
        day,
        message: `${sd.partyName}（Lv.${sd.partyLevel}）が満足度低下（${sd.satisfaction}）のため街を去った（評判-4）。`,
        kind: 'warning',
      });
    }
    for (const sr of report.surveyResolutions ?? []) {
      if (sr.milestoneCompleted) {
        newLogs.push({
          day,
          message: `【開拓完了】${sr.partyName}が「${sr.regionName}」を踏破し、ボス総力戦の解析が進んだ（資材+${sr.materialsEarned}）。`,
          kind: 'growth',
        });
      }
    }
    for (const note of report.sanctuaryWardNotes ?? []) {
      newLogs.push({
        day,
        message: note.startsWith('【聖堂の加護】') ? note : `【聖堂の加護】${note}`,
        kind: 'growth',
      });
    }
    if (report.bossAssault) {
      const ba = report.bossAssault;
      if (ba.outcome === 'great_success' || ba.outcome === 'success') {
        newLogs.push({
          day,
          message: `【総力決戦勝利】全待機${ba.readyCount}組で「${ba.quest.title}」を討伐！（+${ba.goldEarned}G / 発展+${ba.prosperityEarned}）`,
          kind: 'growth',
        });
        for (const pt of ba.participants) {
          if (pt.leveledUp) {
            newLogs.push({
              day,
              message: `${pt.partyName}がボス決戦を経て成長し Lv.${pt.levelAfter} に到達。`,
              kind: 'growth',
            });
          }
        }
      } else {
        newLogs.push({
          day,
          message: `【総力決戦敗退】「${ba.quest.title}」の討伐に失敗し、参戦部隊が負傷した。`,
          kind: 'warning',
        });
        for (const pt of ba.participants) {
          if (pt.wipedOut) {
            newLogs.push({
              day,
              message: `【悲報】${pt.partyName}がボス決戦にて全滅した。`,
              kind: 'warning',
            });
          }
        }
      }
    }
    for (const r of report.resolutions) {
      if (r.outcome === 'wiped_out') {
        newLogs.push({
          day,
          message: `【悲報】${r.partyName}が合成難度★${r.combinedDifficulty}の任務にて全滅（評判 ${r.reputationDelta}／生存部隊の機嫌 -8）。`,
          kind: 'warning',
        });
      } else {
        if (r.lostEquipmentName) {
          newLogs.push({
            day,
            message: `【装備喪失】${r.partyName}が撤退戦で${r.lostEquipmentSlotLabel ?? '装備'}「${r.lostEquipmentName}」を紛失した。`,
            kind: 'warning',
          });
        }
        if (r.leveledUp) {
          newLogs.push({
            day,
            message: `${r.partyName}が成長し Lv.${r.partyLevelAfter} に到達。`,
            kind: 'growth',
          });
        }
      }
      for (const gain of r.equipmentGains ?? []) {
        if (gain.equipped) {
          newLogs.push({
            day,
            message: `【装備更新】${r.partyName}の${gain.memberName ?? 'メンバー'}が「${gain.item.name}（戦力+${gain.item.power}）」を装備した。`,
            kind: 'growth',
          });
        } else {
          newLogs.push({
            day,
            message: `【装備換金】${r.partyName}が報酬装備「${gain.item.name}」を換金（+${gain.salvageGold ?? 0}G）。`,
            kind: 'info',
          });
        }
      }
    }
    if (report.troubleIgnoredCount > 0) {
      newLogs.push({
        day,
        message: `町の厄介ごと ${report.troubleIgnoredCount}件を放置したため、地域の脅威度が上昇した。`,
        kind: 'warning',
      });
    }
    if (
      report.resolutions.length === 0 &&
      !report.bossAssault &&
      report.ongoingMissions.length === 0 &&
      report.unrestReputationPenalty > 0
    ) {
      newLogs.push({
        day,
        message: `1組も派遣せず業務を終了。ギルド評判が ${report.unrestReputationPenalty} 低下した。`,
        kind: 'warning',
      });
    }
    for (const eq of report.escalatedQuests ?? []) {
      newLogs.push({
        day,
        message: `【放置悪化】「${eq.title}」の放置により脅威度 +${eq.threatAdded}%・分野発展 -2。`,
        kind: 'warning',
      });
    }
    if (report.returnedPersistentQuests.length > 0) {
      newLogs.push({
        day,
        message: `未完・失敗により残留依頼 ${report.returnedPersistentQuests.length}件が翌週の依頼束に残された。`,
        kind: 'warning',
      });
    }
    if ((report.securityUpkeepGold ?? 0) > 0 || (report.reputationPenaltyGold ?? 0) > 0) {
      const upkeep = report.securityUpkeepGold ?? 0;
      const repFine = report.reputationPenaltyGold ?? 0;
      const parts = [
        upkeep > 0 ? `治安対策費 -${upkeep}G` : null,
        repFine > 0 ? `不信賠償・手数料 -${repFine}G` : null,
      ].filter(Boolean);
      newLogs.push({
        day,
        message: `【運営負担】${parts.join('・')} を支払った。`,
        kind: 'warning',
      });
    }
    if (report.townCollapsed) {
      newLogs.push({
        day,
        message:
          '【防衛崩壊】ボスの連続襲撃により防衛を維持できず、街の防衛が崩壊した！',
        kind: 'warning',
      });
    }
    if (report.bankrupt) {
      newLogs.push({
        day,
        message: `【資金破綻】負担を賄えず資金が ${report.bankruptShortfall ?? 0}G 不足し、ギルド運営が立ち行かなくなった。`,
        kind: 'warning',
      });
    }
    if (newLogs.length > 0) {
      setChronicle((prev) => [...newLogs, ...prev].slice(0, 45));
    }

    const hasLevelOrTown =
      Boolean(report.finalBossDefeated) ||
      report.townLevelAfter > report.townLevelBefore ||
      Boolean(report.bossAssault?.participants.some((p) => p.leveledUp)) ||
      report.resolutions.some((r) => r.leveledUp);
    const hasLoss =
      Boolean(report.townCollapsed) ||
      Boolean(report.bankrupt) ||
      (report.enemyRaidEvents?.length ?? 0) > 0 ||
      report.townLevelAfter < report.townLevelBefore ||
      report.reputationDepartures.length > 0 ||
      (report.satisfactionDepartures?.length ?? 0) > 0 ||
      Boolean(
        report.bossAssault &&
          (report.bossAssault.outcome === 'failure' ||
            report.bossAssault.outcome === 'wiped_out')
      ) ||
      report.resolutions.some((r) => r.outcome === 'wiped_out') ||
      (report.resolutions.length > 0 &&
        report.resolutions.every((r) => r.outcome === 'failure'));

    if (hasLevelOrTown) {
      sound.playLevelUp();
    } else if (hasLoss) {
      sound.playFailure();
    } else if (
      report.bossAssault ||
      report.resolutions.length > 0 ||
      (report.surveyResolutions?.length ?? 0) > 0 ||
      report.ongoingMissions.length > 0
    ) {
      sound.playSuccess();
    } else {
      sound.playSkip();
    }

    setIsPartyAssignOpen(false);
    setIsAssignManageMode(false);
    setIsQuestDetailOpen(false);
    setDetailModalQuest(null);
    setAssignModalQuest(null);
    setIsConfirmNextDayOpen(false);
    setDispatchTransition({
      pattern: dispatchPattern,
      day,
      assignedParties: effectiveBossAssault
        ? readyPartyCount
        : activeDispatchedPartiesCount,
      assignedQuests: effectiveBossAssault ? 1 : totalAssignedQuestsCount,
      readyParties: readyPartyCount,
      ongoingParties: ongoingPartyCount,
      injuredParties: injuredPartyCount,
    });
    setGameState('DISPATCH_ANIMATION');
  }

  function completeDispatchAnimation() {
    setDispatchTransition(null);
    setGameState('ROUND_SUMMARY');
  }

  function dealNextDayHand(nextDayNumber: number) {
    const capacity = getDailyHandSize(parties.length);
    const carriedMap = new Map<string, Quest>();
    const carriedSource =
      dayReport?.updatedCarriedDeskQuests ??
      deskQuests.filter((q) => q.isPersistent);
    for (const q of carriedSource) {
      if (!q.isBoss) carriedMap.set(q.id, q);
    }
    for (const q of dayReport?.returnedPersistentQuests ?? []) {
      if (!q.isBoss) carriedMap.set(q.id, q);
    }
    const carriedQuests = Array.from(carriedMap.values()).slice(0, capacity);
    const nextCooldowns: Record<string, number> = {};
    for (const [t, untilDay] of Object.entries(questCooldowns)) {
      if (untilDay >= nextDayNumber) nextCooldowns[t] = untilDay;
    }
    const cooldownSet = new Set(Object.keys(nextCooldowns));
    const nextScenario = resolveNextScenarioQuestForDay(
      nextDayNumber,
      townLevel,
      parties,
      scenarioQuest,
      completedScenarioKeys,
      scenarioRoute,
      development,
      activeScenarioTrack,
      nextPrereqEligibleWeek,
      nextBossEligibleWeek
    );
    const freshHand = generateDailyQuestHand(
      nextDayNumber,
      townLevel,
      parties,
      carriedQuests,
      threat,
      development,
      completedScenarioKeys,
      scenarioRoute,
      cooldownSet,
      Boolean(nextScenario?.isBoss),
      activeScenarioTrack,
      reputation,
      nextPrereqEligibleWeek,
      nextBossEligibleWeek,
      factions
    );
    setDay(nextDayNumber);
    setQuestCooldowns(nextCooldowns);
    setDeskQuests(freshHand);
    setScenarioQuest(nextScenario);
    setBossAssaultCommitted(false);
    setDetailModalQuest(null);
    setAssignModalQuest(null);
    setHandCapacity(capacity);
    setDailyQuestSwapCount(0);
    setFreeSwapBonus(0);
    setWeeklyMarketPurchased(0);
    setActiveServiceFacility(null);
    setSwapModalQuestId(null);
    setPartyAssignments({});
    setSurveyAssignments({});
    setSelectedQuestId(sortQuests(freshHand)[0]?.id ?? null);
    setScoutCandidates([]);
    setDayReport(null);
    setIsPartyAssignOpen(false);
    setIsAssignManageMode(false);
    setIsQuestDetailOpen(false);
    setIsConfirmNextDayOpen(false);
    setActiveArea('desk');
    setIsRecordsOpen(false);
    setIsPartyDrawerOpen(false);
    setIsTownSheetOpen(false);
    setGameState('PLAYING');
    sound.playPaperSelect();
  }

  function handleNextDayClick() {
    if (gameState !== 'PLAYING') return;
    if (
      !bossAssaultCommitted &&
      totalAssignedQuestsCount === 0 &&
      Object.keys(surveyAssignments).length === 0 &&
      readyPartyCount > 0
    ) {
      setIsConfirmNextDayOpen(true);
      sound.playPaperSelect();
      return;
    }
    executeDayDispatch();
  }

  function proceedToNextDay() {
    if (parties.length === 0) {
      setGameOverReason('no_parties');
      setGameState('GAME_OVER');
      return;
    }
    if (dayReport?.townCollapsed) {
      setGameOverReason('town_collapsed');
      setGameState('GAME_OVER');
      return;
    }
    if (dayReport?.bankrupt) {
      setGameOverReason('bankrupt');
      setGameState('GAME_OVER');
      return;
    }
    if (dayReport?.finalBossDefeated) {
      const resolvedRoute =
        scenarioRoute ?? getRecommendedRouteFromDevelopment(development);
      const nextCleared = saveClearedRoute({
        route: resolvedRoute,
        clearedDays: day,
        clearedAt: Date.now(),
        finalProsperity: prosperity,
        finalReputation: reputation,
      });
      setClearedRoutes(nextCleared);
      setVictoryAcknowledged(false);
      setGameState('VICTORY');
      return;
    }
    sound.playSunrise();
    setGameState('SUNRISE');
  }

  function openFacilitiesTab() {
    setDetailPartyId(null);
    setIsPartyDrawerOpen(false);
    setActiveArea('town');
    setTownTabRequest((prev) => ({
      tab: 'facilities',
      seq: (prev?.seq ?? 0) + 1,
    }));
    sound.playPaperSelect();
  }

  function openDiplomacyTab() {
    if (gameState === 'ROUND_SUMMARY' && isSummaryFacilitiesOpen) {
      setSummaryFacilitiesTab('diplomacy');
      sound.playPaperSelect();
      return;
    }
    setDetailPartyId(null);
    setIsPartyDrawerOpen(false);
    setActiveArea('town');
    setTownTabRequest((prev) => ({
      tab: 'diplomacy',
      seq: (prev?.seq ?? 0) + 1,
    }));
    sound.playPaperSelect();
  }

  function closeSummaryFacilitiesAndProceed() {
    setIsSummaryFacilitiesOpen(false);
    setSummaryFacilitiesTab('facilities');
    setActiveServiceFacility(null);
    proceedToNextDay();
  }

  function completeSunrise() {
    dealNextDayHand(day + 1);
  }

  function finishVictoryAndReturnToTitle() {
    const resolvedRoute =
      scenarioRoute ?? getRecommendedRouteFromDevelopment(development);
    const nextCleared = saveClearedRoute({
      route: resolvedRoute,
      clearedDays: day,
      clearedAt: Date.now(),
      finalProsperity: prosperity,
      finalReputation: reputation,
    });
    setClearedRoutes(nextCleared);
    // Keep save data intact so the player can continue and start another scenario route.
    returnToTitleMenu(false);
  }

  const canUpgradeFatigueFacility = canUpgradeAnyFatigueFacility(
    facilities,
    gold,
    materials
  );
  const canOpenSummaryFacilities = Boolean(
    dayReport &&
      parties.length > 0 &&
      !dayReport.bankrupt &&
      !dayReport.townCollapsed &&
      !dayReport.finalBossDefeated &&
      !isFinalBossCleared(completedScenarioKeys, scenarioRoute)
  );

  const ctaLabel = bossAssaultCommitted
    ? `総力戦へ出撃（待機${readyPartyCount}組）`
    : activeDispatchedPartiesCount > 0
      ? `次の週へ（${activeDispatchedPartiesCount}組 · ${totalAssignedQuestsCount}件）`
      : '次の週へ';

  return (
    <div
      className={`relative flex min-h-dvh w-full flex-col overflow-x-clip bg-[#16110E] text-[#F5EFE6] ${
        gameState !== 'TITLE_MENU' ? 'lg:h-dvh lg:overflow-hidden' : ''
      }`}
    >
      {gameState !== 'TITLE_MENU' && !deskImgError && (
        <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
          <img
            src={DESK_TEXTURE_PATH}
            alt=""
            referrerPolicy="no-referrer"
            onError={() => setDeskImgError(true)}
            className="h-full w-full object-cover opacity-35"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#16110E]/85 via-[#16110E]/70 to-[#120D0A]/90" />
        </div>
      )}

      {/* Top Bar */}
      <header className="relative z-20 w-full shrink-0 border-b border-[#342820] bg-[#19130F]/95 backdrop-blur-xs">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-2 px-3 py-2.5 sm:gap-6 sm:px-6 sm:py-3.5">
          <div className="flex min-w-0 items-baseline gap-2">
            <span className="truncate font-display text-base font-bold tracking-wide text-[#F7EFE4] sm:text-xl whitespace-nowrap">
              辺境ギルド受付日誌
            </span>
            <span className="font-mono text-[11px] font-medium text-[#9C8B78] sm:text-xs whitespace-nowrap shrink-0">
              {APP_VERSION}
            </span>
          </div>

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={() => setIsSoundMuted(sound.toggleMute())}
              aria-pressed={isSoundMuted}
              aria-label={isSoundMuted ? 'BGMと効果音をオンにする' : 'BGMと効果音をミュートにする'}
              title={isSoundMuted ? 'サウンドON' : 'サウンドOFF（ミュート）'}
              className={`inline-flex min-h-[40px] min-w-[40px] items-center justify-center gap-1 rounded-lg border px-2 text-xs font-medium transition-colors lg:min-h-[38px] lg:min-w-0 lg:px-2.5 whitespace-nowrap shrink-0 ${
                isSoundMuted
                  ? 'border-[#4A3B2F] bg-[#1b1410] text-[#9c8b78] hover:text-[#E5D7C6]'
                  : 'border-amber-500/45 bg-amber-950/30 text-amber-200 hover:bg-amber-900/40'
              }`}
            >
              {isSoundMuted ? (
                <VolumeX size={15} aria-hidden="true" />
              ) : (
                <Volume2 size={15} aria-hidden="true" />
              )}
              <span className="hidden lg:inline">
                {isSoundMuted ? '消音中' : '音ON'}
              </span>
            </button>

            {gameState !== 'TITLE_MENU' && (
              <>
                <button
                  type="button"
                  onClick={() => setIsHelpOpen(true)}
                  className="inline-flex min-h-[40px] items-center gap-1 rounded-lg border border-[#4A3B2F] bg-[#221A14] px-2.5 text-xs font-medium text-[#E5D7C6] transition-colors hover:bg-[#2E231B] lg:hidden whitespace-nowrap shrink-0"
                >
                  <HelpCircle size={14} aria-hidden="true" />
                  <span>遊び方</span>
                </button>
                <button
                  type="button"
                  onClick={() => setIsHelpOpen(true)}
                  className="hidden min-h-[38px] items-center gap-1.5 rounded-lg border border-[#4A3B2F] bg-[#221A14] px-3 text-xs font-medium text-[#E5D7C6] transition-colors hover:bg-[#2E231B] lg:inline-flex whitespace-nowrap shrink-0"
                >
                  <HelpCircle size={14} aria-hidden="true" />
                  <span>手引き</span>
                </button>
                <button
                  type="button"
                  onClick={openRecords}
                  className="hidden min-h-[38px] items-center gap-1.5 rounded-lg border border-[#4A3B2F] bg-[#221A14] px-3 text-xs font-medium text-[#E5D7C6] transition-colors hover:bg-[#2E231B] lg:inline-flex whitespace-nowrap shrink-0"
                >
                  <ScrollText size={14} className="text-amber-400" aria-hidden="true" />
                  <span>記録</span>
                </button>
              </>
            )}
          </div>
        </div>
      </header>

      {/* TITLE MENU SCREEN */}
      {gameState === 'TITLE_MENU' && (
        <main className="relative z-10 mx-auto flex w-full max-w-[1200px] flex-1 items-center px-4 py-3.5 sm:px-6 sm:py-10">
          <div className="grid w-full grid-cols-1 items-stretch gap-4 lg:grid-cols-12 lg:gap-8">
            <div className="flex flex-col justify-center space-y-4 sm:space-y-6 lg:col-span-6">
              <div className="space-y-2 sm:space-y-3">
                <p className="text-xs font-medium tracking-wider text-amber-300">
                  ギルド運営・依頼合成シミュレーション
                </p>
                <h1 className="font-display text-2xl font-bold leading-tight text-[#FBF6EE] sm:text-4xl [text-wrap:balance]">
                  ギルドの受付として依頼を割り振り、街の運命を導きましょう。
                </h1>
                <p className="text-sm leading-relaxed text-[#CFC0AE] sm:text-base">
                  辺境の開拓村に赴任した受付係として、冒険者へ依頼を渡しながら街を育てましょう。第2章までは共通シナリオで進み、街Lv.3＆単一属性250以上で属性試練（第3章）が解放され、第4・最終章へと繋がります。
                </p>
              </div>

              {savedGame ? (
                <div className="space-y-2.5">
                  <p className="text-xs font-mono-tabular text-[#BBA993]">
                    自動保存 · 第{savedGame.day}週 · Lv.{savedGame.townLevel}{' '}
                    {getTownStage(savedGame.townLevel).title}
                    {savedGame.scenarioRoute
                      ? ` · ${SCENARIO_ROUTES[savedGame.scenarioRoute].routeTitle}`
                      : ''}
                    {' · '}所持金 {savedGame.gold}G
                  </p>
                  <div className="grid grid-cols-2 gap-2.5 sm:flex sm:flex-wrap sm:items-center sm:gap-3">
                    <button
                      type="button"
                      onClick={resumeSavedGame}
                      className="col-span-2 inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-lg bg-amber-600 px-6 text-base font-semibold text-white transition-colors hover:bg-amber-500 sm:h-12 sm:w-auto whitespace-nowrap shrink-0"
                    >
                      <span>続きから</span>
                      <ArrowRight size={18} aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={handleStartFromBeginningClick}
                      className="inline-flex min-h-[48px] w-full items-center justify-center gap-1.5 rounded-lg border border-[#4A3B2F] px-3 text-xs font-medium text-[#E5D7C6] transition-colors hover:bg-[#241C16] sm:h-12 sm:w-auto sm:px-5 sm:text-sm whitespace-nowrap shrink-0"
                    >
                      <RotateCcw size={15} aria-hidden="true" />
                      <span>はじめから</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsHelpOpen(true)}
                      className="inline-flex min-h-[48px] w-full items-center justify-center gap-1.5 rounded-lg border border-[#4A3B2F] px-3 text-xs font-medium text-[#E5D7C6] transition-colors hover:bg-[#241C16] sm:h-12 sm:w-auto sm:px-5 sm:text-sm whitespace-nowrap shrink-0"
                    >
                      <BookOpen size={15} aria-hidden="true" />
                      <span>ルール詳細を見る</span>
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center sm:gap-4">
                  <button
                    type="button"
                    onClick={startNewGame}
                    className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-lg bg-amber-600 px-6 text-base font-semibold text-white transition-colors hover:bg-amber-500 sm:h-12 sm:w-auto whitespace-nowrap shrink-0"
                  >
                    <span>はじめから</span>
                    <ArrowRight size={18} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsHelpOpen(true)}
                    className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-lg border border-[#4A3B2F] px-5 text-sm font-medium text-[#E5D7C6] transition-colors hover:bg-[#241C16] sm:h-12 sm:w-auto whitespace-nowrap shrink-0"
                  >
                    <BookOpen size={16} aria-hidden="true" />
                    <span>ルール詳細を見る</span>
                  </button>
                </div>
              )}

              <div className="rounded-lg border border-[#342820] bg-[#19130F]/90 p-3">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-[#E8DBC9]">
                    <Crown size={13} className="text-amber-300" aria-hidden="true" />
                    <span>制覇ルート記録</span>
                  </span>
                  <span className="font-mono-tabular text-[11px] text-amber-300">
                    {ROUTE_ORDER.filter((r) => Boolean(clearedRoutes[r])).length} / 6
                  </span>
                </div>
                <div className="mt-2 grid grid-cols-2 gap-1.5 sm:grid-cols-3">
                  {ROUTE_ORDER.map((routeKey) => {
                    const rec = clearedRoutes[routeKey];
                    const def = SCENARIO_ROUTES[routeKey];
                    return (
                      <div
                        key={routeKey}
                        title={
                          rec
                            ? `${def.routeTitle}（最短 第${rec.clearedDays}週で制覇）`
                            : `${def.routeTitle}（未制覇）`
                        }
                        className={`flex items-center justify-between gap-1.5 rounded border px-2 py-1 text-[11px] ${
                          rec
                            ? 'border-amber-500/40 bg-amber-950/25 text-[#F5EFE6]'
                            : 'border-[#2D231B] bg-[#140F0C] text-[#786857]'
                        }`}
                      >
                        <span className="inline-flex min-w-0 items-center gap-1.5">
                          <ElementSymbol element={routeKey} size={11} showLabel={false} />
                          <span className="truncate">{def.routeTitle}</span>
                        </span>
                        {rec && (
                          <CheckCircle2
                            size={11}
                            className="shrink-0 text-emerald-400"
                            aria-hidden="true"
                          />
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="relative h-[190px] overflow-hidden rounded-xl border border-[#3E3126] bg-[#1D1612] shadow-2xl sm:h-full sm:min-h-[300px]">
                {!heroImgError ? (
                  <img
                    src={TOWN_STAGES[0].imagePath}
                    alt="辺境の開拓村のギルド出張所"
                    referrerPolicy="no-referrer"
                    onError={() => setHeroImgError(true)}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full min-h-[300px] items-center justify-center bg-gradient-to-br from-[#2B2118] to-[#16110E] p-8">
                    <Building2 size={48} className="text-amber-400" />
                  </div>
                )}
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/45 to-transparent p-5">
                  <p className="text-xs font-mono-tabular text-amber-300">
                    初期状態 · 登録パーティー 2組（上限3組） · 手元カード 6〜8枚
                  </p>
                  <p className="font-display text-lg font-bold text-white">
                    {TOWN_STAGES[0].title}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </main>
      )}

      {/* ACTIVE PLAY WORKSPACE */}
      {gameState !== 'TITLE_MENU' && (
        <>
          <MobileHud
            day={day}
            gold={gold}
            materials={materials}
            townLevel={townLevel}
            currentStageTitle={currentStage.title}
            prosperity={prosperity}
            prosperityGoal={nextStage ? nextStage.minProsperity : null}
            reputation={reputation}
            repLabel={repRank.label}
            repColorClass={repRank.colorClass}
            repPenaltyGold={repPenaltyGold}
            threat={threat}
            threatLabel={threatStage.label}
            threatColorClass={threatStage.colorClass}
            freeRecruitTickets={freeRecruitTickets}
            partiesLength={parties.length}
            readyPartyCount={readyPartyCount}
            ongoingPartyCount={ongoingPartyCount}
            onOpenRecords={openRecords}
          />

          <DesktopHud
            day={day}
            gold={gold}
            materials={materials}
            townLevel={townLevel}
            currentStageTitle={currentStage.title}
            prosperity={prosperity}
            prosperityGoal={nextStage ? nextStage.minProsperity : null}
            reputation={reputation}
            repLabel={repRank.label}
            repColorClass={repRank.colorClass}
            repPenaltyGold={repPenaltyGold}
            threat={threat}
            threatLabel={threatStage.label}
            threatColorClass={threatStage.colorClass}
            freeRecruitTickets={freeRecruitTickets}
            partiesLength={parties.length}
            readyPartyCount={readyPartyCount}
            ongoingPartyCount={ongoingPartyCount}
            onOpenRecords={openRecords}
            onOpenPartyDrawer={openPartyDrawer}
          />

          <main className="relative flex min-h-0 w-full flex-1 flex-col lg:mx-auto lg:max-w-[1440px]">
            <div className="min-h-0 pb-[calc(7.25rem+env(safe-area-inset-bottom))] lg:hidden">
              {activeArea === 'desk' && (
                <div className="px-3 pt-3">
                  <DeskView
                    variant="mobile"
                    scenarioProgress={scenarioProgress}
                    recommendedRoute={recommendedRoute}
                    activeBossInProgress={activeBossInProgress}
                    scenarioQuest={scenarioQuest}
                    parties={parties}
                    partyAssignments={partyAssignments}
                    townLevel={townLevel}
                    reputation={reputation}
                    facilities={facilities}
                    factions={factions}
                    surveyRegions={surveyRegions}
                    surveyAssignments={surveyAssignments}
                    onAssignSurvey={assignPartyToSurvey}
                    bossAssaultCommitted={bossAssaultCommitted}
                    onOpenScenarioDetail={(q) => {
                      setDetailModalQuest(q);
                      setIsQuestDetailOpen(true);
                      sound.playPaperSelect();
                    }}
                    onToggleBossAssault={toggleBossAssaultCommit}
                    onLaunchBossAssaultNow={launchBossAssaultNow}
                    onSwitchScenarioTrack={switchScenarioTrack}
                    clearedRoutes={clearedRoutes}
                    onStartNextScenarioRoute={startNextScenarioRoute}
                    tutorialTip={tutorialTip}
                    onDismissTutorial={() => setTutorialDismissed(true)}
                    sortedQuests={sortedDeskQuests}
                    deskQuestCount={deskQuests.length}
                    handCapacity={handCapacity}
                    selectedQuest={selectedQuest}
                    selectedQuestId={selectedQuest?.id ?? null}
                    deskDangerCount={deskDangerCount}
                    onSelectQuest={handleQuestCardClick}
                    onOpenQuestDetail={() => {
                      setDetailModalQuest(null);
                      setIsQuestDetailOpen(true);
                      sound.playPaperSelect();
                    }}
                    onOpenAssign={() => {
                      setAssignModalQuest(null);
                      setIsAssignManageMode(false);
                      setIsPartyAssignOpen(true);
                      sound.playPaperSelect();
                    }}
                    canAutoAssign={canAutoAssign}
                    isAutoAssignUnlocked={isAutoAssignUnlocked}
                    onAutoAssign={handleAutoAssignQuests}
                    gold={gold}
                    swapCost={selectedQuestSwapCost}
                    dailySwapCount={dailyQuestSwapCount}
                    onSwapQuest={handleSwapQuestClick}
                    openPartySlots={Math.max(0, currentStage.partyCap - parties.length)}
                    freeRecruitTickets={freeRecruitTickets}
                    onOpenScout={openScoutModal}
                    injuredParties={injuredParties}
                    healCost={healInjuryCost}
                    onOpenParty={() => {
                      setActiveArea('party');
                      sound.playPaperSelect();
                    }}
                    onOpenFacilities={openFacilitiesTab}
                    canUpgradeFatigueFacility={canUpgradeFatigueFacility}
                  />
                </div>
              )}

              {activeArea === 'town' && (
                <div className="px-3 pt-3">
                  <TownPanel
                    townLevel={townLevel}
                    prosperity={prosperity}
                    development={development}
                    sectorInvestCounts={sectorInvestCounts}
                    scenarioRoute={scenarioRoute}
                    recommendedRoute={recommendedRoute}
                    day={day}
                    gold={gold}
                    materials={materials}
                    facilities={facilities}
                    factions={factions}
                    investProsperityGain={investProsperityGain}
                    onInvestSector={investInSector}
                    onUpgradeFacility={upgradeFacility}
                    onOpenFacilityService={setActiveServiceFacility}
                    onAidFaction={aidFaction}
                    factionFavorUsedWeek={factionFavorUsedWeek}
                    sanctuaryWardUsedWeek={sanctuaryWardUsedWeek}
                    onTriggerFactionFavor={triggerFactionFavor}
                    onOpenHelp={() => setIsHelpOpen(true)}
                    onModalOpenChange={setIsTownSheetOpen}
                    tabRequest={townTabRequest}
                  />
                </div>
              )}

              {activeArea === 'party' && (
                <div className="px-3 pt-3">
                  <PartyPanel
                    parties={parties}
                    partyAssignments={partyAssignments}
                    surveyAssignments={surveyAssignments}
                    partyCap={currentStage.partyCap}
                    chronicle={chronicle}
                    reputation={reputation}
                    townLevel={townLevel}
                    gold={gold}
                    freeTickets={freeRecruitTickets}
                    healCost={healInjuryCost}
                    bossAssaultCommitted={bossAssaultCommitted}
                    onOpenDetail={(partyId) => setDetailPartyId(partyId)}
                    onHealInjury={healPartyInjury}
                    onOpenScout={openScoutModal}
                    onOpenRecords={openRecords}
                    onOpenFacilities={openFacilitiesTab}
                    canUpgradeFatigueFacility={canUpgradeFatigueFacility}
                  />
                </div>
              )}

              {activeArea === 'records' && (
                <div className="px-3 pt-3">
                  <RecordsView
                    day={day}
                    reputation={reputation}
                    threat={threat}
                    townLevel={townLevel}
                    highestTownLevel={highestTownLevel}
                    parties={parties}
                    partyAssignments={partyAssignments}
                    chronicle={chronicle}
                    freeTickets={freeRecruitTickets}
                    onOpenPartyDetail={(partyId) => setDetailPartyId(partyId)}
                    onOpenScout={openScoutModal}
                    onOpenHelp={() => setIsHelpOpen(true)}
                  />
                </div>
              )}
            </div>

            <div className="hidden min-h-0 flex-1 gap-3 px-4 py-3 lg:grid lg:grid-cols-[240px_minmax(0,1fr)] xl:grid-cols-[280px_minmax(0,1fr)_320px]">
              <aside
                aria-label="街と目標"
                className="desk-scroll min-h-0 space-y-3 overflow-y-auto pb-2 pr-1"
              >
                <TownPanel
                  townLevel={townLevel}
                  prosperity={prosperity}
                  development={development}
                  sectorInvestCounts={sectorInvestCounts}
                  scenarioRoute={scenarioRoute}
                  recommendedRoute={recommendedRoute}
                  day={day}
                  gold={gold}
                  materials={materials}
                  facilities={facilities}
                  factions={factions}
                  investProsperityGain={investProsperityGain}
                  onInvestSector={investInSector}
                  onUpgradeFacility={upgradeFacility}
                  onOpenFacilityService={setActiveServiceFacility}
                  onAidFaction={aidFaction}
                  factionFavorUsedWeek={factionFavorUsedWeek}
                  sanctuaryWardUsedWeek={sanctuaryWardUsedWeek}
                  onTriggerFactionFavor={triggerFactionFavor}
                  onOpenHelp={() => setIsHelpOpen(true)}
                  onModalOpenChange={setIsTownSheetOpen}
                  tabRequest={townTabRequest}
                />
                {injuredParties.length > 0 && (
                  <PartyInjuryNotice
                    compact
                    injuredParties={injuredParties}
                    healCost={healInjuryCost}
                    onOpen={openPartyDrawer}
                  />
                )}
                {parties.length < currentStage.partyCap && (
                  <PartyContractNotice
                    compact
                    openSlots={currentStage.partyCap - parties.length}
                    freeTickets={freeRecruitTickets}
                    onOpen={openScoutModal}
                  />
                )}
                <ChapterObjectiveCard
                  scenarioProgress={scenarioProgress}
                  activeBossInProgress={activeBossInProgress}
                  bossAssaultCommitted={bossAssaultCommitted}
                  recommendedRoute={recommendedRoute}
                  development={development}
                />
                {tutorialTip && (
                  <TutorialTip
                    tip={tutorialTip}
                    onDismiss={() => setTutorialDismissed(true)}
                  />
                )}
              </aside>

              <section
                aria-label="依頼掲示板"
                className="desk-scroll min-h-0 overflow-y-auto pb-2 pr-1"
              >
                <DeskView
                  variant="desktop"
                  scenarioProgress={scenarioProgress}
                  recommendedRoute={recommendedRoute}
                  activeBossInProgress={activeBossInProgress}
                  scenarioQuest={scenarioQuest}
                  parties={parties}
                  partyAssignments={partyAssignments}
                  townLevel={townLevel}
                  reputation={reputation}
                  facilities={facilities}
                  factions={factions}
                  surveyRegions={surveyRegions}
                  surveyAssignments={surveyAssignments}
                  onAssignSurvey={assignPartyToSurvey}
                  bossAssaultCommitted={bossAssaultCommitted}
                  onOpenScenarioDetail={(q) => {
                    setDetailModalQuest(q);
                    setIsQuestDetailOpen(true);
                    sound.playPaperSelect();
                  }}
                  onToggleBossAssault={toggleBossAssaultCommit}
                  onLaunchBossAssaultNow={launchBossAssaultNow}
                  onSwitchScenarioTrack={switchScenarioTrack}
                  clearedRoutes={clearedRoutes}
                  onStartNextScenarioRoute={startNextScenarioRoute}
                  tutorialTip={tutorialTip}
                  onDismissTutorial={() => setTutorialDismissed(true)}
                  sortedQuests={sortedDeskQuests}
                  deskQuestCount={deskQuests.length}
                  handCapacity={handCapacity}
                  selectedQuest={selectedQuest}
                  selectedQuestId={selectedQuest?.id ?? null}
                  deskDangerCount={deskDangerCount}
                  onSelectQuest={handleQuestCardClick}
                  onOpenQuestDetail={() => {
                    setDetailModalQuest(null);
                    setIsQuestDetailOpen(true);
                    sound.playPaperSelect();
                  }}
                  onOpenAssign={() => {
                    setAssignModalQuest(null);
                    setIsAssignManageMode(false);
                    setIsPartyAssignOpen(true);
                    sound.playPaperSelect();
                  }}
                  canAutoAssign={canAutoAssign}
                  isAutoAssignUnlocked={isAutoAssignUnlocked}
                  onAutoAssign={handleAutoAssignQuests}
                  gold={gold}
                  swapCost={selectedQuestSwapCost}
                  dailySwapCount={dailyQuestSwapCount}
                  onSwapQuest={handleSwapQuestClick}
                  openPartySlots={Math.max(0, currentStage.partyCap - parties.length)}
                  freeRecruitTickets={freeRecruitTickets}
                  onOpenScout={openScoutModal}
                  injuredParties={injuredParties}
                  healCost={healInjuryCost}
                  onOpenParty={() => {
                    setActiveArea('party');
                    sound.playPaperSelect();
                  }}
                  onOpenFacilities={openFacilitiesTab}
                  canUpgradeFatigueFacility={canUpgradeFatigueFacility}
                />
              </section>

              <aside
                aria-label="契約部隊"
                className="desk-scroll hidden min-h-0 overflow-y-auto pb-2 pr-1 xl:block"
              >
                <PartyPanel
                  parties={parties}
                  partyAssignments={partyAssignments}
                  surveyAssignments={surveyAssignments}
                  partyCap={currentStage.partyCap}
                  chronicle={chronicle}
                  reputation={reputation}
                  townLevel={townLevel}
                  gold={gold}
                  freeTickets={freeRecruitTickets}
                  healCost={healInjuryCost}
                  bossAssaultCommitted={bossAssaultCommitted}
                  onOpenDetail={(partyId) => setDetailPartyId(partyId)}
                  onHealInjury={healPartyInjury}
                  onOpenScout={openScoutModal}
                  onOpenRecords={openRecords}
                  onOpenFacilities={openFacilitiesTab}
                  canUpgradeFatigueFacility={canUpgradeFatigueFacility}
                />
              </aside>
            </div>
          </main>

          <CommandBar
            assignedQuestCount={totalAssignedQuestsCount}
            assignedPartyCount={activeDispatchedPartiesCount}
            onOpenAssignments={openAssignManager}
            canAutoAssign={canAutoAssign}
            isAutoAssignUnlocked={isAutoAssignUnlocked}
            onAutoAssign={handleAutoAssignQuests}
            canDispatch={gameState === 'PLAYING'}
            onNextDay={handleNextDayClick}
            ctaLabel={ctaLabel}
            bossAssaultCommitted={bossAssaultCommitted}
            bossReadyCount={readyPartyCount}
          />

          <MobileDock
            activeArea={activeArea}
            onChangeArea={(area) => {
              setActiveArea(area);
              sound.playPaperSelect();
            }}
            assignedQuestCount={totalAssignedQuestsCount}
            assignedPartyCount={activeDispatchedPartiesCount}
            onOpenAssignments={openAssignManager}
            canDispatch={gameState === 'PLAYING'}
            onNextDay={handleNextDayClick}
            injuredPartyCount={injuredParties.length}
            bossAssaultCommitted={bossAssaultCommitted}
            bossReadyCount={readyPartyCount}
          />

          {isRecordsOpen && (
            <div className="fixed inset-0 z-40 hidden lg:block">
              <button
                type="button"
                aria-label="記録を閉じる"
                onClick={() => setIsRecordsOpen(false)}
                className="absolute inset-0 bg-black/60 backdrop-blur-xs"
              />
              <aside
                role="dialog"
                aria-modal="true"
                aria-label="記録"
                className="absolute inset-y-0 right-0 flex w-[400px] max-w-[92vw] flex-col border-l border-[#4A3B2F] bg-[#16110E] shadow-2xl"
              >
                <div className="flex shrink-0 items-center justify-between gap-2 border-b border-[#342820] px-4 py-3">
                  <h2 className="inline-flex items-center gap-2 font-display text-base font-bold">
                    <ScrollText size={17} className="text-amber-400" aria-hidden="true" />
                    <span>記録</span>
                  </h2>
                  <button
                    type="button"
                    onClick={() => setIsRecordsOpen(false)}
                    className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-lg border border-rose-400/80 bg-rose-700 px-3.5 text-xs font-bold text-white shadow-sm transition-colors hover:bg-rose-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-300"
                  >
                    <X size={15} aria-hidden="true" />
                    <span>閉じる</span>
                  </button>
                </div>
                <div className="desk-scroll flex-1 overflow-y-auto p-3">
                  <RecordsView
                    day={day}
                    reputation={reputation}
                    threat={threat}
                    townLevel={townLevel}
                    highestTownLevel={highestTownLevel}
                    parties={parties}
                    partyAssignments={partyAssignments}
                    chronicle={chronicle}
                    freeTickets={freeRecruitTickets}
                    onOpenPartyDetail={(partyId) => setDetailPartyId(partyId)}
                    onOpenScout={openScoutModal}
                    onOpenHelp={() => setIsHelpOpen(true)}
                  />
                </div>
              </aside>
            </div>
          )}

          {isPartyDrawerOpen && (
            <div className="fixed inset-0 z-40 hidden lg:block">
              <button
                type="button"
                aria-label="部隊を閉じる"
                onClick={() => setIsPartyDrawerOpen(false)}
                className="absolute inset-0 bg-black/60 backdrop-blur-xs"
              />
              <aside
                role="dialog"
                aria-modal="true"
                aria-label="契約部隊"
                className="absolute inset-y-0 right-0 flex w-[340px] max-w-[92vw] flex-col border-l border-[#4A3B2F] bg-[#16110E] shadow-2xl"
              >
                <div className="flex shrink-0 items-center justify-between gap-2 border-b border-[#342820] px-4 py-3">
                  <h2 className="font-display text-base font-bold">
                    契約部隊
                    <span className="ml-2 font-mono-tabular text-xs font-semibold text-[#bba993]">
                      {parties.length}/{currentStage.partyCap}組
                    </span>
                  </h2>
                  <button
                    type="button"
                    onClick={() => setIsPartyDrawerOpen(false)}
                    className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-lg border border-rose-400/80 bg-rose-700 px-3.5 text-xs font-bold text-white shadow-sm transition-colors hover:bg-rose-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-300"
                  >
                    <X size={15} aria-hidden="true" />
                    <span>閉じる</span>
                  </button>
                </div>
                <div className="desk-scroll min-h-0 flex-1 overflow-y-auto p-2.5">
                  <PartyPanel
                    embedded
                    parties={parties}
                    partyAssignments={partyAssignments}
                    surveyAssignments={surveyAssignments}
                    partyCap={currentStage.partyCap}
                    chronicle={chronicle}
                    reputation={reputation}
                    townLevel={townLevel}
                    gold={gold}
                    freeTickets={freeRecruitTickets}
                    healCost={healInjuryCost}
                    bossAssaultCommitted={bossAssaultCommitted}
                    onOpenDetail={(partyId) => {
                      setIsPartyDrawerOpen(false);
                      setDetailPartyId(partyId);
                    }}
                    onHealInjury={healPartyInjury}
                    onOpenScout={openScoutModal}
                    onOpenRecords={() => {
                      setIsPartyDrawerOpen(false);
                      setIsRecordsOpen(true);
                    }}
                    onOpenFacilities={openFacilitiesTab}
                    canUpgradeFatigueFacility={canUpgradeFatigueFacility}
                  />
                </div>
              </aside>
            </div>
          )}
        </>
      )}

      {/* CONFIRM NEXT DAY WITHOUT ASSIGNMENT MODAL */}
      {isConfirmNextDayOpen && (
        <div
          className="fixed inset-0 z-[65] flex items-center justify-center bg-black/80 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirm-next-day-title"
        >
          <div className="w-full max-w-sm overflow-hidden rounded-xl border border-[#4A3B2F] bg-[#211A15] p-5 text-[#F5EFE6] shadow-2xl">
            <h2
              id="confirm-next-day-title"
              className="font-display text-base font-bold text-amber-200"
            >
              確認
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-[#E5D7C6]">
              パーティーへの依頼書を割り振らずに１日を終わります。よろしいですか？
            </p>
            <div className="mt-5 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setIsConfirmNextDayOpen(false)}
                className="inline-flex min-h-[42px] items-center justify-center rounded-lg border border-[#4A3B2F] px-4 text-xs font-medium text-[#E5D7C6] transition-colors hover:bg-[#31261E] whitespace-nowrap"
              >
                キャンセル
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsConfirmNextDayOpen(false);
                  executeDayDispatch();
                }}
                className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-lg bg-amber-600 px-4 text-xs font-semibold text-white transition-colors hover:bg-amber-500 whitespace-nowrap"
              >
                <span>次の週へ</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CONFIRM START NEW GAME OVERWRITING SAVE MODAL */}
      {isConfirmNewGameOpen && savedGame && (
        <div
          className="fixed inset-0 z-[65] flex items-center justify-center bg-black/80 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirm-new-game-title"
        >
          <div className="w-full max-w-sm overflow-hidden rounded-xl border border-[#4A3B2F] bg-[#211A15] p-5 text-[#F5EFE6] shadow-2xl">
            <h2
              id="confirm-new-game-title"
              className="font-display text-base font-bold text-amber-200"
            >
              確認
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-[#E5D7C6]">
              自動保存された進行データ（第{savedGame.day}週 · Lv.{savedGame.townLevel}）があります。はじめから新しく開始しますか？
            </p>
            <div className="mt-5 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setIsConfirmNewGameOpen(false)}
                className="inline-flex min-h-[42px] items-center justify-center rounded-lg border border-[#4A3B2F] px-4 text-xs font-medium text-[#E5D7C6] transition-colors hover:bg-[#31261E] whitespace-nowrap"
              >
                キャンセル
              </button>
              <button
                type="button"
                onClick={startNewGame}
                className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-lg bg-amber-600 px-4 text-xs font-semibold text-white transition-colors hover:bg-amber-500 whitespace-nowrap"
              >
                <span>はじめから開始</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* DISPATCH / SUNRISE TRANSITION OVERLAYS */}
      {gameState === 'DISPATCH_ANIMATION' && dispatchTransition && (
        <DayTransitionOverlay
          key="dispatch"
          kind="dispatch"
          day={day}
          transition={dispatchTransition}
          onComplete={completeDispatchAnimation}
        />
      )}
      {gameState === 'SUNRISE' && (
        <DayTransitionOverlay
          key="sunrise"
          kind="sunrise"
          day={day}
          nextDay={day + 1}
          onComplete={completeSunrise}
        />
      )}

      {/* EVENING ROUND SUMMARY MODAL */}
      {gameState === 'ROUND_SUMMARY' && !isSummaryFacilitiesOpen && (
        <RoundSummaryModal
          report={dayReport}
          onProceed={proceedToNextDay}
          canUpgradeFatigueFacility={canUpgradeFatigueFacility}
          onOpenFacilities={
            canOpenSummaryFacilities
              ? () => {
                  setSummaryFacilitiesTab('facilities');
                  setIsSummaryFacilitiesOpen(true);
                  sound.playPaperSelect();
                }
              : undefined
          }
        />
      )}

      {/* POST-SUMMARY FACILITIES & DIPLOMACY SHEET (closes straight into next week) */}
      <SheetFrame
        open={gameState === 'ROUND_SUMMARY' && isSummaryFacilitiesOpen}
        onClose={closeSummaryFacilitiesAndProceed}
        title={
          summaryFacilitiesTab === 'facilities'
            ? 'ギルド施設拡張'
            : '各勢力との人脈・信用'
        }
        subtitle="準備を終えてこの画面を閉じると翌週へ進みます"
        icon={
          summaryFacilitiesTab === 'facilities' ? (
            <Hammer size={18} className="shrink-0 text-amber-400" aria-hidden="true" />
          ) : (
            <Handshake size={18} className="shrink-0 text-amber-400" aria-hidden="true" />
          )
        }
        size="lg"
        footer={
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <p className="text-[11px] text-[#a89681]">
              準備を終えたら閉じると翌週へ進みます
            </p>
            <button
              type="button"
              onClick={closeSummaryFacilitiesAndProceed}
              className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg bg-amber-600 px-5 text-sm font-bold text-white shadow-sm transition-colors hover:bg-amber-500"
            >
              <span>閉じて翌週へ</span>
              <ArrowRight size={15} aria-hidden="true" />
            </button>
          </div>
        }
      >
        <div
          className="grid grid-cols-2 border-b border-[#33271e] bg-[#16100c]"
          role="tablist"
          aria-label="施設・人脈の切り替え"
        >
          <button
            type="button"
            role="tab"
            aria-selected={summaryFacilitiesTab === 'facilities'}
            onClick={() => setSummaryFacilitiesTab('facilities')}
            className={`flex min-h-[40px] items-center justify-center gap-1.5 border-b-2 px-2 text-xs font-semibold transition-colors ${
              summaryFacilitiesTab === 'facilities'
                ? 'border-amber-400 bg-panel text-amber-200'
                : 'border-transparent text-[#9e8c77] hover:text-ink'
            }`}
          >
            <Hammer size={13} aria-hidden="true" />
            <span>施設</span>
            {(() => {
              const upgradeableCount = FACILITY_ORDER.filter((id) => {
                const cost = getFacilityUpgradeCost(id, facilities[id] ?? 0);
                return (
                  cost !== null && gold >= cost.gold && materials >= cost.materials
                );
              }).length;
              return upgradeableCount > 0 ? (
                <span className="font-mono-tabular text-[11px] text-emerald-300">
                  +{upgradeableCount}
                </span>
              ) : null;
            })()}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={summaryFacilitiesTab === 'diplomacy'}
            onClick={() => setSummaryFacilitiesTab('diplomacy')}
            className={`flex min-h-[40px] items-center justify-center gap-1.5 border-b-2 px-2 text-xs font-semibold transition-colors ${
              summaryFacilitiesTab === 'diplomacy'
                ? 'border-amber-400 bg-panel text-amber-200'
                : 'border-transparent text-[#9e8c77] hover:text-ink'
            }`}
          >
            <Handshake size={13} aria-hidden="true" />
            <span>人脈</span>
            {(() => {
              const alertCount = FACTION_ORDER.filter(
                (id) => (factions[id] ?? 50) < 35
              ).length;
              return alertCount > 0 ? (
                <span className="font-mono-tabular text-[11px] text-rose-300">
                  !{alertCount}
                </span>
              ) : null;
            })()}
          </button>
        </div>

        {summaryFacilitiesTab === 'facilities' ? (
          <FacilitiesList
            gold={gold}
            materials={materials}
            facilities={facilities}
            factions={factions}
            onUpgradeFacility={upgradeFacility}
            onOpenService={setActiveServiceFacility}
            highlightFatigueFacilities
          />
        ) : (
          <DiplomacyList
            gold={gold}
            factions={factions}
            day={day}
            factionFavorUsedWeek={factionFavorUsedWeek}
            sanctuaryWardUsedWeek={sanctuaryWardUsedWeek}
            onAidFaction={aidFaction}
            onTriggerFactionFavor={triggerFactionFavor}
          />
        )}
      </SheetFrame>

      {/* INTERACTIVE FACILITY SERVICE MODAL (smithy/armory/training/market) */}
      <FacilityServiceModal
        facilityId={activeServiceFacility}
        townLevel={townLevel}
        gold={gold}
        materials={materials}
        facilities={facilities}
        factions={factions}
        parties={parties}
        weeklyMarketPurchased={weeklyMarketPurchased}
        merchantDiscountTicket={merchantDiscountTicket}
        onBuyEquipment={buyFacilityEquipment}
        onTrainParty={trainPartyAtFacility}
        onBuyMaterials={buyMaterialsAtMarket}
        onOpenDiplomacy={openDiplomacyTab}
        onClose={() => setActiveServiceFacility(null)}
      />

      {/* QUEST DETAIL POPUP MODAL */}
      <QuestDetailModal
        quest={detailModalQuest ?? selectedQuest}
        isOpen={isQuestDetailOpen}
        gold={gold}
        swapCost={selectedQuestSwapCost}
        dailySwapCount={dailyQuestSwapCount}
        parties={parties}
        townLevel={townLevel}
        facilities={facilities}
        factions={factions}
        surveyRegions={surveyRegions}
        bossAssaultCommitted={bossAssaultCommitted}
        onToggleBossAssault={toggleBossAssaultCommit}
        onOpenAssign={() => {
          const target = detailModalQuest ?? selectedQuest;
          setIsQuestDetailOpen(false);
          setDetailModalQuest(null);
          setAssignModalQuest(target?.isScenario && !target.isBoss ? target : null);
          setIsAssignManageMode(false);
          setIsPartyAssignOpen(true);
          sound.playPaperSelect();
        }}
        onSwapQuest={handleSwapQuestClick}
        onClose={() => {
          setIsQuestDetailOpen(false);
          setDetailModalQuest(null);
        }}
      />

      {/* QUEST SWAP ATTRIBUTE & DIFFICULTY PICKER MODAL */}
      <QuestSwapModal
        quest={swapModalQuest}
        isOpen={Boolean(swapModalQuest)}
        gold={gold}
        townLevel={townLevel}
        dailySwapCount={dailyQuestSwapCount}
        swapDiscountRate={swapDiscountRate}
        freeSwapBonus={freeSwapBonus}
        onConfirmSwap={(targetCategory, targetDifficulty) => {
          if (swapModalQuest) {
            executeQuestSwap(swapModalQuest, targetCategory, targetDifficulty);
          }
        }}
        onClose={() => setSwapModalQuestId(null)}
      />

      {/* PARTY ASSIGNMENT MODAL (Fanned Party Deck -> Party Details -> Assign Button) */}
      <PartyAssignModal
        isOpen={isPartyAssignOpen}
        quest={isAssignManageMode ? null : (assignModalQuest ?? selectedQuest)}
        parties={parties}
        partyAssignments={partyAssignments}
        factions={factions}
        facilities={facilities}
        surveyAssignments={surveyAssignments}
        reputation={reputation}
        gold={gold}
        healCost={healInjuryCost}
        onAssignQuest={handQuestToParty}
        onDiscardQuest={discardQuestFromParty}
        onClearAllAssignments={clearAllAssignments}
        onHealInjury={healPartyInjury}
        onOpenPartyDetail={(partyId) => {
          setIsPartyAssignOpen(false);
          setIsAssignManageMode(false);
          setAssignModalQuest(null);
          setDetailPartyId(partyId);
        }}
        onClose={() => {
          setIsPartyAssignOpen(false);
          setIsAssignManageMode(false);
          setAssignModalQuest(null);
        }}
      />

      {/* PARTY DETAIL MODAL */}
      <PartyDetailModal
        party={detailParty}
        currentReputation={reputation}
        townLevel={townLevel}
        gold={gold}
        facilities={facilities}
        factions={factions}
        surveyRegionId={
          detailParty ? (surveyAssignments[detailParty.id] ?? null) : null
        }
        canDismiss={
          Boolean(detailParty) &&
          detailParty!.condition !== 'on_mission' &&
          (parties.length > 1 || freeRecruitTickets > 0 || gold >= 45)
        }
        freeDismissPenalty={FREE_DISMISS_REP_PENALTY}
        onDismiss={dismissParty}
        onRenameMember={renamePartyMember}
        onOpenFacilities={openFacilitiesTab}
        canUpgradeFatigueFacility={canUpgradeFatigueFacility}
        onClose={() => setDetailPartyId(null)}
      />

      {/* 4-CHOICE PARTY SCOUTING MODAL */}
      <ScoutModal
        isOpen={isScoutOpen}
        candidates={scoutCandidates}
        reputation={reputation}
        gold={gold}
        freeTickets={freeRecruitTickets}
        partyCount={parties.length}
        partyCap={currentStage.partyCap}
        rerollCost={effectiveRerollScoutCost}
        onSelectCandidate={hireScoutCandidate}
        onRerollCandidates={rerollScoutCandidates}
        onClose={() => setIsScoutOpen(false)}
      />

      {/* TOWN RANK UP CELEBRATION MODAL */}
      <TownRankUpModal
        event={townRankUpEvent}
        onOpenScout={() => {
          setTownRankUpEvent(null);
          openScoutModal();
        }}
        onClose={() => setTownRankUpEvent(null)}
      />

      {/* HELP / RULES MODAL */}
      <SheetFrame
        open={isHelpOpen}
        onClose={() => setIsHelpOpen(false)}
        size="lg"
        title="受付業務の手引き"
        titleId="help-modal-title"
        icon={<BookOpen size={18} className="shrink-0 text-amber-400" aria-hidden="true" />}
      >
        <div className="space-y-4 p-4 text-sm leading-relaxed text-[#DDD0BF] sm:p-6">
          <div>
            <h3 className="font-semibold text-amber-300">
              1. 契約パーティー上限（最大3組）と「勇者パーティー」
            </h3>
            <p className="mt-1 text-xs">
              契約できるパーティーは初期2組・街Lv.2以降は最大3組まで（手元カードは最大8枚）です。通常の募集パーティーの上限はLv.7ですが、初期所属の「暁光の勇者一行」だけは大器晩成型として最高Lv.8へ到達できます。勇者パーティーも契約解除は可能ですが、一度手放すと再募集には登場しません。
            </p>
          </div>
          <div>
            <h3 className="font-semibold text-amber-300">
              2. 合成による長期遠征の駆け引きと「他の依頼を探す」
            </h3>
            <p className="mt-1 text-xs">
              2枚以上をまとめて「長期合成（2週以上）」にすると報酬・発展・経験値に上乗せが付く一方、成功率が下がり失敗時の療養週数が+1週増えます。また不在中は他部隊だけで治安を守る判断が必要です。「他の依頼を探す」を押した後に「難易度★（解放済み）」と「6属性」の両方を指定して差し替えられます（厄介ごと・指名依頼も指定可）。同週内では基本費用が段階的に上昇（翌週リセット）しますが、同属性は今週初回無料、2回目以降も半額で利用できます。
            </p>
          </div>
          <div>
            <h3 className="font-semibold text-amber-300">
              3. 街Lv.3以降の治安維持費・評判ペナルティと資金破綻
            </h3>
            <p className="mt-1 text-xs">
              街の発展度が増すLv.3以降では、脅威度の上昇（25%〜）や評判の低迷（25未満）に対して毎日の治安維持費・手数料が重く課されます（一度到達した最高街Lv基準で維持費が継続算定されます）。払えずに資金が底を突くと「資金破綻」でギルド閉鎖（ゲームオーバー）となります。
            </p>
          </div>
          <div>
            <h3 className="font-semibold text-amber-300">
              4. メインシナリオ枠・全PT総力ボス戦と「防衛崩壊」
            </h3>
            <p className="mt-1 text-xs">
              前提任務は通常の依頼表へ配られ（他依頼と合成可・差し替え不可）、討伐対象のボスだけが通常の依頼と分かれて上部に表示されます。第1〜2章は街Lv.1〜2で進める共通シナリオです。街Lv.3に到達して単一属性が250以上に達すると、その属性の★4前提任務（第3章・属性試練）が依頼表へ配られ、達成すると属性ボスが上部に出現します。最初の属性ボスを倒すと主軸ルートが確定して第4章（★5前提→ボス）・最終章（★1前提→最終ボス）へ進めるほか、最高属性が250以上で未討伐なら他属性の第3章ボスにも挑戦できます。最終ボスを倒すとエンディングとなりタイトル画面へ戻りますが、セーブデータは保持されるため「つづきから」で他ルートのシナリオをそのまま続けられます。ボス戦は街の待機全パーティーで挑む1週総力戦で、放置・敗退すると街発展度へ被害が及びます。
            </p>
          </div>
          <div>
            <h3 className="font-semibold text-amber-300">
              5. 街の投資バランスと「町の厄介ごと」「指名依頼」
            </h3>
            <p className="mt-1 text-xs">
              投資は分野ごとに回数を重ねると必要資金が少しずつ上がり、街Lvが上がると初期額へ戻ります。発展が遅れた分野ほど「町の厄介ごと（橙枠）」が湧きやすくなります（出現週は脅威+5%の警告のみで、翌週以降に放置すると事態が悪化します）。「報酬を上乗せして他にまわす」で資金を払って処理することもできます。また「指名依頼（紫枠）」は指定パーティー専用の依頼で、達成すると高報酬・評判+3が得られ、放置による脅威悪化はありません（断る場合のみキャンセル料が必要です）。
            </p>
          </div>
          <div>
            <h3 className="font-semibold text-amber-300">
              6. HUD（発展度・評判・脅威度）の読み方
            </h3>
            <p className="mt-1 text-xs">
              発展度は街の成長度で、目標値に達すると街Lvが上がります。ただしボス敵の襲撃放置や討伐失敗で発展度や街Lvが低下することがあります。評判は任務成功で上昇し、失敗・未派遣・治安悪化で低下します。脅威度は厄介ごとやボスを放置すると上昇し、Lv.3以降は最高到達街Lv基準の治安維持費が発生します。評判・脅威の数値をタップすると「記録」が開きます。
            </p>
          </div>
          <div>
            <h3 className="font-semibold text-amber-300">
              7. 依頼表の並びと派遣の進め方
            </h3>
            <p className="mt-1 text-xs">
              通常依頼・厄介ごと・指名依頼のカードは重要度の高いものほど左から順に並びます。カードをタップして選択し、もう一度タップすると明細が開きます。「割り振る」から部隊へ渡し、キャンセルしたい時は画面下の「割当 n件 / m組」を押すと確認・戻し画面を開けます。
            </p>
          </div>
          <div>
            <h3 className="font-semibold text-amber-300">
              8. 街の投資と発展段階
            </h3>
            <p className="mt-1 text-xs">
              各分野へ投資するたびに、その分野の必要資金が上昇します（街のランクアップ時に段階別の初期額へリセット）。縦線は6分野の平均で、伸ばした分野ほど正規依頼・報酬が増え、平均未満の分野ほど「町の厄介ごと」が湧きやすくなります。6分野の合計発展度が節目に達すると街ランクが上がりますが、強敵の襲撃・失敗で低下することがあります。
            </p>
          </div>
          <div>
            <h3 className="font-semibold text-amber-300">
              9. 評判・脅威の罰則詳細
            </h3>
            <p className="mt-1 text-xs">
              脅威度50%以上では毎晩の評判低下に加え、収益控除や警備負担が発生します。評判が低いと毎晩の信用保証・違約金が徴収され、支払不能になると破産します。評判が高いほど4択募集で高レベルの精鋭部隊が候補に現れます。上昇要因は適正〜格上の依頼達成・街の厄介ごと解決・指名依頼の達成、低下要因は任務失敗・全滅・未派遣・高脅威状態・手切れ金なしの契約解除です。
            </p>
          </div>
          <div>
            <h3 className="font-semibold text-amber-300">
              10. メンバー装備・ギルド支給品と「思い出の品」
            </h3>
            <p className="mt-1 text-xs">
              各メンバーには6部位の装備枠（火:武器 / 水:籠手 / 風:足装備 / 土:胴装備 / 光:アクセサリ / 闇:脚装備）があり、パーティー詳細画面からメンバー個別に「ギルド支給品」を配備できます（鍛冶工房や商業組合の信用で割引可能）。通常依頼の約30%には属性に対応した装備報酬が付属し、達成時に性能が高いものを自動で装備（更新不要な場合は換金・解体）します。ただし「思い出の品」を所持している部位は上書きされません。
            </p>
          </div>
          <div>
            <h3 className="font-semibold text-amber-300">
              11. ギルド施設・各勢力の人脈・周辺開拓・状態管理（7軸システム）
            </h3>
            <p className="mt-1 text-xs">
              「街」パネルの［施設］タブでは資金と開拓資材を使って7つの施設（鍛冶工房・板金工房・訓練場・取得品市場・救護室・酒場・温泉）を建設・拡張でき、［人脈］タブでは4勢力（商業組合・領主衛兵隊・聖堂魔術院・冒険者連盟）との信用を管理できます。武器・防具の購入、有料訓練、資材購入は中立(35)で利用可能になり、友好(60)・親密(75)で上位機能や割引が段階解放されます。また1ルート制覇後もセーブデータは保持され、「つづきから」で別シナリオへ続けて挑戦できます。
            </p>
          </div>
          {gameState !== 'TITLE_MENU' && (
            <div className="border-t border-[#3A2E24] pt-4">
              <button
                type="button"
                onClick={() => returnToTitleMenu(false)}
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg border border-[#4A3B2F] bg-[#19130F] px-4 text-xs font-semibold text-[#E5D7C6] transition-colors hover:border-amber-500/60 hover:bg-[#2A2018] hover:text-amber-200 whitespace-nowrap"
              >
                <RotateCcw size={14} aria-hidden="true" />
                <span>トップ画面に戻る</span>
              </button>
            </div>
          )}
        </div>
      </SheetFrame>

      {/* VICTORY MODAL */}
      {gameState === 'VICTORY' && (() => {
        const activeVictoryRoute =
          scenarioRoute ?? getRecommendedRouteFromDevelopment(development);
        const victoryRouteDef = SCENARIO_ROUTES[activeVictoryRoute];
        const aceParty = [...parties].sort(
          (a, b) => b.level - a.level || b.completedQuests - a.completedQuests
        )[0];
        const topSector = getRecommendedRouteFromDevelopment(development);

        return (
          <div
            className="fixed inset-0 z-[80] flex items-center justify-center overscroll-contain bg-black/85 p-4 backdrop-blur-xs"
            role="dialog"
            aria-modal="true"
            aria-labelledby="victory-modal-title"
          >
            <div className="max-h-[92dvh] w-full max-w-xl overflow-y-auto overscroll-contain rounded-xl border border-amber-500/55 bg-[#211A15] p-5 text-center text-[#F5EFE6] shadow-2xl sm:p-6">
              <div className="inline-flex items-center gap-2 rounded border border-amber-400/50 bg-amber-500/15 px-2.5 py-1 text-xs font-mono-tabular font-semibold text-amber-200">
                <ElementSymbol element={activeVictoryRoute} size={13} showLabel={false} />
                <span>
                  完全制覇 · {victoryRouteDef.routeTitle}（第{day}週）
                </span>
              </div>

              <h2
                id="victory-modal-title"
                className="mt-3 font-display text-xl font-bold text-amber-200 sm:text-2xl [text-wrap:balance]"
              >
                {victoryRouteDef.ending.headline}
              </h2>

              <p className="mt-3 text-sm leading-relaxed text-[#E2D5C4]">
                {victoryRouteDef.ending.summary}
              </p>

              <p className="mt-3 rounded-lg border border-[#3A2E24] bg-[#19130F] px-3.5 py-2.5 text-xs italic leading-relaxed text-amber-200/90">
                {victoryRouteDef.ending.epilogueQuote}
              </p>

              <div className="mt-4 grid grid-cols-2 gap-2.5 rounded-lg border border-[#3A2E24] bg-[#19130F] p-3 font-mono-tabular text-xs sm:grid-cols-4">
                <div>
                  <p className="text-[#9E8C77]">経過週数</p>
                  <p className="mt-0.5 text-base font-bold text-white">第{day}週</p>
                </div>
                <div>
                  <p className="text-[#9E8C77]">最終発展度</p>
                  <p className="mt-0.5 text-base font-bold text-amber-300">
                    {prosperity}
                  </p>
                </div>
                <div>
                  <p className="text-[#9E8C77]">ギルド評判</p>
                  <p className="mt-0.5 text-base font-bold text-emerald-300">
                    {reputation}
                  </p>
                </div>
                <div>
                  <p className="text-[#9E8C77]">在籍部隊</p>
                  <p className="mt-0.5 text-base font-bold text-[#F5EFE6]">
                    {parties.length}組
                  </p>
                </div>
              </div>

              <div className="mt-3 rounded-lg border border-[#3A2E24] bg-[#18120E] p-3 text-left text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2 text-[#D8CBB9]">
                  <span>
                    最高発展分野：
                    <strong className="ml-1 text-amber-200">
                      {DEVELOPMENT_SECTOR_META[topSector].label}
                    </strong>
                  </span>
                  <span>
                    属性試練制覇：
                    <strong className="ml-1 font-mono-tabular text-amber-200">
                      {scenarioProgress.defeatedAttributeRoutes.length}/6属性
                    </strong>
                  </span>
                  {aceParty && (
                    <span>
                      主力部隊：
                      <strong className="ml-1 text-emerald-300">
                        {aceParty.name}（Lv.{aceParty.level}）
                      </strong>
                    </span>
                  )}
                </div>
              </div>

              <div className="mt-5 flex justify-center">
                <button
                  type="button"
                  onClick={finishVictoryAndReturnToTitle}
                  className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-lg bg-amber-600 px-6 text-sm font-semibold text-white transition-colors hover:bg-amber-500 sm:h-11 sm:min-h-0 sm:w-auto whitespace-nowrap shrink-0"
                >
                  <RotateCcw size={15} aria-hidden="true" />
                  <span>トップ画面へ戻る</span>
                </button>
              </div>
            </div>
          </div>
        );
      })()}

      {/* GAME OVER MODAL */}
      {gameState === 'GAME_OVER' && (
        <div
          className="fixed inset-0 z-[80] flex items-center justify-center bg-black/85 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="gameover-modal-title"
        >
          <div className="w-full max-w-md overflow-hidden rounded-xl border border-rose-800/60 bg-[#211A15] p-5 text-center text-[#F5EFE6] shadow-2xl sm:p-6">
            <p className="text-xs font-mono-tabular text-rose-400">
              {gameOverReason === 'town_collapsed'
                ? `防衛崩壊 · 第${day}週`
                : gameOverReason === 'bankrupt'
                  ? `資金破綻 · 第${day}週`
                  : `業務継続不可 · 第${day}週`}
            </p>
            <h2
              id="gameover-modal-title"
              className="mt-1 font-display text-xl font-bold text-[#F5EFE6] sm:text-2xl"
            >
              {gameOverReason === 'town_collapsed'
                ? '街の防衛が崩壊しました'
                : gameOverReason === 'bankrupt'
                  ? '資金破綻によりギルドを閉鎖しました'
                  : '在籍パーティーがいなくなりました'}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#CFC0AE]">
              {gameOverReason === 'town_collapsed'
                ? '討伐目標の放置や敗退を重ねて街の防衛力を維持できなくなり（発展度枯渇またはLv.1への転落）、ギルド拠点は崩壊しました。'
                : gameOverReason === 'bankrupt'
                  ? `治安悪化による維持費や評判低下に伴う負担（不足 ${dayReport?.bankruptShortfall ?? 0}G）を賄えず、ギルドの運転資金が底を突きました。`
                  : '全滅や評判不足による離脱で全てのパーティーを失い、ギルドは閉鎖を余儀なくされました。'}
            </p>
            <div className="mt-5 grid grid-cols-2 gap-3 rounded-lg border border-[#3A2E24] bg-[#19130F] p-3 font-mono-tabular text-xs">
              <div>
                <p className="text-[#9E8C77]">最高到達ランク</p>
                <p className="mt-0.5 text-base font-bold text-white">
                  Lv.{Math.max(townLevel, highestTownLevel)}
                </p>
              </div>
              <div>
                <p className="text-[#9E8C77]">最終発展度</p>
                <p className="mt-0.5 text-base font-bold text-amber-300">
                  {prosperity}
                </p>
              </div>
            </div>
            <div className="mt-6 flex justify-center">
              <button
                type="button"
                onClick={() => returnToTitleMenu(true)}
                className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-lg bg-amber-600 px-6 text-sm font-semibold text-white hover:bg-amber-500 sm:h-11 sm:min-h-0 sm:w-auto whitespace-nowrap shrink-0"
              >
                <RotateCcw size={15} aria-hidden="true" />
                <span>トップ画面へ戻る</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
