import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Award,
  BookOpen,
  Building2,
  CalendarDays,
  Coins,
  Compass,
  Crown,
  Flag,
  Flame,
  HelpCircle,
  RefreshCw,
  Repeat,
  RotateCcw,
  ScrollText,
  ShieldAlert,
  Stamp,
  Swords,
  Ticket,
  TrendingUp,
  Users,
  X,
} from 'lucide-react';
import {
  DifficultyStars,
  ElementSymbol,
} from './components/AttributeIcon';
import {
  GuildInfoModal,
  PartyInfoModal,
  ReputationModal,
  SubModalKey,
} from './components/GuildStatusModals';
import { DayTransitionOverlay } from './components/DayTransitionOverlay';
import { PartyAssignModal } from './components/PartyAssignModal';
import { PartyDetailModal } from './components/PartyDetailModal';
import { QuestDetailModal } from './components/QuestDetailModal';
import { QuestFanDeck } from './components/QuestFanDeck';
import { RoundSummaryModal } from './components/RoundSummaryModal';
import { ScoutModal } from './components/ScoutModal';
import { TownModal } from './components/TownModal';
import {
  createStarterParties,
  DESK_TEXTURE_PATH,
  DEVELOPMENT_SECTOR_META,
  ELEMENT_INFO,
  MAX_QUESTS_PER_PARTY,
  QUEST_CATEGORY_META,
  TOWN_STAGES,
} from './data/guildData';
import { getDailyHandSize } from './data/balance';
import { getScenarioProgress, getTutorialTip } from './data/scenarioData';
import {
  AdventurerParty,
  ChronicleEntry,
  DayReport,
  DevelopmentSector,
  DispatchTransitionData,
  GameState,
  Quest,
  ScoutCandidate,
  TownDevelopment,
} from './types/game';
import {
  drawSingleQuest,
  generateDailyQuestHand,
  generateScoutCandidates,
  getDismissSeveranceCost,
  getReputationRank,
  getThreatStage,
  getTotalProsperity,
  getTownLevelFromProsperity,
  getTownStage,
  INITIAL_TOWN_DEVELOPMENT,
  resolveDayDispatches,
} from './utils/gameLogic';
import { sortQuests } from './utils/questSort';
import {
  clearSavedGame,
  loadSavedGame,
  ResumableGameState,
  SavedGameData,
  saveGame,
} from './utils/saveGame';
import { sound } from './utils/sound';

const INITIAL_REPUTATION = 30;
const FREE_DISMISS_REP_PENALTY = 5;
const REROLL_SCOUT_COST = 15;
const SUPPORT_PATIENCE_COST = 30;
const HEAL_INJURY_COST = 35;
const SWAP_QUEST_COST = 25;
const INVEST_TOWN_COST = 100;
const INVEST_PROSPERITY_GAIN_MIN = 25;
const INVEST_PROSPERITY_GAIN_MAX = 500;
const APP_VERSION = 'V0.1.2';

export default function App() {
  const [gameState, setGameState] = useState<GameState>('TITLE_MENU');
  const [day, setDay] = useState<number>(1);
  const [gold, setGold] = useState<number>(100);
  const [development, setDevelopment] = useState<TownDevelopment>(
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
  const [detailPartyId, setDetailPartyId] = useState<string | null>(null);
  const [dayReport, setDayReport] = useState<DayReport | null>(null);
  const [dispatchTransition, setDispatchTransition] =
    useState<DispatchTransitionData | null>(null);
  const [chronicle, setChronicle] = useState<ChronicleEntry[]>([]);
  const [completedScenarioKeys, setCompletedScenarioKeys] = useState<string[]>(
    []
  );
  const [highestTownLevel, setHighestTownLevel] = useState<number>(1);
  const [tutorialDismissed, setTutorialDismissed] = useState<boolean>(false);
  const [victoryAcknowledged, setVictoryAcknowledged] = useState<boolean>(false);

  const [savedGame, setSavedGame] = useState<SavedGameData | null>(() =>
    loadSavedGame()
  );
  const [activeSubModal, setActiveSubModal] = useState<SubModalKey | null>(null);
  const [isHelpOpen, setIsHelpOpen] = useState<boolean>(false);
  const [isScoutOpen, setIsScoutOpen] = useState<boolean>(false);
  const [isQuestDetailOpen, setIsQuestDetailOpen] = useState<boolean>(false);
  const [isPartyAssignOpen, setIsPartyAssignOpen] = useState<boolean>(false);
  const [isConfirmNextDayOpen, setIsConfirmNextDayOpen] = useState<boolean>(false);
  const [isConfirmNewGameOpen, setIsConfirmNewGameOpen] = useState<boolean>(false);
  const [scoutCandidates, setScoutCandidates] = useState<ScoutCandidate[]>([]);
  const [deskImgError, setDeskImgError] = useState<boolean>(false);
  const [heroImgError, setHeroImgError] = useState<boolean>(false);

  const anyModalOpen =
    Boolean(activeSubModal) ||
    isHelpOpen ||
    isScoutOpen ||
    (isQuestDetailOpen && Boolean(selectedQuestId)) ||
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
      savedAt: Date.now(),
      resumeState,
      day,
      gold,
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
      completedScenarioKeys,
      highestTownLevel,
      tutorialDismissed,
      victoryAcknowledged,
    });
  }, [
    gameState,
    day,
    gold,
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
    completedScenarioKeys,
    highestTownLevel,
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
        Math.round((nextStage.minProsperity - prosperity) * 0.08)
      )
    );
  }, [nextStage, prosperity]);
  const repRank = getReputationRank(reputation);
  const threatStage = getThreatStage(threat);

  const sortedDeskQuests = useMemo(() => sortQuests(deskQuests), [deskQuests]);

  const selectedQuest = useMemo(
    () =>
      deskQuests.find((q) => q.id === selectedQuestId) ??
      sortedDeskQuests[0] ??
      null,
    [deskQuests, sortedDeskQuests, selectedQuestId]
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

  const ongoingPartyCount = useMemo(
    () => parties.filter((p) => p.condition === 'on_mission').length,
    [parties]
  );

  const scenarioProgress = useMemo(
    () => getScenarioProgress(completedScenarioKeys, townLevel),
    [completedScenarioKeys, townLevel]
  );

  const activeBossInDesk = useMemo(
    () => deskQuests.find((q) => q.isBoss) ?? null,
    [deskQuests]
  );

  const activeBossInProgress = useMemo(() => {
    const assignedBoss = Object.values(partyAssignments)
      .flat()
      .some((q) => q.isBoss);
    const missionBoss = parties.some(
      (p) =>
        p.condition === 'on_mission' &&
        p.activeMission?.quests.some((q) => q.isBoss)
    );
    return Boolean(activeBossInDesk || assignedBoss || missionBoss);
  }, [activeBossInDesk, partyAssignments, parties]);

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
    const initialHand = generateDailyQuestHand(
      1,
      1,
      starterParties,
      [],
      0,
      INITIAL_TOWN_DEVELOPMENT,
      []
    );
    setDay(1);
    setGold(100);
    setDevelopment(INITIAL_TOWN_DEVELOPMENT);
    setTownLevel(1);
    setReputation(INITIAL_REPUTATION);
    setThreat(0);
    setFreeRecruitTickets(0);
    setParties(starterParties);
    setDeskQuests(initialHand);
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
          '辺境の開拓村にギルド出張所を開設。連続任務をこなしながら街を発展させ、各地の脅威を討伐しよう。',
        kind: 'info',
      },
    ]);
    setCompletedScenarioKeys([]);
    setHighestTownLevel(1);
    setTutorialDismissed(false);
    setVictoryAcknowledged(false);
    setActiveSubModal(null);
    setIsHelpOpen(false);
    setIsScoutOpen(false);
    setIsQuestDetailOpen(false);
    setIsPartyAssignOpen(false);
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
    const sortedLoaded = sortQuests(data.deskQuests);
    const validSelectedId =
      data.selectedQuestId &&
      data.deskQuests.some((q) => q.id === data.selectedQuestId)
        ? data.selectedQuestId
        : (sortedLoaded[0]?.id ?? null);

    setDay(data.day);
    setGold(data.gold);
    setDevelopment(data.development);
    setTownLevel(data.townLevel);
    setReputation(data.reputation);
    setThreat(data.threat);
    setFreeRecruitTickets(data.freeRecruitTickets);
    setParties(data.parties);
    setDeskQuests(data.deskQuests);
    setHandCapacity(data.handCapacity);
    setPartyAssignments(data.partyAssignments);
    setSelectedQuestId(validSelectedId);
    setDetailPartyId(null);
    setDayReport(data.dayReport);
    setDispatchTransition(null);
    setChronicle(data.chronicle);
    setCompletedScenarioKeys(data.completedScenarioKeys ?? []);
    setHighestTownLevel(
      Math.max(data.townLevel, data.highestTownLevel ?? data.townLevel)
    );
    setTutorialDismissed(Boolean(data.tutorialDismissed));
    setVictoryAcknowledged(data.victoryAcknowledged);
    setActiveSubModal(null);
    setIsHelpOpen(false);
    setIsScoutOpen(false);
    setIsQuestDetailOpen(false);
    setIsPartyAssignOpen(false);
    setIsConfirmNextDayOpen(false);
    setIsConfirmNewGameOpen(false);
    setScoutCandidates([]);
    setGameState(data.resumeState);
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
      setIsQuestDetailOpen(true);
      sound.playPaperSelect();
    } else {
      selectQuest(questId);
    }
  }

  function handQuestToParty(partyId: string) {
    if (!selectedQuest) return;
    const targetParty = parties.find((p) => p.id === partyId);
    if (!targetParty || targetParty.condition !== 'ready') return;

    const currentList = partyAssignments[partyId] ?? [];
    if (currentList.length >= MAX_QUESTS_PER_PARTY) return;

    const handedQuest = selectedQuest;
    const remaining = deskQuests.filter((q) => q.id !== handedQuest.id);
    const sortedRemaining = sortQuests(remaining);
    const sortedIdx = sortQuests(deskQuests).findIndex(
      (q) => q.id === handedQuest.id
    );
    const nextSelected =
      sortedRemaining[sortedIdx] ?? sortedRemaining[sortedIdx - 1] ?? null;

    setPartyAssignments((prev) => ({
      ...prev,
      [partyId]: [...(prev[partyId] ?? []), handedQuest],
    }));
    setDeskQuests(remaining);
    setSelectedQuestId(nextSelected?.id ?? null);
    setIsPartyAssignOpen(false);
    setIsQuestDetailOpen(false);
    sound.playStamp();
  }

  function discardQuestFromParty(partyId: string, questId: string) {
    const list = partyAssignments[partyId] ?? [];
    const targetQuest = list.find((q) => q.id === questId);
    if (!targetQuest) return;

    setPartyAssignments((prev) => ({
      ...prev,
      [partyId]: (prev[partyId] ?? []).filter((q) => q.id !== questId),
    }));
    setDeskQuests((prev) =>
      prev.some((q) => q.id === targetQuest.id) ? prev : [...prev, targetQuest]
    );
    setSelectedQuestId((curr) => curr ?? targetQuest.id);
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

  function rerollScoutCandidates() {
    if (gold < REROLL_SCOUT_COST) return;
    setGold((g) => g - REROLL_SCOUT_COST);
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

  function dismissParty(partyId: string, freeFallback = false) {
    const target = parties.find((p) => p.id === partyId);
    if (!target || target.condition === 'on_mission') return;
    const severanceCost = getDismissSeveranceCost(target);

    if (!freeFallback && gold < severanceCost) return;

    const returnedQuests = partyAssignments[partyId] ?? [];
    if (returnedQuests.length > 0) {
      setDeskQuests((prev) => [
        ...prev,
        ...returnedQuests.filter((rq) => !prev.some((dq) => dq.id === rq.id)),
      ]);
    }
    setPartyAssignments((prev) => {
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

  function supportPartyPatience(partyId: string) {
    if (gold < SUPPORT_PATIENCE_COST) return;
    const target = parties.find((p) => p.id === partyId);
    if (
      !target ||
      target.condition !== 'ready' ||
      target.patienceDays >= target.maxPatienceDays
    ) {
      return;
    }
    const nextPatience = Math.min(
      target.maxPatienceDays,
      target.patienceDays + 2
    );
    setGold((g) => g - SUPPORT_PATIENCE_COST);
    setParties((prev) =>
      prev.map((p) =>
        p.id === partyId ? { ...p, patienceDays: nextPatience } : p
      )
    );
    setChronicle((prev) => [
      {
        day,
        message: `${target.name}へ生活費を援助（${SUPPORT_PATIENCE_COST}G）。待機余裕が ${nextPatience}日へ回復した。`,
        kind: 'info',
      },
      ...prev,
    ]);
    sound.playSuccess();
  }

  function healPartyInjury(partyId: string) {
    if (gold < HEAL_INJURY_COST) return;
    const target = parties.find((p) => p.id === partyId);
    if (!target || target.condition !== 'injured') return;
    const nextRecovery = Math.max(0, target.recoveryDays - 1);
    setGold((g) => g - HEAL_INJURY_COST);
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
        message: `${target.name}へ治療薬を差し入れ（${HEAL_INJURY_COST}G）。${
          nextRecovery === 0
            ? '即時復帰が可能になった。'
            : `残り療養日数が ${nextRecovery}日へ短縮された。`
        }`,
        kind: 'info',
      },
      ...prev,
    ]);
    sound.playSuccess();
  }

  function swapSelectedQuest() {
    if (!selectedQuest || selectedQuest.isScenario) return;
    const swapCost = selectedQuest.isTrouble
      ? (selectedQuest.hushCost ?? 90)
      : SWAP_QUEST_COST;
    if (gold < swapCost) return;

    const idx = deskQuests.findIndex((q) => q.id === selectedQuest.id);
    if (idx === -1) return;
    const existingTitles = new Set(deskQuests.map((q) => q.title));
    const replacement = drawSingleQuest(day, townLevel, existingTitles, {
      allowPersistent: false,
      allowTrouble: false,
      currentThreat: threat,
      development,
    });
    const nextDesk = [...deskQuests];
    nextDesk[idx] = replacement;
    setGold((g) => g - swapCost);
    setDeskQuests(nextDesk);
    setSelectedQuestId(replacement.id);

    if (selectedQuest.isTrouble) {
      setThreat((t) => Math.max(0, t - 5));
      setChronicle((prev) => [
        {
          day,
          message: `もみ消し費 ${swapCost}G を支払い、厄介ごと「${selectedQuest.title}」を別件へ差し替えた（脅威度 -5%）。`,
          kind: 'info',
        },
        ...prev,
      ]);
      sound.playSuccess();
    } else {
      sound.playPaperSelect();
    }
  }

  function investInSector(sector: DevelopmentSector) {
    if (gold < INVEST_TOWN_COST) return;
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
    const gainedTickets = Math.max(0, nextLevel - priorPeak);
    const meta = DEVELOPMENT_SECTOR_META[sector];
    setGold((g) => g - INVEST_TOWN_COST);
    setDevelopment(nextDev);

    const logs: ChronicleEntry[] = [
      {
        day,
        message: `${meta.investLabel}へ ${INVEST_TOWN_COST}G を投資し、「${meta.label}」が +${gain} 上昇した（${meta.effectText}）。`,
        kind: 'growth',
      },
    ];

    if (nextLevel > townLevel) {
      setTownLevel(nextLevel);
      setHighestTownLevel(nextHighest);
      setScoutCandidates([]);
      if (gainedTickets > 0) {
        setFreeRecruitTickets((t) => t + gainedTickets);
      }
      const newStage = getTownStage(nextLevel);
      logs.unshift({
        day,
        message:
          gainedTickets > 0
            ? `投資により街が「${newStage.title}（Lv.${newStage.level}）」へ発展！ パーティー無料招待枠 +${gainedTickets} を獲得。`
            : `投資により街が「${newStage.title}（Lv.${newStage.level}）」へ復興した。`,
        kind: 'growth',
      });
      sound.playLevelUp();
    } else {
      sound.playSuccess();
    }

    setChronicle((prev) => [...logs, ...prev].slice(0, 45));
  }

  function executeDayDispatch() {
    const injuredPartyCount = parties.filter(
      (p) => p.condition === 'injured'
    ).length;
    const dispatchPattern =
      totalAssignedQuestsCount > 0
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
      newlyCompletedScenarioKeys,
      report,
    } = resolveDayDispatches(
      day,
      deskQuests,
      partyAssignments,
      parties,
      development,
      townLevel,
      reputation,
      threat,
      highestTownLevel,
      completedScenarioKeys
    );

    setParties(updatedParties);
    setGold((g) => Math.max(0, g + report.totalGoldDelta));
    setDevelopment(nextDevelopment);
    setTownLevel(nextTownLevel);
    setHighestTownLevel(nextHighestTownLevel);
    setReputation(nextReputation);
    setThreat(nextThreat);
    if (newlyCompletedScenarioKeys.length > 0) {
      setCompletedScenarioKeys((prev) =>
        Array.from(new Set([...prev, ...newlyCompletedScenarioKeys]))
      );
    }
    if (report.freeTicketsGained > 0) {
      setFreeRecruitTickets((t) => t + report.freeTicketsGained);
    }
    setDayReport(report);

    const newLogs: ChronicleEntry[] = [];
    if (report.townLevelAfter > report.townLevelBefore) {
      const stage = getTownStage(report.townLevelAfter);
      newLogs.push({
        day,
        message:
          report.freeTicketsGained > 0
            ? `街が発展し「${stage.title}（Lv.${stage.level}）」へ昇格！ 無料招待枠 +${report.freeTicketsGained} を獲得。`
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
    for (const ev of report.enemyRaidEvents ?? []) {
      newLogs.push({
        day,
        message: `【敵襲】「${ev.enemyTitle}」の${
          ev.reason === 'ignored' ? '放置' : '討伐失敗'
        }により、街の発展度が ${ev.prosperityLost} 失われた！`,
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
        message: '【祝・完全討伐】最終ボス「災厄の古龍・イグニヴァル」を討ち果たした！',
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
    for (const u of report.idleUpdates) {
      if (u.departed) {
        newLogs.push({
          day,
          message: `${u.partyName}が暮らしを維持できず、別の街へ去ってしまった（評判 -6）。`,
          kind: 'warning',
        });
      }
    }
    for (const r of report.resolutions) {
      if (r.outcome === 'wiped_out') {
        newLogs.push({
          day,
          message: `【悲報】${r.partyName}が合成難度★${r.combinedDifficulty}の任務にて全滅（評判 ${r.reputationDelta}）。`,
          kind: 'warning',
        });
      } else if (r.leveledUp) {
        newLogs.push({
          day,
          message: `${r.partyName}が成長し Lv.${r.partyLevelAfter} に到達。`,
          kind: 'growth',
        });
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
        message: `未完・失敗により残留依頼 ${report.returnedPersistentQuests.length}件が翌日の依頼束に残された。`,
        kind: 'warning',
      });
    }
    if (newLogs.length > 0) {
      setChronicle((prev) => [...newLogs, ...prev].slice(0, 45));
    }

    const hasLevelOrTown =
      Boolean(report.finalBossDefeated) ||
      report.townLevelAfter > report.townLevelBefore ||
      report.resolutions.some((r) => r.leveledUp);
    const hasLoss =
      (report.enemyRaidEvents?.length ?? 0) > 0 ||
      report.townLevelAfter < report.townLevelBefore ||
      report.reputationDepartures.length > 0 ||
      report.idleUpdates.some((u) => u.departed) ||
      report.resolutions.some((r) => r.outcome === 'wiped_out') ||
      (report.resolutions.length > 0 &&
        report.resolutions.every((r) => r.outcome === 'failure'));

    if (hasLevelOrTown) {
      sound.playLevelUp();
    } else if (hasLoss) {
      sound.playFailure();
    } else if (report.resolutions.length > 0 || report.ongoingMissions.length > 0) {
      sound.playSuccess();
    } else {
      sound.playSkip();
    }

    setIsPartyAssignOpen(false);
    setIsQuestDetailOpen(false);
    setIsConfirmNextDayOpen(false);
    setDispatchTransition({
      pattern: dispatchPattern,
      day,
      assignedParties: activeDispatchedPartiesCount,
      assignedQuests: totalAssignedQuestsCount,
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
      carriedMap.set(q.id, q);
    }
    for (const q of dayReport?.returnedPersistentQuests ?? []) {
      carriedMap.set(q.id, q);
    }
    const carriedQuests = Array.from(carriedMap.values())
      .sort((a, b) => Number(Boolean(b.isScenario)) - Number(Boolean(a.isScenario)))
      .slice(0, capacity);
    const freshHand = generateDailyQuestHand(
      nextDayNumber,
      townLevel,
      parties,
      carriedQuests,
      threat,
      development,
      completedScenarioKeys
    );
    setDay(nextDayNumber);
    setDeskQuests(freshHand);
    setHandCapacity(capacity);
    setPartyAssignments({});
    setSelectedQuestId(sortQuests(freshHand)[0]?.id ?? null);
    setScoutCandidates([]);
    setDayReport(null);
    setIsPartyAssignOpen(false);
    setIsQuestDetailOpen(false);
    setIsConfirmNextDayOpen(false);
    setGameState('PLAYING');
    sound.playPaperSelect();
  }

  function handleNextDayClick() {
    if (gameState !== 'PLAYING') return;
    if (totalAssignedQuestsCount === 0 && readyPartyCount > 0) {
      setIsConfirmNextDayOpen(true);
      sound.playPaperSelect();
      return;
    }
    executeDayDispatch();
  }

  function proceedToNextDay() {
    if (parties.length === 0) {
      setGameState('GAME_OVER');
      return;
    }
    const isFinalBossCleared =
      completedScenarioKeys.includes('ch5_final_boss') ||
      Boolean(dayReport?.finalBossDefeated);
    if (isFinalBossCleared && !victoryAcknowledged) {
      setVictoryAcknowledged(true);
      setGameState('VICTORY');
      return;
    }
    sound.playSunrise();
    setGameState('SUNRISE');
  }

  function completeSunrise() {
    dealNextDayHand(day + 1);
  }

  function continueEndlessAfterVictory() {
    sound.playSunrise();
    setGameState('SUNRISE');
  }

  const ctaLabel =
    activeDispatchedPartiesCount > 0
      ? `次の日へ（${activeDispatchedPartiesCount}組 · ${totalAssignedQuestsCount}件）`
      : '次の日へ';

  return (
    <div className="relative flex min-h-dvh w-full flex-col overflow-x-clip bg-[#16110E] text-[#F5EFE6]">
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
      <header className="relative z-20 w-full border-b border-[#342820] bg-[#19130F]/95 backdrop-blur-xs">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-2 px-3 py-2.5 sm:gap-6 sm:px-6 sm:py-3.5">
          <div className="flex min-w-0 items-baseline gap-2">
            <span className="truncate font-display text-base font-bold tracking-wide text-[#F7EFE4] sm:text-xl whitespace-nowrap">
              辺境ギルド受付日誌
            </span>
            <span className="font-mono text-[11px] font-medium text-[#9C8B78] sm:text-xs whitespace-nowrap shrink-0">
              {APP_VERSION}
            </span>
          </div>

          {gameState !== 'TITLE_MENU' && (
            <div className="flex items-center gap-2 shrink-0">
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
                onClick={handleNextDayClick}
                disabled={gameState !== 'PLAYING'}
                className="hidden lg:inline-flex h-10 items-center gap-2 rounded-lg bg-amber-600 px-4 text-sm font-semibold text-white transition-colors hover:bg-amber-500 disabled:opacity-50 whitespace-nowrap shrink-0"
              >
                <Stamp size={15} aria-hidden="true" />
                <span>{ctaLabel}</span>
              </button>
            </div>
          )}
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
                  依頼カードを見極めて渡し、街を育てて災厄の古龍を討伐しよう。
                </h1>
                <p className="text-sm leading-relaxed text-[#CFC0AE] sm:text-base">
                  あなたは辺境ギルドの受付担当です。全5章の連続任務と討伐目標を乗り越えて街を王都級都市へ導き、最終ボス「災厄の古龍・イグニヴァル」の討伐を目指しましょう。
                </p>
              </div>

              {savedGame ? (
                <div className="space-y-2.5">
                  <p className="text-xs font-mono-tabular text-[#BBA993]">
                    自動保存 · {savedGame.day}日目 · Lv.{savedGame.townLevel}{' '}
                    {getTownStage(savedGame.townLevel).title} · 所持金{' '}
                    {savedGame.gold}G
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
                    初期状態 · 登録パーティー 2組 · 手元カード 8枚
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
        <main className="relative z-10 mx-auto flex w-full max-w-[1440px] flex-1 flex-col gap-3 px-3 pt-2.5 pb-24 sm:gap-4 sm:px-6 sm:py-4 lg:pb-6">
          {/* HUD Status Strip */}
          <section aria-label="ギルド状況" className="order-1 min-w-0">
            {/* Mobile: Left Essential Info + Right 4 Quick-Access Modal Buttons */}
            <div className="grid grid-cols-12 items-stretch gap-2 rounded-xl border border-[#3B2F25] bg-[#1E1813]/95 p-2.5 text-xs lg:hidden">
              <div className="col-span-4 flex min-w-0 flex-col justify-between rounded-lg bg-[#16110E]/85 px-2.5 py-2">
                <span className="font-mono-tabular text-[11px] font-bold text-amber-300 truncate">
                  {day}日目 · 朝
                </span>
                <span className="font-mono-tabular text-sm font-bold text-amber-200 truncate">
                  {gold} G
                </span>
                <span className="font-mono-tabular text-[11px] text-[#D8CBB9] truncate">
                  待機 {readyPartyCount}/{parties.length}組
                </span>
              </div>

              <div className="col-span-8 grid min-w-0 grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={() => setActiveSubModal('town')}
                  className="inline-flex min-h-[42px] min-w-0 items-center justify-center gap-1 rounded-lg border border-[#3E3126] bg-[#241C16] px-1.5 text-[11px] font-semibold text-[#F5EFE6] transition-colors hover:border-amber-500/60 hover:bg-[#2E241C] whitespace-nowrap"
                >
                  <Building2 size={12} className="hidden min-[400px]:inline shrink-0 text-amber-400" aria-hidden="true" />
                  <span>村の様子</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveSubModal('guild')}
                  className="inline-flex min-h-[42px] min-w-0 items-center justify-center gap-1 rounded-lg border border-[#3E3126] bg-[#241C16] px-1.5 text-[11px] font-semibold text-[#F5EFE6] transition-colors hover:border-amber-500/60 hover:bg-[#2E241C] whitespace-nowrap"
                >
                  <ScrollText size={12} className="hidden min-[400px]:inline shrink-0 text-amber-400" aria-hidden="true" />
                  <span>ギルド情報</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveSubModal('party')}
                  className="inline-flex min-h-[42px] min-w-0 items-center justify-center gap-1 rounded-lg border border-[#3E3126] bg-[#241C16] px-1.5 text-[11px] font-semibold text-[#F5EFE6] transition-colors hover:border-amber-500/60 hover:bg-[#2E241C] whitespace-nowrap"
                >
                  <Users size={12} className="hidden min-[400px]:inline shrink-0 text-amber-400" aria-hidden="true" />
                  <span>パーティー情報</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveSubModal('reputation')}
                  className="inline-flex min-h-[42px] min-w-0 items-center justify-center gap-1 rounded-lg border border-[#3E3126] bg-[#241C16] px-1.5 text-[11px] font-semibold text-[#F5EFE6] transition-colors hover:border-amber-500/60 hover:bg-[#2E241C] whitespace-nowrap"
                >
                  <Award size={12} className="hidden min-[400px]:inline shrink-0 text-amber-400" aria-hidden="true" />
                  <span>ギルドの評判</span>
                </button>
              </div>
            </div>

            {/* Desktop Single-Row Status Strip */}
            <div className="hidden lg:flex lg:flex-wrap lg:items-center lg:justify-between lg:gap-3 rounded-lg border border-[#3B2F25] bg-[#1E1813]/95 px-4 py-2.5 text-sm">
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                <span className="font-mono-tabular font-bold text-amber-300">
                  {day}日目 · 朝の受付
                </span>
                <span className="text-[#5C4B3C]" aria-hidden="true">·</span>
                <button
                  type="button"
                  onClick={() => setActiveSubModal('town')}
                  className="inline-flex items-center gap-1.5 text-[#F5EFE6] hover:text-amber-300 transition-colors"
                >
                  <Building2 size={15} className="text-amber-400" aria-hidden="true" />
                  <span className="font-medium">
                    Lv.{townLevel} {currentStage.title}
                  </span>
                </button>
                <span className="text-[#5C4B3C]" aria-hidden="true">·</span>
                <span
                  title="街の発展度です。発展で街Lvが上がりますが、ボス敵の放置や討伐失敗で発展度や街Lvが低下することがあります"
                  className="inline-flex items-center gap-1.5 font-mono-tabular text-[#D8CBB9]"
                >
                  <TrendingUp size={15} className="text-emerald-400" aria-hidden="true" />
                  <span>
                    発展度 {prosperity}
                    {nextStage ? ` / ${nextStage.minProsperity}` : '（最大）'}
                  </span>
                </span>
                <span className="text-[#5C4B3C]" aria-hidden="true">·</span>
                <button
                  type="button"
                  onClick={() => setActiveSubModal('reputation')}
                  title="任務成功で上昇し、失敗や未派遣・治安悪化で低下します"
                  className={`inline-flex items-center gap-1.5 font-mono-tabular font-semibold hover:underline ${repRank.colorClass}`}
                >
                  <Award size={15} aria-hidden="true" />
                  <span>
                    評判 {reputation}（{repRank.label}）
                  </span>
                </button>
                <span className="text-[#5C4B3C]" aria-hidden="true">·</span>
                <span
                  title="厄介ごとを放置・失敗すると上昇し、50%以上で評判低下と収益控除が発生します"
                  className={`inline-flex items-center gap-1.5 font-mono-tabular font-semibold ${threatStage.colorClass}`}
                >
                  <ShieldAlert size={15} aria-hidden="true" />
                  <span>
                    脅威度 {threat}%（{threatStage.label}）
                  </span>
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 font-mono-tabular text-sm">
                <span className="inline-flex items-center gap-1.5 text-amber-300">
                  <Coins size={15} aria-hidden="true" />
                  <span>{gold} G</span>
                </span>
                {freeRecruitTickets > 0 && (
                  <>
                    <span className="text-[#5C4B3C]" aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1 font-semibold text-emerald-300">
                      <Ticket size={14} aria-hidden="true" />
                      <span>無料招待 {freeRecruitTickets}回</span>
                    </span>
                  </>
                )}
                <span className="text-[#5C4B3C]" aria-hidden="true">·</span>
                <span className="text-[#D8CBB9]">
                  待機 {readyPartyCount} · 遠征 {ongoingPartyCount} / {parties.length}組
                </span>
              </div>
            </div>
          </section>

          {/* DESKTOP: Left Sidebar Menu + Right Quest Workspace (Mobile unchanged) */}
          <div className="order-2 flex min-w-0 flex-col gap-3 sm:gap-4 lg:flex-row lg:items-start lg:gap-5">
            <aside
              aria-label="目標とギルドメニュー"
              className="hidden lg:flex lg:w-64 lg:shrink-0 lg:flex-col lg:gap-3"
            >
              {/* Current Chapter Objective Card */}
              <div
                className={`rounded-xl border p-3.5 ${
                  activeBossInProgress
                    ? 'border-red-500/60 bg-[#271515]/95'
                    : 'border-[#3B2F25] bg-[#1E1712]/95'
                }`}
              >
                <div className="flex items-center justify-between gap-2 border-b border-[#33271E] pb-2">
                  <span className="inline-flex items-center gap-1.5 font-display text-sm font-bold text-[#F5EFE6]">
                    {activeBossInProgress ? (
                      <Swords size={15} className="text-red-400" aria-hidden="true" />
                    ) : scenarioProgress.isCampaignCompleted ? (
                      <Crown size={15} className="text-amber-300" aria-hidden="true" />
                    ) : (
                      <Flag size={15} className="text-emerald-400" aria-hidden="true" />
                    )}
                    <span>現在の目標</span>
                  </span>
                  <span className="font-mono-tabular text-[11px] font-semibold text-amber-300">
                    {scenarioProgress.isCampaignCompleted
                      ? '全章制覇'
                      : `第${scenarioProgress.currentChapterDef.chapter}章 / 全5章`}
                  </span>
                </div>
                <p className="mt-2 text-xs font-bold leading-snug text-[#F5EFE6]">
                  {scenarioProgress.currentChapterDef.title}
                </p>
                <p className="mt-1 text-[11px] leading-relaxed text-[#C7B6A1]">
                  {scenarioProgress.currentChapterDef.goalSummary}
                </p>
                <div className="mt-2.5 rounded-lg border border-[#3B2F25] bg-[#16110D] px-2.5 py-2 text-[11px] leading-snug">
                  {scenarioProgress.isCampaignCompleted ? (
                    <span className="font-semibold text-amber-300">
                      災厄の古龍を討伐済み · 自由運営中
                    </span>
                  ) : scenarioProgress.waitingForTownLevel ? (
                    <span className="font-semibold text-amber-300">
                      次の章の条件：街Lv.{scenarioProgress.waitingForTownLevel} に発展させる
                    </span>
                  ) : scenarioProgress.isBossUnlocked ? (
                    <span className="font-semibold text-red-300">
                      討伐目標出現中：{scenarioProgress.currentChapterDef.enemyName}
                    </span>
                  ) : (
                    <span className="text-emerald-300">
                      連続任務 {scenarioProgress.completedPrereqCount}/
                      {scenarioProgress.totalPrereqCount} ·{' '}
                      {scenarioProgress.activeQuestTemplate?.title}
                    </span>
                  )}
                </div>
              </div>

              {/* Tutorial Tip Card (Days 1-6 or active Boss) */}
              {tutorialTip && (
                <div className="rounded-xl border border-amber-500/40 bg-[#231B13]/95 p-3">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-xs font-bold text-amber-300">
                      {tutorialTip.title}
                    </p>
                    <button
                      type="button"
                      onClick={() => setTutorialDismissed(true)}
                      aria-label="ヒントを閉じる"
                      className="rounded p-0.5 text-[#9C8B77] hover:bg-[#31261E] hover:text-white"
                    >
                      <X size={13} aria-hidden="true" />
                    </button>
                  </div>
                  <p className="mt-1 text-[11px] leading-relaxed text-[#D8CBB9]">
                    {tutorialTip.body}
                  </p>
                </div>
              )}

              <div className="rounded-xl border border-[#3B2F25] bg-[#1E1712]/95 p-3.5">
                <h2 className="mb-2.5 border-b border-[#33271E] pb-2 font-display text-sm font-bold text-[#F5EFE6]">
                  ギルドメニュー
                </h2>
                <nav className="flex flex-col gap-2">
                  <button
                    type="button"
                    onClick={() => setActiveSubModal('town')}
                    className="flex min-h-[44px] items-center justify-between gap-2 rounded-lg border border-[#3E3126] bg-[#241C16] px-3 text-sm font-medium text-[#F5EFE6] transition-colors hover:border-amber-500/60 hover:bg-[#2E241C]"
                  >
                    <span className="inline-flex items-center gap-2 whitespace-nowrap">
                      <Building2 size={16} className="text-amber-400" aria-hidden="true" />
                      <span>村の様子</span>
                    </span>
                    <span className="font-mono-tabular text-xs text-[#BBA993]">
                      Lv.{townLevel}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveSubModal('guild')}
                    className="flex min-h-[44px] items-center justify-between gap-2 rounded-lg border border-[#3E3126] bg-[#241C16] px-3 text-sm font-medium text-[#F5EFE6] transition-colors hover:border-amber-500/60 hover:bg-[#2E241C]"
                  >
                    <span className="inline-flex items-center gap-2 whitespace-nowrap">
                      <ScrollText size={16} className="text-amber-400" aria-hidden="true" />
                      <span>ギルド情報</span>
                    </span>
                    <span className="font-mono-tabular text-xs text-[#BBA993]">
                      {day}日目
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveSubModal('party')}
                    className="flex min-h-[44px] items-center justify-between gap-2 rounded-lg border border-[#3E3126] bg-[#241C16] px-3 text-sm font-medium text-[#F5EFE6] transition-colors hover:border-amber-500/60 hover:bg-[#2E241C]"
                  >
                    <span className="inline-flex items-center gap-2 whitespace-nowrap">
                      <Users size={16} className="text-amber-400" aria-hidden="true" />
                      <span>パーティー情報</span>
                    </span>
                    <span
                      className={`font-mono-tabular text-xs ${
                        freeRecruitTickets > 0
                          ? 'font-semibold text-emerald-300'
                          : 'text-[#BBA993]'
                      }`}
                    >
                      {parties.length}/{currentStage.partyCap}組
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveSubModal('reputation')}
                    className="flex min-h-[44px] items-center justify-between gap-2 rounded-lg border border-[#3E3126] bg-[#241C16] px-3 text-sm font-medium text-[#F5EFE6] transition-colors hover:border-amber-500/60 hover:bg-[#2E241C]"
                  >
                    <span className="inline-flex items-center gap-2 whitespace-nowrap">
                      <Award size={16} className="text-amber-400" aria-hidden="true" />
                      <span>ギルドの評判</span>
                    </span>
                    <span className={`font-mono-tabular text-xs font-semibold ${repRank.colorClass}`}>
                      {reputation}
                    </span>
                  </button>
                  <div className="mt-1 border-t border-[#33271E] pt-2">
                    <button
                      type="button"
                      onClick={() => setIsHelpOpen(true)}
                      className="flex min-h-[42px] w-full items-center gap-2 rounded-lg border border-[#3E3126] bg-[#1B1510] px-3 text-sm font-medium text-[#D8CBB9] transition-colors hover:border-amber-500/50 hover:text-white"
                    >
                      <HelpCircle size={16} className="text-amber-400" aria-hidden="true" />
                      <span>遊び方</span>
                    </button>
                  </div>
                </nav>
              </div>
            </aside>

            <div className="flex min-w-0 flex-1 flex-col gap-3 sm:gap-4">
              {/* MOBILE: Compact Scenario Objective & Tutorial Strip */}
              <div
                className={`rounded-xl border px-3 py-2 text-xs lg:hidden ${
                  activeBossInProgress
                    ? 'border-red-500/55 bg-[#271515]/95'
                    : 'border-[#3B2F25] bg-[#1E1712]/95'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex min-w-0 items-center gap-1.5 font-bold text-[#F5EFE6]">
                    {activeBossInProgress ? (
                      <Swords size={13} className="shrink-0 text-red-400" aria-hidden="true" />
                    ) : scenarioProgress.isCampaignCompleted ? (
                      <Crown size={13} className="shrink-0 text-amber-300" aria-hidden="true" />
                    ) : (
                      <Flag size={13} className="shrink-0 text-emerald-400" aria-hidden="true" />
                    )}
                    <span className="truncate">
                      {scenarioProgress.currentChapterDef.title}
                    </span>
                  </span>
                  <span className="shrink-0 font-mono-tabular text-[11px] font-semibold text-amber-300">
                    {scenarioProgress.isCampaignCompleted
                      ? '全章制覇'
                      : scenarioProgress.waitingForTownLevel
                        ? `街Lv.${scenarioProgress.waitingForTownLevel}待ち`
                        : scenarioProgress.isBossUnlocked
                          ? '討伐目標'
                          : `${scenarioProgress.completedPrereqCount}/${scenarioProgress.totalPrereqCount}`}
                  </span>
                </div>
                <p className="mt-1 truncate text-[11px] text-[#D8CBB9]">
                  {scenarioProgress.isCampaignCompleted
                    ? '最終ボス討伐済み · ギルド自由運営中'
                    : scenarioProgress.waitingForTownLevel
                      ? `次の章の解放条件：街Lv.${scenarioProgress.waitingForTownLevel} に発展させる`
                      : scenarioProgress.isBossUnlocked
                        ? `出現中：${scenarioProgress.currentChapterDef.enemyName}（放置・失敗で街発展低下）`
                        : `次の任務：${scenarioProgress.activeQuestTemplate?.title ?? ''}`}
                </p>
                {tutorialTip && (
                  <div className="mt-1.5 flex items-start justify-between gap-2 border-t border-[#33271E] pt-1.5 text-[11px] text-amber-200/95">
                    <p className="leading-snug">
                      <span className="font-bold">{tutorialTip.title}：</span>
                      {tutorialTip.body}
                    </p>
                    <button
                      type="button"
                      onClick={() => setTutorialDismissed(true)}
                      aria-label="ヒントを閉じる"
                      className="shrink-0 rounded p-0.5 text-[#9C8B77] hover:text-white"
                    >
                      <X size={12} aria-hidden="true" />
                    </button>
                  </div>
                )}
              </div>

              {/* QUEST HAND: Fanned Card Deck */}
              <section
                aria-label="手元の依頼カード"
                className="min-w-0 rounded-xl border border-[#3B2F25] bg-[#1E1712]/95 p-3 sm:p-4"
              >
            <div className="mb-2.5 flex items-center justify-between gap-2 border-b border-[#33271E] pb-2 sm:mb-3">
              <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-2 gap-y-0.5 sm:gap-x-3">
                <h2 className="font-display text-sm font-bold text-[#F5EFE6] sm:text-base whitespace-nowrap">
                  手元の依頼表（{deskQuests.length}/{handCapacity}枚）
                </h2>
                <span className="inline-flex items-center rounded border border-[#4A3B2F] bg-[#241C16] px-1.5 py-0.5 text-[10px] font-semibold tracking-wide text-[#C8B9A6] whitespace-nowrap">
                  難易度順
                </span>
                <span className="text-[11px] text-[#A89681] sm:hidden">
                  再タップで詳細
                </span>
                <span className="hidden text-xs text-[#A89681] sm:inline">
                  選択中のカードをもう一度クリックすると詳細ポップアップが開きます
                </span>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                {totalAssignedQuestsCount > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      setIsPartyAssignOpen(true);
                      sound.playPaperSelect();
                    }}
                    className="inline-flex min-h-[36px] items-center gap-1 rounded-md border border-amber-600/50 bg-[#271F18] px-2 text-[11px] font-semibold text-amber-200 transition-colors hover:bg-[#32271E] sm:px-2.5 sm:text-xs whitespace-nowrap shrink-0"
                  >
                    <Users size={12} aria-hidden="true" />
                    <span>割当 {totalAssignedQuestsCount}件</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleNextDayClick}
                  disabled={gameState !== 'PLAYING'}
                  className="inline-flex min-h-[36px] items-center gap-1 rounded-lg bg-amber-600 px-3 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-amber-500 disabled:opacity-50 sm:h-9 sm:px-3.5 whitespace-nowrap shrink-0"
                >
                  <Stamp size={13} aria-hidden="true" />
                  <span>次の日へ</span>
                </button>
              </div>
            </div>

            {deskQuests.length === 0 ? (
              <div className="space-y-3 rounded-lg border border-dashed border-[#3B2F25] bg-[#18120E] px-4 py-6 text-center text-xs text-[#9C8B77] sm:py-8">
                <p>
                  手元の依頼カードはすべてパーティーへ渡されました。そのまま派遣を実行するか、割当を調整できます。
                </p>
                {totalAssignedQuestsCount > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      setIsPartyAssignOpen(true);
                      sound.playPaperSelect();
                    }}
                    className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg border border-[#4A3B2F] bg-[#241C16] px-4 text-xs font-semibold text-[#F5EFE6] transition-colors hover:border-amber-500/60 hover:text-amber-200 whitespace-nowrap"
                  >
                    <Users size={14} aria-hidden="true" />
                    <span>割り振り済みを確認・戻す</span>
                  </button>
                )}
              </div>
            ) : (
              <QuestFanDeck
                quests={sortedDeskQuests}
                selectedQuestId={selectedQuest?.id ?? null}
                onSelectQuest={handleQuestCardClick}
              />
            )}
          </section>

          {/* MOBILE: Read-Only Contracted Party List (up to 6) + DESKTOP: Full Parchment */}
          <section
            aria-label="契約パーティー一覧と選択中の依頼書"
            className="min-w-0"
          >
            <div className="rounded-xl border border-[#3B2F25] bg-[#1E1712]/95 px-3 py-2 lg:hidden">
              <div className="mb-1.5 flex items-center justify-between border-b border-[#33271E] pb-1 text-xs">
                <span className="font-display font-bold text-[#F5EFE6]">
                  契約パーティー（{parties.length}/{currentStage.partyCap}組）
                </span>
                <span className="font-mono-tabular text-[11px] text-[#A89681]">
                  最大6組
                </span>
              </div>
              <ul className="grid grid-cols-2 gap-1.5">
                {parties.map((party) => {
                  const assignedCount = (partyAssignments[party.id] ?? []).length;
                  const isOnMission = party.condition === 'on_mission';
                  const isInjured = party.condition === 'injured';
                  const repShort = reputation < party.requiredReputation;
                  return (
                    <li
                      key={party.id}
                      className="rounded-md border border-[#2D231B] bg-[#17120E] px-2 py-1.5"
                    >
                      <div className="flex items-center justify-between gap-1">
                        <div className="flex min-w-0 items-center gap-1">
                          <ElementSymbol
                            element={party.element}
                            size={12}
                            showLabel={false}
                          />
                          <span className="truncate text-[11px] font-semibold text-[#F5EFE6]">
                            {party.name}
                          </span>
                        </div>
                        <span className="font-mono-tabular text-[10px] font-bold text-amber-300 shrink-0">
                          Lv.{party.level}
                        </span>
                      </div>
                      <div className="mt-0.5 flex items-center justify-between gap-1 font-mono-tabular text-[10px]">
                        <span
                          className={
                            isOnMission
                              ? 'text-sky-300'
                              : isInjured
                                ? 'text-rose-300'
                                : assignedCount > 0
                                  ? 'font-semibold text-amber-300'
                                  : 'text-[#A89681]'
                          }
                        >
                          {isOnMission && party.activeMission
                            ? `遠征あと${party.activeMission.daysRemaining}日`
                            : isInjured
                              ? `療養あと${party.recoveryDays}日`
                              : assignedCount > 0
                                ? `割当 ${assignedCount}/${MAX_QUESTS_PER_PARTY}`
                                : '待機中'}
                        </span>
                        {repShort && (
                          <span className="font-semibold text-orange-300 shrink-0">
                            評判不足
                          </span>
                        )}
                      </div>
                    </li>
                  );
                })}
                {Array.from({
                  length: Math.max(0, currentStage.partyCap - parties.length),
                }).map((_, idx) => (
                  <li
                    key={`empty-slot-${idx}`}
                    className="flex flex-col justify-center rounded-md border border-dashed border-[#2D231B] bg-[#14100C] px-2 py-1.5 text-[10px] text-[#7D6D5C]"
                  >
                    <span className="truncate">未契約枠</span>
                    <span>募集中</span>
                  </li>
                ))}
              </ul>
            </div>

            {selectedQuest && (
              <div className="parchment-sheet mx-auto hidden w-full max-w-2xl flex-col justify-between rounded-xl border border-[#C6B193] p-6 shadow-xl lg:flex">
                <div className="space-y-4">
                  {selectedQuest.isBoss && (
                    <div className="flex items-center justify-between gap-2 rounded-md border border-red-700/60 bg-red-900/15 px-3 py-2 text-xs font-semibold text-red-950">
                      <span className="inline-flex items-center gap-1.5">
                        <Swords size={14} className="text-red-700" aria-hidden="true" />
                        <span>
                          {selectedQuest.scenarioStepLabel ?? '討伐目標（ボス）'}
                          {selectedQuest.bossTargetLevel
                            ? ` · 推奨Lv.${selectedQuest.bossTargetLevel}`
                            : ''}
                        </span>
                      </span>
                      <span className="font-mono-tabular font-normal text-red-950">
                        放置・失敗で街発展 -{selectedQuest.bossTownDamage ?? 150}（街Lv低下恐れ）
                      </span>
                    </div>
                  )}

                  {selectedQuest.isScenario && !selectedQuest.isBoss && (
                    <div className="flex items-center justify-between gap-2 rounded-md border border-emerald-700/50 bg-emerald-900/10 px-3 py-2 text-xs font-semibold text-emerald-950">
                      <span className="inline-flex items-center gap-1.5">
                        <Flag size={14} className="text-emerald-700" aria-hidden="true" />
                        <span>{selectedQuest.scenarioStepLabel ?? '連続任務'}</span>
                      </span>
                      <span className="font-normal text-emerald-950/90">
                        達成で章の討伐目標へ近づきます
                      </span>
                    </div>
                  )}

                  {!selectedQuest.isScenario && selectedQuest.isPersistent && (() => {
                    const sector =
                      selectedQuest.persistenceSector ??
                      QUEST_CATEGORY_META[selectedQuest.category].sector;
                    const sectorMeta = DEVELOPMENT_SECTOR_META[sector];
                    const kind = selectedQuest.persistenceKind ?? 'patron';
                    const bannerStyle =
                      kind === 'escalating'
                        ? 'border-rose-700/55 bg-rose-900/15 text-rose-950'
                        : kind === 'recurring'
                          ? 'border-sky-700/45 bg-sky-900/10 text-sky-950'
                          : 'border-purple-700/45 bg-purple-900/10 text-purple-950';
                    const reasonText =
                      selectedQuest.persistenceReason ??
                      (kind === 'escalating'
                        ? sectorMeta.escalatingReason
                        : kind === 'recurring'
                          ? sectorMeta.recurringReason
                          : sectorMeta.patronReason);
                    return (
                      <div className={`space-y-1 rounded-md border px-3 py-2 text-xs ${bannerStyle}`}>
                        <div className="flex items-center justify-between gap-2 font-semibold">
                          <span className="inline-flex items-center gap-1.5">
                            {kind === 'escalating' ? (
                              <Flame size={14} className="text-rose-700" aria-hidden="true" />
                            ) : kind === 'recurring' ? (
                              <Repeat size={14} className="text-sky-700" aria-hidden="true" />
                            ) : (
                              <Crown size={14} className="text-purple-700" aria-hidden="true" />
                            )}
                            <span>
                              {kind === 'escalating'
                                ? `放置悪化 · ${selectedQuest.boardDaysStayed ?? 1}日目（${sectorMeta.label}）`
                                : kind === 'recurring'
                                  ? `連日再掲 · ${selectedQuest.boardDaysStayed ?? 1}/${selectedQuest.maxBoardDays ?? 3}日目（${sectorMeta.label}）`
                                  : `有力者からの依頼（${sectorMeta.label}）`}
                            </span>
                          </span>
                          <span className="font-mono-tabular font-normal opacity-90">
                            {kind === 'escalating'
                              ? '放置で翌日さらに悪化'
                              : kind === 'recurring'
                                ? `最大${selectedQuest.maxBoardDays ?? 3}日間掲示`
                                : '完了・差替まで継続'}
                          </span>
                        </div>
                        <p className="text-[11px] leading-snug opacity-90">{reasonText}</p>
                      </div>
                    );
                  })()}

                  {selectedQuest.isTrouble && (
                    <div className="flex items-center justify-between gap-2 rounded-md border border-orange-700/50 bg-orange-900/15 px-3 py-2 text-xs font-semibold text-orange-950">
                      <span className="inline-flex items-center gap-1.5">
                        <AlertTriangle size={14} className="text-orange-700" aria-hidden="true" />
                        <span>町の厄介ごと</span>
                      </span>
                      <span className="font-mono-tabular font-normal text-orange-950">
                        放置・失敗で脅威度 +{selectedQuest.troubleThreatValue ?? 14}%
                      </span>
                    </div>
                  )}

                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#5E4D3E]">
                    <span className="inline-flex items-center gap-1.5 font-semibold text-[#3B2C20]">
                      単体難易度{' '}
                      <DifficultyStars
                        difficulty={selectedQuest.difficulty}
                        variant="parchment"
                      />
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-semibold text-[#4A3828]">
                      {QUEST_CATEGORY_META[selectedQuest.category].label}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1 font-mono-tabular font-semibold text-[#3B2C20]">
                      <CalendarDays size={13} aria-hidden="true" />
                      <span>所要 {selectedQuest.durationDays}日</span>
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>依頼主: {selectedQuest.client}</span>
                  </div>

                  <div>
                    <p className="text-xs text-[#6B5847]">
                      現場: {selectedQuest.location}
                    </p>
                    <h2 className="mt-1 font-display text-2xl font-bold leading-snug text-[#1E1610] [text-wrap:balance]">
                      {selectedQuest.title}
                    </h2>
                  </div>

                  <p className="text-sm leading-relaxed text-[#33271D]">
                    {selectedQuest.description}
                  </p>

                  <div className="rounded-lg border border-[#CBB89C] bg-[#EDE2CE]/80 p-3.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#4A3828]">
                        <Compass size={14} aria-hidden="true" />
                        <span>現地の調査メモ</span>
                      </span>
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#2E2218]">
                        向いている性格:{' '}
                        <ElementSymbol
                          element={selectedQuest.weakness}
                          size={14}
                          variant="parchment"
                        />
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#463628]">
                      {selectedQuest.hint}（{ELEMENT_INFO[selectedQuest.weakness].specialty}）
                    </p>
                    {(() => {
                      const primarySector = QUEST_CATEGORY_META[selectedQuest.category].sector;
                      const meta = DEVELOPMENT_SECTOR_META[primarySector];
                      const boostMeta = DEVELOPMENT_SECTOR_META[meta.rippleBoostSector];
                      const strainMeta = DEVELOPMENT_SECTOR_META[meta.rippleStrainSector];
                      return (
                        <p className="mt-1.5 border-t border-[#D3C2A8]/80 pt-1.5 text-[11px] text-[#5E4D3E]">
                          発展波及: <strong className="text-[#2E2218]">{meta.label}++</strong>
                          {' · '}
                          <span className="text-emerald-800">{boostMeta.label}+</span>
                          {' · '}
                          <span className="text-rose-800">{strainMeta.label}-</span>
                        </p>
                      );
                    })()}
                  </div>

                  <div className="grid grid-cols-3 gap-3 border-y border-[#D3C2A8] py-3 text-center">
                    <div>
                      <p className="text-[11px] text-[#6B5847]">
                        ギルドの取り分
                      </p>
                      <p className="font-mono-tabular text-base font-bold text-[#2B1F16]">
                        +{selectedQuest.rewardGold} G
                      </p>
                    </div>
                    <div className="border-x border-[#D3C2A8]">
                      <p className="text-[11px] text-[#6B5847]">
                        街の発展度
                      </p>
                      <p className="font-mono-tabular text-base font-bold text-[#2B1F16]">
                        +{selectedQuest.rewardProsperity}
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] text-[#6B5847]">
                        基本経験値
                      </p>
                      <p className="font-mono-tabular text-base font-bold text-[#2B1F16]">
                        +{selectedQuest.rewardExp} EXP
                      </p>
                    </div>
                  </div>
                </div>

                {(() => {
                  const swapCost = selectedQuest.isTrouble
                    ? (selectedQuest.hushCost ?? 90)
                    : SWAP_QUEST_COST;
                  return (
                    <div className="mt-4 space-y-2.5 border-t border-[#D3C2A8] pt-3">
                      <p className="text-xs text-[#5E4D3E]">
                        {selectedQuest.isBoss
                          ? '討伐目標のボスは単独パーティーでのみ出撃でき、放置や失敗で街の発展が損なわれます'
                          : selectedQuest.isScenario
                            ? 'シナリオの連続任務は差し替えできません。達成して次の目標を解放しましょう'
                            : selectedQuest.isTrouble
                              ? '契約パーティーへ割り振るか、高額なもみ消し費で別件へ差し替えられます'
                              : selectedQuest.isPersistent
                                ? '権力者からの依頼は契約パーティーへ任せるか、「他の依頼を探す」でのみ回避できます'
                                : '契約パーティーへ依頼するか、資金を払って別の依頼書と入れ替えられます'}
                      </p>
                      <div className="flex flex-col gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setIsPartyAssignOpen(true);
                            sound.playPaperSelect();
                          }}
                          className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-amber-600 px-4 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-amber-500 whitespace-nowrap"
                        >
                          <Users size={16} aria-hidden="true" />
                          <span>契約パーティーに依頼する</span>
                        </button>
                        <button
                          type="button"
                          disabled={Boolean(selectedQuest.isScenario) || gold < swapCost}
                          onClick={swapSelectedQuest}
                          className={`inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-md border px-3 text-xs font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-45 whitespace-nowrap ${
                            selectedQuest.isTrouble
                              ? 'border-orange-700/70 bg-orange-900/15 text-orange-950 hover:bg-orange-900/25'
                              : 'border-[#9E876A] bg-[#EDE2CE] text-[#2E2218] hover:bg-[#E2D2B7]'
                          }`}
                        >
                          <RefreshCw size={13} aria-hidden="true" />
                          <span>
                            {selectedQuest.isScenario
                              ? '重要任務のため差し替え不可'
                              : selectedQuest.isTrouble
                                ? `もみ消し費で別件へ（${swapCost}G）`
                                : `他の依頼を探す（${swapCost}G）`}
                          </span>
                        </button>
                      </div>
                    </div>
                  );
                })()}
              </div>
            )}
          </section>
            </div>
          </div>
        </main>
      )}

      {/* MOBILE STICKY BOTTOM BAR: Quest Detail Shortcut */}
      {gameState !== 'TITLE_MENU' && (
        <div className="fixed inset-x-0 bottom-0 z-30 border-t border-[#3B2F25] bg-[#16110E]/95 px-4 pt-2.5 pb-[max(0.625rem,env(safe-area-inset-bottom))] backdrop-blur-md lg:hidden">
          <button
            type="button"
            onClick={() => {
              if (!selectedQuest) return;
              setIsQuestDetailOpen(true);
              sound.playPaperSelect();
            }}
            disabled={gameState !== 'PLAYING' || !selectedQuest}
            className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-amber-600 px-4 text-sm font-semibold text-white shadow-lg transition-colors hover:bg-amber-500 active:scale-[0.99] disabled:bg-[#352A21] disabled:text-[#8E7D6A] whitespace-nowrap"
          >
            <ScrollText size={16} aria-hidden="true" />
            <span>クエスト明細</span>
          </button>
        </div>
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
                <span>次の日へ</span>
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
              自動保存された進行データ（{savedGame.day}日目 · Lv.{savedGame.townLevel}）があります。はじめから新しく開始しますか？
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
      {gameState === 'ROUND_SUMMARY' && (
        <RoundSummaryModal report={dayReport} onProceed={proceedToNextDay} />
      )}

      {/* QUEST DETAIL POPUP MODAL */}
      <QuestDetailModal
        quest={selectedQuest}
        isOpen={isQuestDetailOpen}
        gold={gold}
        swapCost={
          selectedQuest?.isTrouble
            ? (selectedQuest.hushCost ?? 90)
            : SWAP_QUEST_COST
        }
        onOpenAssign={() => {
          setIsPartyAssignOpen(true);
          sound.playPaperSelect();
        }}
        onSwapQuest={swapSelectedQuest}
        onClose={() => setIsQuestDetailOpen(false)}
      />

      {/* PARTY ASSIGNMENT MODAL (Fanned Party Deck -> Party Details -> Assign Button) */}
      <PartyAssignModal
        isOpen={isPartyAssignOpen}
        quest={selectedQuest}
        parties={parties}
        partyAssignments={partyAssignments}
        reputation={reputation}
        gold={gold}
        supportCost={SUPPORT_PATIENCE_COST}
        healCost={HEAL_INJURY_COST}
        onAssignQuest={handQuestToParty}
        onDiscardQuest={discardQuestFromParty}
        onSupportPatience={supportPartyPatience}
        onHealInjury={healPartyInjury}
        onOpenPartyDetail={(partyId) => setDetailPartyId(partyId)}
        onClose={() => setIsPartyAssignOpen(false)}
      />

      {/* PARTY DETAIL MODAL */}
      <PartyDetailModal
        party={detailParty}
        currentReputation={reputation}
        gold={gold}
        canDismiss={
          Boolean(detailParty) &&
          detailParty!.condition !== 'on_mission' &&
          (parties.length > 1 || freeRecruitTickets > 0 || gold >= 45)
        }
        freeDismissPenalty={FREE_DISMISS_REP_PENALTY}
        onDismiss={dismissParty}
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
        rerollCost={REROLL_SCOUT_COST}
        onSelectCandidate={hireScoutCandidate}
        onRerollCandidates={rerollScoutCandidates}
        onClose={() => setIsScoutOpen(false)}
      />

      {/* TOWN OVERVIEW MODAL */}
      <TownModal
        isOpen={activeSubModal === 'town'}
        onClose={() => setActiveSubModal(null)}
        onSwitchTab={setActiveSubModal}
        townLevel={townLevel}
        prosperity={prosperity}
        development={development}
        day={day}
        gold={gold}
        investCost={INVEST_TOWN_COST}
        investProsperityGain={investProsperityGain}
        onInvestSector={investInSector}
      />

      {/* GUILD INFO MODAL */}
      <GuildInfoModal
        isOpen={activeSubModal === 'guild'}
        onClose={() => setActiveSubModal(null)}
        onSwitchTab={setActiveSubModal}
        day={day}
        gold={gold}
        townLevel={townLevel}
        prosperity={prosperity}
        reputation={reputation}
        freeTickets={freeRecruitTickets}
        parties={parties}
        partyAssignments={partyAssignments}
        chronicle={chronicle}
        onOpenHelp={() => setIsHelpOpen(true)}
        onOpenScout={openScoutModal}
        onOpenPartyDetail={(partyId) => setDetailPartyId(partyId)}
      />

      {/* PARTY INFO MODAL */}
      <PartyInfoModal
        isOpen={activeSubModal === 'party'}
        onClose={() => setActiveSubModal(null)}
        onSwitchTab={setActiveSubModal}
        parties={parties}
        partyCap={currentStage.partyCap}
        reputation={reputation}
        gold={gold}
        freeTickets={freeRecruitTickets}
        supportCost={SUPPORT_PATIENCE_COST}
        healCost={HEAL_INJURY_COST}
        onOpenDetail={(partyId) => setDetailPartyId(partyId)}
        onSupportPatience={supportPartyPatience}
        onHealInjury={healPartyInjury}
        onOpenScout={openScoutModal}
      />

      {/* REPUTATION MODAL */}
      <ReputationModal
        isOpen={activeSubModal === 'reputation'}
        onClose={() => setActiveSubModal(null)}
        onSwitchTab={setActiveSubModal}
        reputation={reputation}
        threat={threat}
        freeTickets={freeRecruitTickets}
        parties={parties}
        onOpenScout={openScoutModal}
        onOpenPartyDetail={(partyId) => setDetailPartyId(partyId)}
      />

      {/* HELP / RULES MODAL */}
      {isHelpOpen && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center overscroll-contain bg-black/75 p-0 backdrop-blur-xs sm:items-center sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="help-modal-title"
        >
          <div className="flex h-dvh w-full max-w-xl flex-col overflow-hidden bg-[#211A15] text-[#F5EFE6] shadow-2xl sm:h-auto sm:max-h-[90dvh] sm:rounded-xl sm:border sm:border-[#4A3B2F]">
            <div className="flex shrink-0 items-center justify-between border-b border-[#3A2E24] px-4 py-3.5 sm:px-6 sm:py-4">
              <h2 id="help-modal-title" className="font-display text-lg font-bold sm:text-xl">
                受付業務の手引き
              </h2>
              <button
                type="button"
                onClick={() => setIsHelpOpen(false)}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-[#4A3B2F] px-3.5 text-sm font-medium text-[#E5D7C6] hover:bg-[#31261E] sm:h-10 sm:min-h-0 whitespace-nowrap shrink-0"
              >
                <X size={16} aria-hidden="true" />
                <span>閉じる</span>
              </button>
            </div>
            <div className="flex-1 space-y-4 overflow-y-auto overscroll-contain p-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] text-sm leading-relaxed text-[#DDD0BF] desk-scroll sm:p-6">
              <div>
                <h3 className="font-semibold text-amber-300">
                  1. 街の発展度・敵襲による「街Lv低下」と「ギルドの評判」
                </h3>
                <p className="mt-1 text-xs">
                  街Lvが初めて上がるたびに「パーティー無料招待枠」が1回付与されます。ただし各章の「討伐目標（ボス）」を放置したり討伐に失敗したりすると、街の発展度が削られ街Lvが下がる危険があります。一方「ギルドの評判」は任務成功で上がり、失敗・全軍未派遣・高脅威・手切れ金なしの契約解除で低下します。
                </p>
              </div>
              <div>
                <h3 className="font-semibold text-amber-300">
                  2. 地域の脅威度と「町の厄介ごと」・もみ消し費
                </h3>
                <p className="mt-1 text-xs">
                  手元に届く「町の厄介ごと」を割り振らず放置したり失敗したりすると脅威度が上昇し、50%以上で毎日評判低下や取り分控除が発生します。誰かに任せて達成するか、高額な「もみ消し費」を払って別件へ差し替えて抑えましょう。
                </p>
              </div>
              <div>
                <h3 className="font-semibold text-amber-300">
                  3. 成長の鈍化・4択募集・契約解除による部隊入れ替え
                </h3>
                <p className="mt-1 text-xs">
                  部隊のレベルアップはLv.2以降さらに緩やかになり、格下依頼ではほとんど成長しません。ギルド評判を高めるほど4択募集に高レベル帯の精鋭が登場するため、手切れ金を払って契約解除しながら部隊を入れ替えていきましょう。
                </p>
              </div>
              <div>
                <h3 className="font-semibold text-amber-300">
                  4. 全5章の連続任務・ボス討伐と「最終ボス」
                </h3>
                <p className="mt-1 text-xs">
                  各章の連続任務（緑枠）を順番に達成すると、その章の「討伐目標（赤枠ボス）」が出現します。ボス戦は1部隊での単独出撃となり、第5章の最終ボス「災厄の古龍・イグニヴァル」を討伐するとゲームクリアです。最高Lv.8の部隊なら気質を問わず90%以上の勝率で討伐できます。
                </p>
              </div>
              <div>
                <h3 className="font-semibold text-amber-300">
                  5. 街の投資バランスと「連日再掲・放置悪化」の依頼
                </h3>
                <p className="mt-1 text-xs">
                  発展した分野ほどその系統の正規依頼が集まりやすくなり、報酬にもわずかな上乗せが付きます。反対に「村の様子」のグラフで平均より遅れている分野ほど、ボードに残り続ける「連日再掲（青枠）」や放置で難易度・脅威度が上がる「放置悪化（赤紫枠）」「町の厄介ごと」が発生しやすくなります。
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* VICTORY MODAL */}
      {gameState === 'VICTORY' && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="victory-modal-title"
        >
          <div className="w-full max-w-lg overflow-hidden rounded-xl border border-amber-500/50 bg-[#211A15] p-6 text-center text-[#F5EFE6] shadow-2xl">
            <p className="text-xs font-mono-tabular text-amber-300">
              最終目標達成 · {day}日目
            </p>
            <h2
              id="victory-modal-title"
              className="mt-1 font-display text-2xl font-bold text-amber-200"
            >
              「災厄の古龍・イグニヴァル」を討伐しました！
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#D8CBB9]">
              小さな開拓村から始まったギルドは、あなたの的確な采配によって王都級都市へと成長し、ついに大陸を脅かす古龍を打ち倒しました！
            </p>
            <div className="mt-5 grid grid-cols-3 gap-3 rounded-lg border border-[#3A2E24] bg-[#19130F] p-3 font-mono-tabular text-xs">
              <div>
                <p className="text-[#9E8C77]">経過日数</p>
                <p className="mt-0.5 text-base font-bold text-white">{day}日</p>
              </div>
              <div>
                <p className="text-[#9E8C77]">在籍部隊</p>
                <p className="mt-0.5 text-base font-bold text-emerald-300">
                  {parties.length}組
                </p>
              </div>
              <div>
                <p className="text-[#9E8C77]">発展度</p>
                <p className="mt-0.5 text-base font-bold text-amber-300">
                  {prosperity}
                </p>
              </div>
            </div>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:justify-center">
              <button
                type="button"
                onClick={continueEndlessAfterVictory}
                className="inline-flex min-h-[48px] w-full items-center justify-center rounded-lg border border-[#4A3B2F] px-5 text-sm font-semibold text-[#F5EFE6] hover:bg-[#31261E] sm:h-11 sm:min-h-0 sm:w-auto whitespace-nowrap shrink-0"
              >
                このまま続ける
              </button>
              <button
                type="button"
                onClick={startNewGame}
                className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-lg bg-amber-600 px-5 text-sm font-semibold text-white hover:bg-amber-500 sm:h-11 sm:min-h-0 sm:w-auto whitespace-nowrap shrink-0"
              >
                <RotateCcw size={15} aria-hidden="true" />
                <span>もう一度遊ぶ</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* GAME OVER MODAL */}
      {gameState === 'GAME_OVER' && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="gameover-modal-title"
        >
          <div className="w-full max-w-md overflow-hidden rounded-xl border border-rose-800/60 bg-[#211A15] p-5 text-center text-[#F5EFE6] shadow-2xl sm:p-6">
            <p className="text-xs font-mono-tabular text-rose-400">
              業務継続不可 · {day}日目
            </p>
            <h2
              id="gameover-modal-title"
              className="mt-1 font-display text-xl font-bold text-[#F5EFE6] sm:text-2xl"
            >
              在籍パーティーがいなくなりました
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#CFC0AE]">
              全滅や待機限界による離脱で全てのパーティーを失い、ギルドは閉鎖を余儀なくされました。
            </p>
            <div className="mt-5 grid grid-cols-2 gap-3 rounded-lg border border-[#3A2E24] bg-[#19130F] p-3 font-mono-tabular text-xs">
              <div>
                <p className="text-[#9E8C77]">到達街ランク</p>
                <p className="mt-0.5 text-base font-bold text-white">
                  Lv.{townLevel}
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
                onClick={startNewGame}
                className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-lg bg-amber-600 px-6 text-sm font-semibold text-white hover:bg-amber-500 sm:h-11 sm:min-h-0 sm:w-auto whitespace-nowrap shrink-0"
              >
                <RotateCcw size={15} aria-hidden="true" />
                <span>もう一度遊ぶ</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
