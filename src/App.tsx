import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Award,
  BookOpen,
  Building2,
  CalendarDays,
  Check,
  Clock,
  Coins,
  Compass,
  Crown,
  HeartPulse,
  HelpCircle,
  Info,
  RefreshCw,
  RotateCcw,
  ScrollText,
  ShieldAlert,
  Sparkles,
  Stamp,
  Ticket,
  TrendingUp,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import {
  DifficultyStars,
  ElementSymbol,
  PartyEmblem,
} from './components/AttributeIcon';
import {
  GuildInfoModal,
  PartyInfoModal,
  ReputationModal,
  SubModalKey,
} from './components/GuildStatusModals';
import { PartyDetailModal } from './components/PartyDetailModal';
import { RoundSummaryModal } from './components/RoundSummaryModal';
import { ScoutModal } from './components/ScoutModal';
import { TownModal } from './components/TownModal';
import {
  createStarterParties,
  DAILY_HAND_SIZE,
  DESK_TEXTURE_PATH,
  DEVELOPMENT_SECTOR_META,
  ELEMENT_INFO,
  getGrowthMultiplierForMembers,
  MAX_QUESTS_PER_PARTY,
  QUEST_CATEGORY_META,
  TOWN_STAGES,
} from './data/guildData';
import {
  AdventurerParty,
  ChronicleEntry,
  DayReport,
  DevelopmentSector,
  GameState,
  Quest,
  ScoutCandidate,
  TownDevelopment,
} from './types/game';
import {
  drawSingleQuest,
  evaluateSynthesizedQuests,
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
import { sound } from './utils/sound';

const INITIAL_REPUTATION = 30;
const FREE_DISMISS_REP_PENALTY = 5;
const REROLL_SCOUT_COST = 15;
const SUPPORT_PATIENCE_COST = 30;
const HEAL_INJURY_COST = 35;
const SWAP_QUEST_COST = 25;
const INVEST_TOWN_COST = 100;
const INVEST_PROSPERITY_GAIN = 35;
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
  const [partyAssignments, setPartyAssignments] = useState<
    Record<string, Quest[]>
  >({});
  const [selectedQuestId, setSelectedQuestId] = useState<string | null>(null);
  const [detailPartyId, setDetailPartyId] = useState<string | null>(null);
  const [dayReport, setDayReport] = useState<DayReport | null>(null);
  const [chronicle, setChronicle] = useState<ChronicleEntry[]>([]);
  const [victoryAcknowledged, setVictoryAcknowledged] = useState<boolean>(false);

  const [activeSubModal, setActiveSubModal] = useState<SubModalKey | null>(null);
  const [isHelpOpen, setIsHelpOpen] = useState<boolean>(false);
  const [isScoutOpen, setIsScoutOpen] = useState<boolean>(false);
  const [scoutCandidates, setScoutCandidates] = useState<ScoutCandidate[]>([]);
  const [deskImgError, setDeskImgError] = useState<boolean>(false);
  const [heroImgError, setHeroImgError] = useState<boolean>(false);

  const anyModalOpen =
    Boolean(activeSubModal) ||
    isHelpOpen ||
    isScoutOpen ||
    Boolean(detailPartyId) ||
    gameState === 'ROUND_SUMMARY' ||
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

  const prosperity = getTotalProsperity(development);
  const currentStage = getTownStage(townLevel);
  const nextStage = TOWN_STAGES.find((s) => s.level === townLevel + 1) ?? null;
  const repRank = getReputationRank(reputation);
  const threatStage = getThreatStage(threat);

  const selectedQuest = useMemo(
    () =>
      deskQuests.find((q) => q.id === selectedQuestId) ?? deskQuests[0] ?? null,
    [deskQuests, selectedQuestId]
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

  function startNewGame() {
    const starterParties = createStarterParties();
    const initialHand = generateDailyQuestHand(
      1,
      1,
      starterParties,
      [],
      0,
      INITIAL_TOWN_DEVELOPMENT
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
    setPartyAssignments({});
    setSelectedQuestId(initialHand[0]?.id ?? null);
    setDetailPartyId(null);
    setDayReport(null);
    setChronicle([
      {
        day: 1,
        message:
          '辺境の開拓村にギルド出張所を開設。評判を高め、地域の脅威を抑えながら部隊を率いよう。',
        kind: 'info',
      },
    ]);
    setVictoryAcknowledged(false);
    setActiveSubModal(null);
    setIsHelpOpen(false);
    setIsScoutOpen(false);
    setScoutCandidates([]);
    setGameState('PLAYING');
    sound.playPaperSelect();
  }

  function selectQuest(questId: string) {
    setSelectedQuestId(questId);
    sound.playPaperSelect();
  }

  function handQuestToParty(partyId: string) {
    if (!selectedQuest) return;
    const targetParty = parties.find((p) => p.id === partyId);
    if (!targetParty || targetParty.condition !== 'ready') return;

    const currentList = partyAssignments[partyId] ?? [];
    if (currentList.length >= MAX_QUESTS_PER_PARTY) return;

    const handedQuest = selectedQuest;
    const remainingIdx = deskQuests.findIndex((q) => q.id === handedQuest.id);
    const remaining = deskQuests.filter((q) => q.id !== handedQuest.id);
    const nextSelected =
      remaining[remainingIdx] ?? remaining[remainingIdx - 1] ?? null;

    setPartyAssignments((prev) => ({
      ...prev,
      [partyId]: [...(prev[partyId] ?? []), handedQuest],
    }));
    setDeskQuests(remaining);
    setSelectedQuestId(nextSelected?.id ?? null);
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
      setScoutCandidates(generateScoutCandidates(parties, reputation));
    }
    setIsScoutOpen(true);
    sound.playPaperSelect();
  }

  function rerollScoutCandidates() {
    if (gold < REROLL_SCOUT_COST) return;
    setGold((g) => g - REROLL_SCOUT_COST);
    setScoutCandidates(generateScoutCandidates(parties, reputation));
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
    if (!selectedQuest) return;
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
    const nextDev: TownDevelopment = {
      ...development,
      [sector]: development[sector] + INVEST_PROSPERITY_GAIN,
    };
    const nextProsperity = getTotalProsperity(nextDev);
    const nextLevel = Math.max(
      townLevel,
      getTownLevelFromProsperity(nextProsperity)
    );
    const meta = DEVELOPMENT_SECTOR_META[sector];
    setGold((g) => g - INVEST_TOWN_COST);
    setDevelopment(nextDev);

    const logs: ChronicleEntry[] = [
      {
        day,
        message: `${meta.investLabel}へ ${INVEST_TOWN_COST}G を投資し、「${meta.label}」が +${INVEST_PROSPERITY_GAIN} 上昇した（${meta.effectText}）。`,
        kind: 'growth',
      },
    ];

    if (nextLevel > townLevel) {
      const gainedTickets = nextLevel - townLevel;
      setTownLevel(nextLevel);
      setFreeRecruitTickets((t) => t + gainedTickets);
      const newStage = getTownStage(nextLevel);
      logs.unshift({
        day,
        message: `投資により街が「${newStage.title}（Lv.${newStage.level}）」へ発展！ パーティー無料招待枠 +${gainedTickets} を獲得。`,
        kind: 'growth',
      });
      sound.playLevelUp();
    } else {
      sound.playSuccess();
    }

    setChronicle((prev) => [...logs, ...prev].slice(0, 45));
  }

  function executeDayDispatch() {
    const {
      updatedParties,
      nextDevelopment,
      nextTownLevel,
      nextReputation,
      nextThreat,
      report,
    } = resolveDayDispatches(
      day,
      deskQuests,
      partyAssignments,
      parties,
      development,
      townLevel,
      reputation,
      threat
    );

    setParties(updatedParties);
    setGold((g) => Math.max(0, g + report.totalGoldDelta));
    setDevelopment(nextDevelopment);
    setTownLevel(nextTownLevel);
    setReputation(nextReputation);
    setThreat(nextThreat);
    if (report.freeTicketsGained > 0) {
      setFreeRecruitTickets((t) => t + report.freeTicketsGained);
    }
    setDayReport(report);

    const newLogs: ChronicleEntry[] = [];
    if (report.townLevelAfter > report.townLevelBefore) {
      const stage = getTownStage(report.townLevelAfter);
      newLogs.push({
        day,
        message: `街が発展し「${stage.title}（Lv.${stage.level}）」へ昇格！ 無料招待枠 +${report.freeTicketsGained} を獲得。`,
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
    if (report.returnedPersistentQuests.length > 0) {
      newLogs.push({
        day,
        message: `失敗により「権力者からの依頼」${report.returnedPersistentQuests.length}件が翌日の依頼束に残された。`,
        kind: 'warning',
      });
    }
    if (newLogs.length > 0) {
      setChronicle((prev) => [...newLogs, ...prev].slice(0, 45));
    }

    const hasLevelOrTown =
      report.townLevelAfter > report.townLevelBefore ||
      report.resolutions.some((r) => r.leveledUp);
    const hasLoss =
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

    setGameState('ROUND_SUMMARY');
  }

  function dealNextDayHand(nextDayNumber: number) {
    const carriedMap = new Map<string, Quest>();
    for (const q of deskQuests) {
      if (q.isPersistent) carriedMap.set(q.id, q);
    }
    for (const q of dayReport?.returnedPersistentQuests ?? []) {
      carriedMap.set(q.id, q);
    }
    const carriedQuests = Array.from(carriedMap.values()).slice(
      0,
      DAILY_HAND_SIZE
    );
    const freshHand = generateDailyQuestHand(
      nextDayNumber,
      townLevel,
      parties,
      carriedQuests,
      threat,
      development
    );
    setDay(nextDayNumber);
    setDeskQuests(freshHand);
    setPartyAssignments({});
    setSelectedQuestId(freshHand[0]?.id ?? null);
    setScoutCandidates([]);
    setDayReport(null);
    setGameState('PLAYING');
    sound.playPaperSelect();
  }

  function proceedToNextDay() {
    if (parties.length === 0) {
      setGameState('GAME_OVER');
      return;
    }
    if (townLevel >= 5 && !victoryAcknowledged) {
      setVictoryAcknowledged(true);
      setGameState('VICTORY');
      return;
    }
    dealNextDayHand(day + 1);
  }

  function continueEndlessAfterVictory() {
    dealNextDayHand(day + 1);
  }

  const ctaLabel =
    activeDispatchedPartiesCount > 0
      ? `派遣を実行する（${activeDispatchedPartiesCount}組 · ${totalAssignedQuestsCount}件）`
      : ongoingPartyCount > 0 && readyPartyCount === 0
        ? '次の日へ進める（遠征経過）'
        : '派遣せず日を終える';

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

          <nav
            aria-label="ギルドメニュー"
            className="hidden lg:flex items-center gap-5 text-sm font-medium text-[#D5C5B2]"
          >
            <button
              type="button"
              onClick={() => setActiveSubModal('town')}
              disabled={gameState === 'TITLE_MENU'}
              className="inline-flex items-center gap-1.5 hover:text-white disabled:opacity-40 transition-colors whitespace-nowrap shrink-0"
            >
              <Building2 size={15} aria-hidden="true" />
              <span>村の様子</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveSubModal('guild')}
              disabled={gameState === 'TITLE_MENU'}
              className="inline-flex items-center gap-1.5 hover:text-white disabled:opacity-40 transition-colors whitespace-nowrap shrink-0"
            >
              <ScrollText size={15} aria-hidden="true" />
              <span>ギルド情報</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveSubModal('party')}
              disabled={gameState === 'TITLE_MENU'}
              className="inline-flex items-center gap-1.5 hover:text-white disabled:opacity-40 transition-colors whitespace-nowrap shrink-0"
            >
              <Users size={15} aria-hidden="true" />
              <span>パーティー情報</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveSubModal('reputation')}
              disabled={gameState === 'TITLE_MENU'}
              className="inline-flex items-center gap-1.5 hover:text-white disabled:opacity-40 transition-colors whitespace-nowrap shrink-0"
            >
              <Award size={15} aria-hidden="true" />
              <span>ギルドの評判</span>
            </button>
            <button
              type="button"
              onClick={() => setIsHelpOpen(true)}
              className="inline-flex items-center gap-1.5 hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              <HelpCircle size={15} aria-hidden="true" />
              <span>遊び方</span>
            </button>
          </nav>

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
                onClick={executeDayDispatch}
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
                  依頼カードを見極めて渡し、小さな開拓村を大都市へ育てよう。
                </h1>
                <p className="text-sm leading-relaxed text-[#CFC0AE] sm:text-base">
                  あなたは辺境ギルドの受付担当です。手元の8枚の依頼カードから依頼の気質や長期日程を見抜き、各パーティーの性格と暮らしの余裕に目を配りながら派遣を組み立てましょう。
                </p>
              </div>

              <div className="flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center sm:gap-4">
                <button
                  type="button"
                  onClick={startNewGame}
                  className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-lg bg-amber-600 px-6 text-base font-semibold text-white transition-colors hover:bg-amber-500 sm:h-12 sm:w-auto whitespace-nowrap shrink-0"
                >
                  <span>受付業務を始める</span>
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
                  title="街の発展度は下がらない不可逆の成長軸です"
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

          {/* UPPER WORKSPACE: Selected Parchment (Left) + Party Roster (Right) */}
          <div className="order-3 lg:order-2 grid min-w-0 grid-cols-1 gap-4 lg:grid-cols-12 lg:gap-5">
            {/* LEFT: Selected Quest Parchment */}
            <section
              aria-label="選択中の依頼書"
              className="flex min-w-0 flex-col lg:col-span-5"
            >
              {selectedQuest ? (
                <div className="parchment-sheet relative flex flex-1 flex-col justify-between rounded-xl border border-[#C6B193] p-4 sm:p-6 shadow-xl">
                      <div className="space-y-3 sm:space-y-4">
                    {selectedQuest.isPersistent && (
                      <div className="flex items-center justify-between gap-2 rounded-md border border-rose-700/45 bg-rose-900/10 px-3 py-2 text-xs font-semibold text-rose-900">
                        <span className="inline-flex items-center gap-1.5">
                          <Crown size={14} aria-hidden="true" />
                          <span>権力者からの依頼</span>
                        </span>
                        <span className="font-normal text-rose-950/90">
                          翌日や失敗時も手元に残り続けます
                        </span>
                      </div>
                    )}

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
                      <h2 className="mt-1 font-display text-xl font-bold leading-snug text-[#1E1610] sm:text-2xl [text-wrap:balance]">
                        {selectedQuest.title}
                      </h2>
                    </div>

                    <p className="text-sm leading-relaxed text-[#33271D]">
                      {selectedQuest.description}
                    </p>

                    {/* Client Hint & Temperament Match Box */}
                    <div className="rounded-lg border border-[#CBB89C] bg-[#EDE2CE]/80 p-3 sm:p-3.5">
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
                    </div>

                    {/* Reward Row */}
                    <div className="grid grid-cols-3 gap-2 border-y border-[#D3C2A8] py-2.5 text-center sm:gap-3 sm:py-3">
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
                      <div className="mt-3.5 flex flex-col gap-2.5 border-t border-[#D3C2A8] pt-3 sm:mt-4 sm:flex-row sm:items-center sm:justify-between">
                        <span className="text-xs text-[#5E4D3E]">
                          {selectedQuest.isTrouble
                            ? '高額なもみ消し費を払えば、脅威を広げず別件へ差し替えられます'
                            : selectedQuest.isPersistent
                              ? '権力者からの依頼は「他の依頼を探す」でのみ回避できます'
                              : 'パーティーへ手渡すか、資金で他の依頼を探せます'}
                        </span>
                        <button
                          type="button"
                          disabled={gold < swapCost}
                          onClick={swapSelectedQuest}
                          className={`inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-md border px-3 text-xs font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-45 sm:h-9 sm:min-h-0 sm:w-auto whitespace-nowrap shrink-0 ${
                            selectedQuest.isTrouble
                              ? 'border-orange-700/70 bg-orange-900/15 text-orange-950 hover:bg-orange-900/25'
                              : 'border-[#9E876A] bg-[#EDE2CE] text-[#2E2218] hover:bg-[#E2D2B7]'
                          }`}
                        >
                          <RefreshCw size={13} aria-hidden="true" />
                          <span>
                            {selectedQuest.isTrouble
                              ? `もみ消し費で別件へ（${swapCost}G）`
                              : `他の依頼を探す（${swapCost}G）`}
                          </span>
                        </button>
                      </div>
                    );
                  })()}
                </div>
              ) : (
                <div className="flex flex-1 items-center justify-center rounded-xl border border-[#3B2F25] bg-[#1E1712] p-6 text-center text-sm text-[#BBA993] sm:p-8">
                  {deskQuests.length === 0
                    ? '手元の依頼カードをすべて割り振りました。「戻す」で手元に戻すか、派遣を実行してください。'
                    : '手元の依頼カードから1枚選択してください。'}
                </div>
              )}
            </section>

            {/* RIGHT: Adventurer Party Roster */}
            <section
              aria-label="在籍冒険者パーティー"
              className="flex min-w-0 flex-col rounded-xl border border-[#3B2F25] bg-[#1E1712]/95 p-3.5 sm:p-4 lg:col-span-7"
            >
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-[#33271E] pb-2.5">
                <h2 className="font-display text-base font-bold text-[#F5EFE6]">
                  冒険者パーティー（{parties.length} / {currentStage.partyCap}組）
                </h2>
                <span className="text-[11px] sm:text-xs text-[#A89681]">
                  「詳細」から経緯確認・契約解除が可能
                </span>
              </div>

              <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
                {parties.map((party) => {
                  const isInjured = party.condition === 'injured';
                  const isOnMission = party.condition === 'on_mission';
                  const assignedList = partyAssignments[party.id] ?? [];
                  const isFull = assignedList.length >= MAX_QUESTS_PER_PARTY;
                  const canAddHere =
                    party.condition === 'ready' && !isFull && Boolean(selectedQuest);

                  const currentBundleEval =
                    assignedList.length > 0
                      ? evaluateSynthesizedQuests(assignedList, party)
                      : null;

                  const withSelectedEval =
                    canAddHere && selectedQuest
                      ? evaluateSynthesizedQuests(
                          [...assignedList, selectedQuest],
                          party
                        )
                      : null;

                  const expPct = Math.min(
                    100,
                    Math.round((party.exp / party.nextExp) * 100)
                  );
                  const growthMult = getGrowthMultiplierForMembers(
                    party.memberCount
                  );

                  const previewRiskStyles = withSelectedEval
                    ? {
                        safe: { textClass: 'text-emerald-300', icon: Check },
                        moderate: { textClass: 'text-amber-300', icon: Sparkles },
                        risky: { textClass: 'text-orange-300', icon: AlertTriangle },
                        lethal: { textClass: 'text-rose-400', icon: ShieldAlert },
                      }[withSelectedEval.riskTag]
                    : null;
                  const PreviewIcon = previewRiskStyles?.icon;

                  return (
                    <div
                      key={party.id}
                      className={`flex flex-col justify-between rounded-lg border p-3.5 transition-all duration-150 ${
                        isInjured || isOnMission
                          ? 'border-[#2E241C] bg-[#17120E]'
                          : assignedList.length > 0
                            ? 'border-amber-500/70 bg-[#271E17]'
                            : 'border-[#3B2F25] bg-[#241C16]'
                      }`}
                    >
                      <div>
                        <div className="flex items-start gap-3">
                          <PartyEmblem element={party.element} size={38} />
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-2">
                              <p className="truncate text-sm font-bold text-[#F5EFE6]">
                                {party.name}
                              </p>
                              <button
                                type="button"
                                onClick={() => setDetailPartyId(party.id)}
                                className="inline-flex min-h-[40px] min-w-[44px] items-center justify-center gap-1 rounded-md border border-[#4A3B2F] px-3 text-xs font-medium text-[#E5D7C6] hover:border-amber-500/70 hover:text-amber-200 sm:h-7 sm:min-h-0 sm:px-2 sm:text-[11px] whitespace-nowrap shrink-0"
                              >
                                <Info size={12} aria-hidden="true" />
                                <span>詳細</span>
                              </button>
                            </div>

                            <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#C2B29F]">
                              <span className="font-mono-tabular font-bold text-amber-300">
                                Lv.{party.level}
                              </span>
                              <span aria-hidden="true">·</span>
                              <ElementSymbol element={party.element} size={12} />
                              <span aria-hidden="true">·</span>
                              <span className="font-mono-tabular text-[#E8DBC9]">
                                {party.memberCount}名（成長 {growthMult.toFixed(2)}x）
                              </span>
                              <span aria-hidden="true">·</span>
                              <span
                                className={`font-mono-tabular ${
                                  reputation < party.requiredReputation
                                    ? 'font-semibold text-orange-300'
                                    : 'text-[#B8A792]'
                                }`}
                              >
                                要求評判 {party.requiredReputation}
                                {reputation < party.requiredReputation
                                  ? '（不足 · 離脱恐れ）'
                                  : ''}
                              </span>
                            </div>

                            <p className="mt-1 text-[11px] text-[#B8A792]">
                              <span className="text-[#9E8C77]">{party.originTag}</span>
                              <span className="mx-1.5 text-[#5C4B3C]">·</span>
                              <span
                                className={
                                  party.patienceDays <= 1 && party.condition === 'ready'
                                    ? 'font-semibold text-rose-400'
                                    : 'text-[#D8CBB9]'
                                }
                              >
                                仕事せずともあと {party.patienceDays}日は暮らせる（待機 {party.patienceDays}/{party.maxPatienceDays}）
                              </span>
                            </p>

                            {/* EXP Bar */}
                            <div className="mt-2 flex items-center gap-2">
                              <div className="h-1.5 flex-1 overflow-hidden rounded-sm bg-[#16110E]">
                                <div
                                  className="h-full bg-amber-500/85"
                                  style={{ width: `${expPct}%` }}
                                />
                              </div>
                              <span className="font-mono-tabular text-[11px] text-[#A89681]">
                                {party.exp}/{party.nextExp}
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* Active Multi-Day Mission Banner */}
                        {isOnMission && party.activeMission && (
                          <div className="mt-3 rounded-md border border-sky-800/40 bg-sky-950/25 p-2.5 text-xs">
                            <div className="flex items-center justify-between gap-2 font-semibold text-sky-300">
                              <span className="inline-flex items-center gap-1">
                                <Compass size={13} aria-hidden="true" />
                                <span>遠征中（{party.activeMission.quests.length}件）</span>
                              </span>
                              <span className="font-mono-tabular">
                                帰還まであと {party.activeMission.daysRemaining}日
                              </span>
                            </div>
                            <p className="mt-1 truncate text-[11px] text-[#C8D8E6]">
                              {party.activeMission.quests.map((q) => q.title).join(' / ')}
                            </p>
                          </div>
                        )}

                        {/* Assigned Quest Slots (up to 3) */}
                        {assignedList.length > 0 && (
                          <div className="mt-3 space-y-1.5 rounded-md border border-[#3B2F25] bg-[#1A1410] p-2.5">
                            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                              <span className="font-semibold text-amber-300 font-mono-tabular">
                                合成 {assignedList.length}/{MAX_QUESTS_PER_PARTY}枚 · ★{currentBundleEval?.combinedDifficulty} · {currentBundleEval?.totalDays}日
                              </span>
                              {currentBundleEval && (
                                <span
                                  className={`font-mono-tabular font-semibold ${
                                    currentBundleEval.riskTag === 'lethal'
                                      ? 'text-rose-400'
                                      : currentBundleEval.riskTag === 'risky'
                                        ? 'text-orange-300'
                                        : 'text-emerald-300'
                                  }`}
                                >
                                  成功 {currentBundleEval.successRate}%
                                  {currentBundleEval.wipeoutRiskPercent > 0
                                    ? ` · 全滅危険 ${currentBundleEval.wipeoutRiskPercent}%`
                                    : ''}
                                </span>
                              )}
                            </div>
                            <ul className="space-y-1">
                              {assignedList.map((q) => (
                                <li
                                  key={q.id}
                                  className="flex items-center justify-between gap-2 text-xs text-[#E5D7C6]"
                                >
                                  <span className="flex min-w-0 items-center gap-1.5">
                                    {q.isPersistent && (
                                      <Crown
                                        size={12}
                                        className="text-rose-400 shrink-0"
                                        aria-label="権力者からの依頼"
                                      />
                                    )}
                                    <span className="font-mono-tabular text-amber-300 shrink-0">
                                      ★{q.difficulty}
                                    </span>
                                    <ElementSymbol
                                      element={q.weakness}
                                      size={11}
                                      showLabel={false}
                                    />
                                    <span className="truncate">{q.title}</span>
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => discardQuestFromParty(party.id, q.id)}
                                    title="この依頼を外して手元に戻す"
                                    className="inline-flex min-h-[38px] items-center gap-1 rounded border border-[#4A3B2F] px-2.5 text-xs text-[#CBBAA5] hover:border-amber-500/60 hover:text-amber-200 sm:h-6 sm:min-h-0 sm:px-1.5 sm:text-[11px] whitespace-nowrap shrink-0"
                                  >
                                    <X size={11} aria-hidden="true" />
                                    <span>戻す</span>
                                  </button>
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>

                      {/* Bottom Action / Preview Row */}
                      <div className="mt-3 flex flex-col gap-2.5 border-t border-[#342920] pt-2.5 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
                        {isInjured ? (
                          <>
                            <span className="text-xs font-medium text-rose-400">
                              負傷療養中（あと {party.recoveryDays} 日で復帰）
                            </span>
                            <button
                              type="button"
                              disabled={gold < HEAL_INJURY_COST}
                              onClick={() => healPartyInjury(party.id)}
                              className="inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-md border border-emerald-700/60 bg-emerald-950/35 px-3 text-xs font-semibold text-emerald-200 transition-colors hover:bg-emerald-900/50 disabled:cursor-not-allowed disabled:opacity-45 sm:h-8 sm:min-h-0 sm:w-auto sm:px-2.5 sm:text-[11px] whitespace-nowrap shrink-0"
                            >
                              <HeartPulse size={13} aria-hidden="true" />
                              <span>治療薬（-1日 · {HEAL_INJURY_COST}G）</span>
                            </button>
                          </>
                        ) : isOnMission ? (
                          <span className="text-xs text-sky-300">
                            本日の新たな派遣はできません
                          </span>
                        ) : (
                          <>
                            <div className="min-w-0 text-xs">
                              {isFull ? (
                                <span className="text-[#A89681]">
                                  割当上限（{MAX_QUESTS_PER_PARTY}枚）に到達
                                </span>
                              ) : withSelectedEval && previewRiskStyles && PreviewIcon ? (
                                <span
                                  className={`inline-flex items-center gap-1 font-mono-tabular font-semibold ${previewRiskStyles.textClass}`}
                                >
                                  <PreviewIcon size={13} aria-hidden="true" />
                                  <span>
                                    追加時: ★{withSelectedEval.combinedDifficulty} · {withSelectedEval.totalDays}日 · {withSelectedEval.successRate}%
                                    {withSelectedEval.wipeoutRiskPercent > 0
                                      ? ` · 危険${withSelectedEval.wipeoutRiskPercent}%`
                                      : ''}
                                  </span>
                                </span>
                              ) : (
                                <span className="text-[#B8A792]">依頼を追加可能</span>
                              )}
                            </div>

                            <div className="flex items-center gap-2 shrink-0">
                              {party.patienceDays < party.maxPatienceDays && (
                                <button
                                  type="button"
                                  disabled={gold < SUPPORT_PATIENCE_COST}
                                  onClick={() => supportPartyPatience(party.id)}
                                  title="生活費を援助して待機可能日数を+2日回復"
                                  className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1 rounded-md border border-[#4A3B2F] bg-[#251D17] px-2.5 text-xs font-semibold text-[#E5D7C6] transition-colors hover:border-amber-500/60 hover:text-amber-200 disabled:cursor-not-allowed disabled:opacity-45 sm:h-9 sm:min-h-0 sm:flex-none sm:text-[11px] whitespace-nowrap shrink-0"
                                >
                                  <Coins size={12} aria-hidden="true" />
                                  <span>援助 +2日（{SUPPORT_PATIENCE_COST}G）</span>
                                </button>
                              )}
                              <button
                                type="button"
                                disabled={!canAddHere}
                                onClick={() => handQuestToParty(party.id)}
                                className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-md bg-amber-600 px-3 text-xs font-semibold text-white transition-colors hover:bg-amber-500 disabled:cursor-not-allowed disabled:bg-[#352A21] disabled:text-[#8E7D6A] sm:h-9 sm:min-h-0 sm:flex-none whitespace-nowrap shrink-0"
                              >
                                <span>
                                  {assignedList.length > 0
                                    ? 'この依頼を合成追加'
                                    : 'この依頼を渡す'}
                                </span>
                              </button>
                            </div>
                          </>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* 4-Choice Party Scouting Footer */}
              <div className="mt-4 border-t border-[#33271E] pt-3">
                <button
                  type="button"
                  onClick={openScoutModal}
                  className={`flex min-h-[48px] w-full items-center justify-between gap-2 rounded-lg border px-3.5 text-xs font-semibold transition-colors sm:h-11 sm:min-h-0 sm:px-4 ${
                    freeRecruitTickets > 0
                      ? 'border-emerald-600/60 bg-emerald-950/30 text-emerald-200 hover:bg-emerald-900/40'
                      : 'border-amber-700/50 bg-[#271F18] text-amber-200 hover:bg-[#32271E]'
                  }`}
                >
                  <span className="inline-flex min-w-0 items-center gap-2">
                    {freeRecruitTickets > 0 ? (
                      <Ticket size={15} className="shrink-0 text-emerald-300" aria-hidden="true" />
                    ) : (
                      <UserPlus size={15} className="shrink-0" aria-hidden="true" />
                    )}
                    <span className="truncate">
                      {parties.length < currentStage.partyCap
                        ? '新たな冒険者パーティーを呼ぶ（4択）'
                        : 'パーティー候補を見る（4択 · 在籍上限中）'}
                    </span>
                  </span>
                  <span className="font-mono-tabular whitespace-nowrap shrink-0">
                    {freeRecruitTickets > 0
                      ? `無料招待枠 ${freeRecruitTickets}回`
                      : `評判 ${reputation} 相応`}
                  </span>
                </button>
              </div>
            </section>
          </div>

          {/* QUEST HAND: Top Swipe Strip on Mobile (order-2), Bottom 8-Card Grid on Desktop (lg:order-3) */}
          <section
            aria-label="手元の依頼カード"
            className="order-2 lg:order-3 min-w-0 rounded-xl border border-[#3B2F25] bg-[#1E1712]/95 p-3 sm:p-4"
          >
            <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2 border-b border-[#33271E] pb-2 sm:mb-3">
              <div className="flex flex-wrap items-center gap-2 sm:gap-3">
                <h2 className="font-display text-sm font-bold text-[#F5EFE6] sm:text-base">
                  手元の依頼表（{deskQuests.length}/{DAILY_HAND_SIZE}枚）
                </h2>
                <span className="text-[11px] text-[#A89681] sm:hidden">
                  横にスワイプしてカード選択
                </span>
                <span className="hidden text-xs text-[#A89681] sm:inline">
                  パーティーへ渡したカードは手元から減り、「戻す」で束に戻せます
                </span>
              </div>
              <span className="hidden text-xs text-[#9C8B77] lg:inline">
                通常カードは日を終えると廃棄されます（権力者の依頼は翌朝も残留）
              </span>
            </div>

            {deskQuests.length === 0 ? (
              <div className="rounded-lg border border-dashed border-[#3B2F25] bg-[#18120E] py-6 text-center text-xs text-[#9C8B77] sm:py-8">
                手元の依頼カードはすべてパーティーへ渡されました。パーティー欄の「戻す」で手元に戻せます。
              </div>
            ) : (
            <div className="flex gap-2.5 overflow-x-auto pb-1.5 snap-x snap-mandatory desk-scroll sm:grid sm:grid-cols-4 sm:overflow-visible sm:pb-0 xl:grid-cols-8">
              {deskQuests.map((q, index) => {
                const isSelected = selectedQuest?.id === q.id;
                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => selectQuest(q.id)}
                    className={`flex min-h-[114px] w-[148px] shrink-0 snap-start flex-col justify-between rounded-lg border p-2.5 text-left transition-all duration-150 sm:min-h-[124px] sm:w-auto sm:p-3 ${
                      isSelected
                        ? q.isPersistent
                          ? 'parchment-sheet -translate-y-1 border-rose-700 shadow-lg'
                          : q.isTrouble
                            ? 'parchment-sheet -translate-y-1 border-orange-700 shadow-lg'
                            : 'parchment-sheet -translate-y-1 border-amber-400 shadow-lg'
                        : q.isPersistent
                          ? 'border-rose-700/75 bg-[#2A191A] text-[#F5EFE6] hover:-translate-y-0.5 hover:border-rose-500'
                          : q.isTrouble
                            ? 'border-orange-600/75 bg-[#291D14] text-[#F5EFE6] hover:-translate-y-0.5 hover:border-orange-400'
                            : 'border-[#3B2F25] bg-[#251D17] text-[#F5EFE6] hover:-translate-y-0.5 hover:border-amber-500/60'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-1 text-[11px]">
                        <span
                          className={`inline-flex items-center gap-1 font-mono-tabular ${
                            q.isPersistent
                              ? isSelected
                                ? 'font-bold text-rose-800'
                                : 'font-semibold text-rose-300'
                              : q.isTrouble
                                ? isSelected
                                  ? 'font-bold text-orange-800'
                                  : 'font-semibold text-orange-300'
                                : isSelected
                                  ? 'text-[#5E4D3E]'
                                  : 'text-[#A89681]'
                          }`}
                        >
                          {q.isPersistent ? (
                            <>
                              <Crown size={11} aria-hidden="true" />
                              <span>権力者</span>
                            </>
                          ) : q.isTrouble ? (
                            <>
                              <AlertTriangle size={11} aria-hidden="true" />
                              <span>厄介+{q.troubleThreatValue ?? 14}%</span>
                            </>
                          ) : (
                            `#${index + 1}`
                          )}
                        </span>
                        <div className="flex items-center gap-1">
                          {q.durationDays > 1 && (
                            <span
                              className={`font-mono-tabular font-semibold ${
                                isSelected ? 'text-sky-800' : 'text-sky-300'
                              }`}
                            >
                              {q.durationDays}日
                            </span>
                          )}
                          <ElementSymbol
                            element={q.weakness}
                            size={13}
                            showLabel={false}
                            variant={isSelected ? 'parchment' : 'dark'}
                          />
                        </div>
                      </div>

                      <div className="mt-1">
                        <DifficultyStars
                          difficulty={q.difficulty}
                          variant={isSelected ? 'parchment' : 'dark'}
                        />
                      </div>

                      <p
                        className={`mt-1.5 line-clamp-2 text-xs font-semibold leading-snug ${
                          isSelected ? 'text-[#1E1610]' : 'text-[#F5EFE6]'
                        }`}
                      >
                        {q.title}
                      </p>
                    </div>

                    <div
                      className={`mt-2 flex items-center justify-between gap-1 border-t pt-1.5 font-mono-tabular text-[11px] ${
                        isSelected
                          ? 'border-[#CBB89C] text-[#4A3828]'
                          : 'border-[#342920] text-[#BBA993]'
                      }`}
                    >
                      <span
                        className={
                          isSelected
                            ? 'font-bold text-amber-800'
                            : 'font-semibold text-amber-300'
                        }
                      >
                        +{q.rewardGold}G
                      </span>
                      <span>
                        +{q.rewardProsperity} · +{q.rewardExp}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
            )}
          </section>
        </main>
      )}

      {/* MOBILE STICKY BOTTOM DISPATCH BAR (Natural Thumb Zone, < 10% viewport height) */}
      {gameState !== 'TITLE_MENU' && (
        <div className="fixed inset-x-0 bottom-0 z-30 border-t border-[#3B2F25] bg-[#16110E]/95 px-4 pt-2.5 pb-[max(0.625rem,env(safe-area-inset-bottom))] backdrop-blur-md lg:hidden">
          <button
            type="button"
            onClick={executeDayDispatch}
            disabled={gameState !== 'PLAYING'}
            className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-amber-600 px-4 text-sm font-semibold text-white shadow-lg transition-colors hover:bg-amber-500 active:scale-[0.99] disabled:opacity-50 whitespace-nowrap"
          >
            <Stamp size={16} aria-hidden="true" />
            <span>{ctaLabel}</span>
          </button>
        </div>
      )}

      {/* EVENING ROUND SUMMARY MODAL */}
      {gameState === 'ROUND_SUMMARY' && (
        <RoundSummaryModal report={dayReport} onProceed={proceedToNextDay} />
      )}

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
        investProsperityGain={INVEST_PROSPERITY_GAIN}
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
                  1. 不可逆の「街の発展度」と上下する「ギルドの評判」
                </h3>
                <p className="mt-1 text-xs">
                  街の発展度は下がらない成長軸で、街Lvが上がるたびに「パーティー無料招待枠」が1回付与されます。一方「ギルドの評判」は任務成功で上がり、失敗・全軍未派遣・高脅威・手切れ金なしの契約解除で低下します。評判が各部隊の要求評判を下回ると確率で離脱します。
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
                  4. 手元8枚の運用と「権力者からの依頼」
                </h3>
                <p className="mt-1 text-xs">
                  パーティーへ渡したカードは手元の束から減り、「戻す」で束へ戻せます。約5%で現れる「権力者からの依頼」は翌日・失敗時も残り続け、「他の依頼を探す（25G）」でのみ回避できます。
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
              達成 · {day}日目
            </p>
            <h2
              id="victory-modal-title"
              className="mt-1 font-display text-2xl font-bold text-amber-200"
            >
              「王都級ギルド都市」へ発展しました！
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#D8CBB9]">
              小さな開拓村から始まったギルドは、あなたの的確な采配によって大陸随一の冒険者拠点へと成長しました。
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
