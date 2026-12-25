import { useCallback, useEffect, useRef, useState, type DragEvent } from 'react';
import {
  ArrowRight,
  Coins,
  Compass,
  FastForward,
  Lock,
  Shield,
  Sparkles,
  Star,
  Users,
  X,
} from 'lucide-react';
import {
  ARCHETYPE_META,
  getHealthStatusLabel,
  inferPartyArchetype,
} from '../../data/archetypeData';
import { getPartyEquipmentBonus } from '../../data/equipmentData';
import {
  getCrisisDominantName,
  getDominanceWeeklyPenalty,
} from '../../data/dominanceData';
import { getMaxLevelForParty } from '../../data/guildData';
import {
  MAX_BATTLE_ACTIONS_PER_TURN,
  MAX_NPC_THREAT_LEVEL,
  MAX_PLAYER_HAND_SIZE,
  getBattleAttributeShiftCost,
  getBattleLevelShiftCost,
  getQuestInterventions,
  hasActivePenaltyContract,
  hasAnyPartyConstraint,
  hasQuestSupport,
  isQuestAffectedByNpc,
  isQuestModifiedByNpc,
  isQuestPenaltyWaived,
} from '../../data/npcCardData';
import {
  AdventurerParty,
  ElementType,
  NpcActionCard,
  NpcActorState,
  NpcId,
  PlayerHandCard,
  Quest,
  TurnPhase,
} from '../../types/game';
import { SIEGE_WEEKLY_THREAT_BY_DIFFICULTY } from '../../data/balance';
import {
  getSiegeRemainingWeeks,
  getTownStage,
  isSiegeQuest,
} from '../../utils/gameLogic';
import { DifficultyStars, ElementSymbol, PartyEmblem } from '../AttributeIcon';
import { QuestStatusBadges } from './QuestStatusBadges';

const FIXED_ATTR_CARD_ID = '__fixed_attr_shift__';
const FIXED_LEVEL_CARD_ID = '__fixed_level_shift__';
const DIFFICULTY_OPTIONS: Array<1 | 2 | 3 | 4 | 5> = [1, 2, 3, 4, 5];

type BattleDisplayCard = PlayerHandCard & {
  fixedKind?: 'attr' | 'level';
};

const ELEMENT_ORDER: ElementType[] = [
  'fire',
  'water',
  'wind',
  'earth',
  'light',
  'dark',
];

const ELEMENT_LABEL: Record<ElementType, string> = {
  fire: '火',
  water: '水',
  wind: '風',
  earth: '地',
  light: '光',
  dark: '闇',
};

export interface BattlePlayCardPayload {
  card: PlayerHandCard;
  targetQuestId?: string;
  targetPartyId?: string;
  targetNpcId?: NpcActorState['id'];
  targetElement?: ElementType;
}

interface CardBattleScreenProps {
  day: number;
  gold: number;
  townLevel: number;
  npcs: NpcActorState[];
  dominantNpcId?: NpcId | null;
  deskQuests: Quest[];
  parties: AdventurerParty[];
  hand: PlayerHandCard[];
  turnPhase: TurnPhase;
  drawnCardNotice: {
    cardName: string | null;
    reason: 'drawn' | 'full';
    count?: number;
  } | null;
  activeRevealAction: NpcActionCard | null;
  revealProgressText?: string;
  battleLogMessage: string | null;
  remainingActions?: number;
  maxActions?: number;
  onSkipNpcTurn: () => void;
  onPlayCard: (payload: BattlePlayCardPayload) => void;
  onFixedAttributeShift: (questId: string, targetElement: ElementType) => void;
  onFixedLevelShift: (questId: string, targetDifficulty: 1 | 2 | 3 | 4 | 5) => void;
  onPassToAssign: () => void;
  openingGuideOpen?: boolean;
  onCloseOpeningGuide?: () => void;
}

function getNpcIcon(id: NpcActorState['id']) {
  if (id === 'commander') return Shield;
  if (id === 'priest') return Sparkles;
  if (id === 'explorers') return Compass;
  return Coins;
}

function getAlignmentIconTone(id: NpcActorState['id']): string {
  if (id === 'commander') return 'text-amber-300';
  if (id === 'priest') return 'text-violet-200';
  if (id === 'explorers') return 'text-emerald-300';
  return 'text-rose-300';
}

function isQuestCardType(kind: PlayerHandCard['kind']): boolean {
  return (
    kind === 'cancel_designation' ||
    kind === 'reassign_party' ||
    kind === 'purify_trouble' ||
    kind === 'shift_attribute' ||
    kind === 'swap_quest' ||
    kind === 'wildcard_resolve' ||
    kind === 'cover_inn' ||
    kind === 'debt_negotiate' ||
    kind === 'rally_morale' ||
    kind === 'cancel_penalty'
  );
}

export function CardBattleScreen({
  day,
  gold,
  townLevel,
  npcs,
  dominantNpcId = null,
  deskQuests,
  parties,
  hand,
  turnPhase,
  drawnCardNotice,
  activeRevealAction,
  revealProgressText,
  battleLogMessage,
  remainingActions = MAX_BATTLE_ACTIONS_PER_TURN,
  maxActions = MAX_BATTLE_ACTIONS_PER_TURN,
  onSkipNpcTurn,
  onPlayCard,
  onFixedAttributeShift,
  onFixedLevelShift,
  onPassToAssign,
  openingGuideOpen = false,
  onCloseOpeningGuide,
}: CardBattleScreenProps) {
  const [draggingCardId, setDraggingCardId] = useState<string | null>(null);
  const [selectedCardId, setSelectedCardId] = useState<string | null>(null);
  const [hoveredHandCardId, setHoveredHandCardId] = useState<string | null>(null);
  const [hoverQuestId, setHoverQuestId] = useState<string | null>(null);
  const [pendingPicker, setPendingPicker] = useState<{
    card: BattleDisplayCard;
    questId?: string;
  } | null>(null);
  const [isPartyListOpen, setIsPartyListOpen] = useState(false);
  const [cardHintMessage, setCardHintMessage] = useState<string | null>(null);
  const [isDesktopFan, setIsDesktopFan] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 1280 : true
  );
  const [inspectedNpcId, setInspectedNpcId] = useState<NpcActorState['id'] | null>(
    null
  );
  const [connectorLines, setConnectorLines] = useState<
    Array<{
      questId: string;
      x1: number;
      y1: number;
      x2: number;
      y2: number;
      d: string;
    }>
  >([]);

  const npcButtonRefs = useRef<Partial<Record<NpcActorState['id'], HTMLButtonElement | null>>>({});
  const questCardRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const mainBoardRef = useRef<HTMLElement | null>(null);
  const handScrollRef = useRef<HTMLDivElement | null>(null);
  const handCardRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const scrollRafRef = useRef<number | null>(null);

  const attrShiftCost = getBattleAttributeShiftCost(townLevel);
  const levelShiftCost = getBattleLevelShiftCost(townLevel);
  const maxUnlockedDiff = getTownStage(townLevel).maxQuestDifficulty;

  const fixedAttrCard: BattleDisplayCard = {
    instanceId: FIXED_ATTR_CARD_ID,
    kind: 'shift_attribute',
    name: '属性変更',
    shortEffect: '弱点属性を変更(再利用可)',
    goldCost: attrShiftCost,
    targetType: 'quest',
    roleLabel: '固定',
    fixedKind: 'attr',
  };
  const fixedLevelCard: BattleDisplayCard = {
    instanceId: FIXED_LEVEL_CARD_ID,
    kind: 'shift_attribute',
    name: 'レベル変更',
    shortEffect: '難易度☆を変更(再利用可)',
    goldCost: levelShiftCost,
    targetType: 'quest',
    roleLabel: '固定',
    fixedKind: 'level',
  };

  const fanCards: BattleDisplayCard[] = [fixedAttrCard, fixedLevelCard, ...hand];

  const isLocked = turnPhase !== 'player_turn';
  const outOfActions = remainingActions <= 0;
  const activeCardId = draggingCardId ?? selectedCardId;
  const activeCard = fanCards.find((c) => c.instanceId === activeCardId) ?? null;

  const unlockedNpcs = npcs.filter((n) => townLevel >= n.unlockTownLevel);
  const readyParties = parties.filter((p) => p.condition === 'ready');
  const constrainedParties = parties.filter(hasAnyPartyConstraint);

  const affectedQuestIdsByNpc = (npcId: NpcActorState['id']) =>
    deskQuests
      .filter((q) => isQuestAffectedByNpc(q, npcId))
      .map((q) => q.id);

  const inspectedNpc = inspectedNpcId
    ? unlockedNpcs.find((n) => n.id === inspectedNpcId) ?? null
    : null;
  const inspectedQuestIds = new Set(
    inspectedNpcId ? affectedQuestIdsByNpc(inspectedNpcId) : []
  );

  // Clear inspection when player actively picks/drags a card or enters NPC cut-in
  useEffect(() => {
    if (activeCardId || turnPhase === 'npc_turn') {
      setInspectedNpcId(null);
    }
    if (turnPhase === 'npc_turn') {
      setCardHintMessage(null);
      setIsPartyListOpen(false);
    }
  }, [activeCardId, turnPhase]);

  useEffect(() => {
    if (!isPartyListOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsPartyListOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isPartyListOpen]);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(min-width: 1280px)');
    const sync = () => setIsDesktopFan(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  const updateMobileScrollFan = useCallback(() => {
    if (isDesktopFan) return;
    const container = handScrollRef.current;
    if (!container) return;
    const viewportCenter = container.scrollLeft + container.clientWidth / 2;
    const halfSpan = Math.max(120, container.clientWidth / 2);

    const cardIds = [FIXED_ATTR_CARD_ID, FIXED_LEVEL_CARD_ID, ...hand.map((c) => c.instanceId)];
    for (const id of cardIds) {
      const el = handCardRefs.current[id];
      if (!el) continue;
      if (id === selectedCardId || id === hoveredHandCardId) {
        el.style.transform = 'translateY(-14px) rotate(0deg) scale(1.03)';
        continue;
      }
      const cardCenter = el.offsetLeft + el.offsetWidth / 2;
      const rawNorm = (cardCenter - viewportCenter) / halfSpan;
      const norm = Math.max(-1.1, Math.min(1.1, rawNorm));
      const angle = norm * 9;
      const arcY = norm * norm * 18;
      el.style.transform = `translateY(${arcY.toFixed(1)}px) rotate(${angle.toFixed(1)}deg)`;
    }
  }, [isDesktopFan, hand, selectedCardId, hoveredHandCardId]);

  useEffect(() => {
    if (isDesktopFan) return;
    const rafId = window.requestAnimationFrame(updateMobileScrollFan);
    window.addEventListener('resize', updateMobileScrollFan);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', updateMobileScrollFan);
      if (scrollRafRef.current !== null) {
        window.cancelAnimationFrame(scrollRafRef.current);
        scrollRafRef.current = null;
      }
    };
  }, [isDesktopFan, updateMobileScrollFan]);

  // Measure glowing curved SVG lines from clicked NPC button to affected quests
  useEffect(() => {
    if (
      !inspectedNpcId ||
      turnPhase === 'npc_turn' ||
      pendingPicker ||
      activeCardId
    ) {
      setConnectorLines([]);
      return;
    }

    const computeLines = () => {
      const npcEl = npcButtonRefs.current[inspectedNpcId];
      if (!npcEl) {
        setConnectorLines([]);
        return;
      }
      const npcRect = npcEl.getBoundingClientRect();
      const x1 = npcRect.left + npcRect.width / 2;
      const y1 = npcRect.bottom;

      const targetIds = deskQuests
        .filter((q) => isQuestAffectedByNpc(q, inspectedNpcId))
        .map((q) => q.id);

      const nextLines: Array<{
        questId: string;
        x1: number;
        y1: number;
        x2: number;
        y2: number;
        d: string;
      }> = [];

      for (const qId of targetIds) {
        const qEl = questCardRefs.current[qId];
        if (!qEl) continue;
        const qRect = qEl.getBoundingClientRect();
        const x2 = qRect.left + qRect.width / 2;
        const y2 = qRect.top + 4;
        const midY = y1 + (y2 - y1) * 0.48;
        const d = `M ${x1.toFixed(1)} ${y1.toFixed(1)} C ${x1.toFixed(1)} ${midY.toFixed(1)}, ${x2.toFixed(1)} ${midY.toFixed(1)}, ${x2.toFixed(1)} ${y2.toFixed(1)}`;
        nextLines.push({ questId: qId, x1, y1, x2, y2, d });
      }
      setConnectorLines(nextLines);
    };

    const rafId = window.requestAnimationFrame(computeLines);
    window.addEventListener('resize', computeLines);
    const mainEl = mainBoardRef.current;
    mainEl?.addEventListener('scroll', computeLines, { passive: true });
    let resizeObserver: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined' && mainEl) {
      resizeObserver = new ResizeObserver(computeLines);
      resizeObserver.observe(mainEl);
    }

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', computeLines);
      mainEl?.removeEventListener('scroll', computeLines);
      resizeObserver?.disconnect();
    };
  }, [inspectedNpcId, deskQuests, turnPhase, pendingPicker, activeCardId]);

  const isQuestValidForCard = (card: BattleDisplayCard, quest: Quest): boolean => {
    if (quest.isScenario || quest.isBoss) return false;
    if (card.fixedKind === 'attr' || card.fixedKind === 'level') return true;
    switch (card.kind) {
      case 'cancel_designation':
        return Boolean(quest.designatedPartyId);
      case 'reassign_party':
        return Boolean(quest.designatedPartyId) && readyParties.length >= 2;
      case 'purify_trouble':
        return Boolean(quest.isTrouble);
      case 'shift_attribute':
        return true;
      case 'swap_quest':
        return true;
      case 'wildcard_resolve':
        return isQuestModifiedByNpc(quest);
      case 'cover_inn':
      case 'debt_negotiate':
      case 'rally_morale':
        return !hasQuestSupport(quest, card.kind);
      case 'cancel_penalty':
        return hasActivePenaltyContract(quest) && !isQuestPenaltyWaived(quest);
      default:
        return false;
    }
  };

  const isCardPlayable = (card: BattleDisplayCard): boolean => {
    if (isLocked || outOfActions) return false;
    if (card.goldCost > gold) return false;
    if (card.fixedKind === 'attr' || card.fixedKind === 'level') {
      return deskQuests.some((q) => !q.isScenario && !q.isBoss);
    }
    if (isQuestCardType(card.kind)) {
      const hasQuest = deskQuests.some((q) => isQuestValidForCard(card, q));
      if (card.kind === 'wildcard_resolve') {
        return hasQuest || constrainedParties.length > 0;
      }
      return hasQuest;
    }
    switch (card.kind) {
      case 'check_npc':
        return unlockedNpcs.length > 0;
      default:
        return false;
    }
  };

  const getCardUnavailableReason = (card: BattleDisplayCard): string | null => {
    if (isLocked) return null;
    if (outOfActions) {
      return `今週の手数（${maxActions}回）を使い切りました。「業務開始」で進んでください。`;
    }
    if (card.goldCost > gold) {
      return `資金が不足しています（必要: ${card.goldCost}G）`;
    }
    if (card.fixedKind === 'attr' || card.fixedKind === 'level') {
      return deskQuests.some((q) => !q.isScenario && !q.isBoss)
        ? null
        : '変更できる通常依頼がありません';
    }
    switch (card.kind) {
      case 'cancel_designation':
        return deskQuests.some((q) => isQuestValidForCard(card, q))
          ? null
          : '「指名解除」：現在、専属・指名が付いた依頼はありません';
      case 'reassign_party':
        if (readyParties.length < 2) {
          return '「指名変更」：交代できる待機パーティーが2組以上必要です';
        }
        return deskQuests.some((q) => isQuestValidForCard(card, q))
          ? null
          : '「指名変更」：現在、専属・指名が付いた依頼はありません';
      case 'purify_trouble':
        return deskQuests.some((q) => isQuestValidForCard(card, q))
          ? null
          : '「厄介鎮静」：現在、厄介化した依頼はありません';
      case 'shift_attribute':
      case 'swap_quest':
        return deskQuests.some((q) => isQuestValidForCard(card, q))
          ? null
          : `「${card.name}」：対象となる通常依頼がありません`;
      case 'wildcard_resolve':
        return deskQuests.some((q) => isQuestValidForCard(card, q)) ||
          constrainedParties.length > 0
          ? null
          : '「万事解決」：解除対象の制約や変更された依頼がありません';
      case 'cover_inn':
      case 'debt_negotiate':
      case 'rally_morale':
        return deskQuests.some((q) => isQuestValidForCard(card, q))
          ? null
          : `「${card.name}」：付与できる通常依頼がありません（同種は重複不可）`;
      case 'cancel_penalty':
        return deskQuests.some((q) => isQuestValidForCard(card, q))
          ? null
          : '「免責契約」：現在、免責できる違約契約付きの依頼はありません';
      case 'check_npc':
        return unlockedNpcs.length > 0
          ? null
          : '「牽制・異議」：まだ介入中の人物がいません';
      default:
        return null;
    }
  };

  const clearSelection = () => {
    setDraggingCardId(null);
    setSelectedCardId(null);
    setHoverQuestId(null);
  };

  const executeCardOnQuest = (card: BattleDisplayCard, quest: Quest) => {
    if (
      isLocked ||
      outOfActions ||
      !isQuestValidForCard(card, quest) ||
      card.goldCost > gold
    ) {
      return;
    }
    setCardHintMessage(null);
    if (
      card.fixedKind === 'attr' ||
      card.fixedKind === 'level' ||
      card.kind === 'reassign_party' ||
      card.kind === 'shift_attribute'
    ) {
      setPendingPicker({ card, questId: quest.id });
      clearSelection();
      return;
    }
    onPlayCard({ card, targetQuestId: quest.id });
    clearSelection();
  };

  const handleCardTap = (card: BattleDisplayCard) => {
    if (isLocked) return;
    if (!isCardPlayable(card)) {
      const reason = getCardUnavailableReason(card);
      if (reason) {
        setCardHintMessage(reason);
      }
      clearSelection();
      return;
    }
    setCardHintMessage(null);
    if (!card.fixedKind && !isQuestCardType(card.kind)) {
      setPendingPicker({ card });
      clearSelection();
      return;
    }
    if (!card.fixedKind && card.kind === 'wildcard_resolve') {
      const hasQuest = deskQuests.some((q) => isQuestValidForCard(card, q));
      if (!hasQuest && constrainedParties.length > 0) {
        setPendingPicker({ card });
        clearSelection();
        return;
      }
    }
    setSelectedCardId((prev) =>
      prev === card.instanceId ? null : card.instanceId
    );
  };

  const handleDragStart = (e: DragEvent<HTMLDivElement>, card: BattleDisplayCard) => {
    if (!isCardPlayable(card)) {
      e.preventDefault();
      return;
    }
    e.dataTransfer.setData('text/plain', card.instanceId);
    e.dataTransfer.effectAllowed = 'move';
    setDraggingCardId(card.instanceId);
    setSelectedCardId(card.instanceId);
  };

  const handleDragEnd = () => {
    setDraggingCardId(null);
    setHoverQuestId(null);
  };

  const handleQuestDragOver = (e: DragEvent<HTMLDivElement>, quest: Quest) => {
    if (!activeCard || !isQuestValidForCard(activeCard, quest)) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (hoverQuestId !== quest.id) {
      setHoverQuestId(quest.id);
    }
  };

  const handleQuestDrop = (e: DragEvent<HTMLDivElement>, quest: Quest) => {
    e.preventDefault();
    const cardId = e.dataTransfer.getData('text/plain') || activeCardId;
    const card = fanCards.find((c) => c.instanceId === cardId);
    if (card) {
      executeCardOnQuest(card, quest);
    }
    setHoverQuestId(null);
  };

  const handleArenaDrop = (e: DragEvent<HTMLDivElement>) => {
    const cardId = e.dataTransfer.getData('text/plain') || activeCardId;
    const card = fanCards.find((c) => c.instanceId === cardId);
    if (!card || card.fixedKind || isQuestCardType(card.kind)) return;
    e.preventDefault();
    setPendingPicker({ card });
    clearSelection();
  };

  // Split quests into 2 non-horizontally-overlapping rows
  const displayQuests = deskQuests;
  const splitIndex = Math.ceil(displayQuests.length / 2);
  const topRowQuests = displayQuests.slice(0, splitIndex);
  const bottomRowQuests = displayQuests.slice(splitIndex);

  const partyElementSet = new Set(parties.map((p) => p.element));

  const renderQuestCard = (quest: Quest, rowIndex: 0 | 1) => {
    const isValidDrop = Boolean(
      activeCard && isQuestValidForCard(activeCard, quest)
    );
    const isHovered = hoverQuestId === quest.id && isValidDrop;
    const isNpcTargetNow =
      turnPhase === 'npc_turn' && activeRevealAction?.targetQuestId === quest.id;
    const isInspectedTarget = inspectedNpcId !== null && inspectedQuestIds.has(quest.id);
    const isDimmedByInspect =
      inspectedNpcId !== null && !isInspectedTarget && !activeCard;
    const modified = isQuestModifiedByNpc(quest);
    const interventions = getQuestInterventions(quest);
    const emphasizeAttr =
      isInspectedTarget &&
      (interventions.some((e) => e.kind === 'attribute_shift') ||
        quest.npcModifiedKind === 'attribute_shift' ||
        Boolean(quest.originalWeakness));
    const emphasizeDesignate =
      isInspectedTarget && Boolean(quest.designatedPartyName);
    const emphasizeTrouble = isInspectedTarget && Boolean(quest.isTrouble);
    const emphasizeDiff =
      isInspectedTarget &&
      (interventions.some((e) => e.kind === 'difficulty_up') ||
        (quest.originalDifficulty !== undefined &&
          quest.originalDifficulty !== quest.difficulty));
    const hasPenalty = hasActivePenaltyContract(quest);
    const penaltyWaived = isQuestPenaltyWaived(quest);
    const emphasizePenalty =
      isInspectedTarget && hasPenalty && !penaltyWaived;
    const siege = isSiegeQuest(quest);
    const siegeProgress = Math.max(
      0,
      Math.min(100, Math.round(quest.siegeProgress ?? 0))
    );
    const siegeRemaining = getSiegeRemainingWeeks(quest);
    const siegeWeeklyThreat =
      SIEGE_WEEKLY_THREAT_BY_DIFFICULTY[quest.difficulty >= 5 ? 5 : 4];

    return (
      <div
        key={quest.id}
        ref={(el) => {
          questCardRefs.current[quest.id] = el;
        }}
        onDragOver={(e) => handleQuestDragOver(e, quest)}
        onDragLeave={() => {
          if (hoverQuestId === quest.id) setHoverQuestId(null);
        }}
        onDrop={(e) => handleQuestDrop(e, quest)}
        onClick={() => {
          if (activeCard && isValidDrop) {
            executeCardOnQuest(activeCard, quest);
          }
        }}
        role={isValidDrop ? 'button' : undefined}
        tabIndex={isValidDrop ? 0 : undefined}
        onKeyDown={(e) => {
          if (isValidDrop && (e.key === 'Enter' || e.key === ' ')) {
            e.preventDefault();
            if (activeCard) executeCardOnQuest(activeCard, quest);
          }
        }}
        className={`parchment-sheet relative flex h-[180px] min-w-0 flex-col overflow-hidden rounded-lg border px-2 pb-1.5 pt-1.5 text-[#231b15] shadow-md transition-all duration-150 sm:h-[200px] sm:px-2.5 sm:pb-2.5 sm:pt-2 ${
          rowIndex === 1 ? 'z-20' : 'z-10'
        } ${
          isHovered
            ? '-translate-y-1 scale-[1.03] border-amber-500 ring-2 ring-amber-400'
            : isValidDrop
              ? 'cursor-pointer border-emerald-600 ring-2 ring-emerald-400/80 hover:-translate-y-0.5'
              : isNpcTargetNow
                ? 'z-30 scale-[1.03] border-rose-500 ring-2 ring-rose-400 shadow-[0_0_24px_rgba(244,63,94,0.45)]'
                : isInspectedTarget
                  ? 'z-30 -translate-y-0.5 border-rose-400 ring-2 ring-rose-400/95 shadow-[0_0_22px_rgba(251,113,133,0.42)]'
                  : modified
                    ? 'border-amber-700/75'
                    : 'border-[#b9a585]'
        } ${
          (activeCard && !isValidDrop) || isDimmedByInspect ? 'opacity-40' : ''
        }`}
      >
        {/* ALWAYS-VISIBLE TOP BAND: ☆ Stars · Attribute */}
        <div
          className={`flex items-center justify-between gap-0.5 border-b border-[#d5c3a6] pb-1 sm:gap-1 sm:pb-1.5 ${
            emphasizeDiff ? 'rounded bg-rose-600/15 px-1' : ''
          }`}
        >
          <div className="min-w-0 shrink-0">
            <span
              className="inline-flex items-center gap-0.5 font-mono-tabular text-[10px] font-bold leading-none text-amber-800 sm:hidden"
              aria-label={`難易度 ${quest.difficulty}`}
            >
              <Star size={10} className="fill-amber-700 text-amber-800" aria-hidden="true" />
              <span>{quest.difficulty}</span>
            </span>
            <span className="hidden sm:inline-flex">
              <DifficultyStars difficulty={quest.difficulty} variant="parchment" size={11} />
            </span>
          </div>
          <span
            className={`inline-flex shrink-0 items-center gap-0.5 rounded px-1 py-0.5 text-[9px] font-bold leading-none transition-colors sm:text-[10px] ${
              emphasizeAttr
                ? 'bg-rose-600 text-white ring-2 ring-rose-400/80'
                : 'bg-[#231b15]/10'
            }`}
          >
            <ElementSymbol element={quest.weakness} size={11} showLabel={false} />
            <span>{ELEMENT_LABEL[quest.weakness]}</span>
          </span>
        </div>

        <p className="mt-1.5 shrink-0 truncate text-xs font-bold leading-snug text-[#231b15] sm:line-clamp-2 sm:whitespace-normal">
          {quest.title}
        </p>

        <div className="mt-1.5 min-h-0 flex-1 overflow-hidden">
          <div className="sm:hidden">
            <QuestStatusBadges
              quest={quest}
              variant="parchment"
              compact
              includeMutations
              emphasizeAttr={emphasizeAttr}
              emphasizeDesignate={emphasizeDesignate}
              emphasizeTrouble={emphasizeTrouble}
              emphasizeDiff={emphasizeDiff}
              emphasizePenalty={emphasizePenalty}
            />
          </div>
          <div className="hidden sm:block">
            <QuestStatusBadges
              quest={quest}
              variant="parchment"
              includeMutations
              emphasizeAttr={emphasizeAttr}
              emphasizeDesignate={emphasizeDesignate}
              emphasizeTrouble={emphasizeTrouble}
              emphasizeDiff={emphasizeDiff}
              emphasizePenalty={emphasizePenalty}
            />
          </div>
          {siege && (
            <div className="mt-1 space-y-0.5">
              <div className="h-1.5 overflow-hidden rounded-full bg-[#231b15]/15">
                <div
                  className="h-full rounded-full bg-amber-700"
                  style={{ width: `${siegeProgress}%` }}
                />
              </div>
              <p className="font-mono-tabular text-[9px] font-semibold leading-none text-[#5e4a35] sm:text-[10px]">
                累計{siegeProgress}% / 100% · 残り{siegeRemaining}週 · 週脅威+{siegeWeeklyThreat}%
              </p>
            </div>
          )}
        </div>

        <div className="mt-auto flex shrink-0 items-center justify-between gap-1 pt-1.5 font-mono-tabular text-[10px] text-[#5e4a35]">
          <div className="flex min-w-0 items-center gap-1">
            <span className="whitespace-nowrap font-semibold">+{quest.rewardGold}G</span>
            {quest.npcBonusGoldPct ? (
              <span className="hidden shrink-0 font-bold text-amber-800 sm:inline">
                (+{quest.npcBonusGoldPct}%)
              </span>
            ) : null}
          </div>
          <span className="shrink-0 font-bold text-[#4a3724]">
            {siege ? `攻略 残り${siegeRemaining}週` : `${quest.durationDays}週`}
          </span>
        </div>
      </div>
    );
  };

  const renderPickerModal = () => {
    if (!pendingPicker) return null;
    const { card, questId } = pendingPicker;
    const targetQuest = questId
      ? deskQuests.find((q) => q.id === questId)
      : undefined;

    const close = () => setPendingPicker(null);

    return (
      <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/70 p-4">
        <div className="game-panel-raised w-full max-w-md space-y-3 p-4">
          <div className="flex items-center justify-between gap-2 border-b border-[#3a2d24] pb-2">
            <div>
              <h3 className="font-display text-sm font-bold text-amber-200">
                「{card.name}」の対象を選択
              </h3>
              <p className="text-[11px] text-[#c4b4a0]">{card.shortEffect}</p>
            </div>
            <button
              type="button"
              onClick={close}
              aria-label="閉じる"
              className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-line-strong text-[#d9cbb8] hover:text-ink"
            >
              <X size={16} aria-hidden="true" />
            </button>
          </div>

          {card.kind === 'reassign_party' && targetQuest && (
            <div className="space-y-1.5">
              <p className="text-xs text-[#e3d5c3]">
                「{targetQuest.title}」の新担当パーティー：
              </p>
              <div className="flex flex-col gap-1.5">
                {readyParties
                  .filter((p) => p.id !== targetQuest.designatedPartyId)
                  .map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => {
                        onPlayCard({
                          card,
                          targetQuestId: targetQuest.id,
                          targetPartyId: p.id,
                        });
                        close();
                      }}
                      className="flex min-h-[42px] items-center justify-between rounded-md border border-emerald-500/50 bg-[#17241c] px-3 text-xs font-semibold text-emerald-100 hover:bg-emerald-800/40"
                    >
                      <span>{p.name}（Lv.{p.level}）</span>
                      <span className="font-mono-tabular text-[11px]">
                        疲労 {p.fatigue ?? 0}%
                      </span>
                    </button>
                  ))}
              </div>
            </div>
          )}

          {card.fixedKind === 'level' && targetQuest && (
            <div className="space-y-2">
              <p className="text-xs text-[#e3d5c3]">
                「{targetQuest.title}」の変更後の難易度（{card.goldCost}G）：
              </p>
              <div className="grid grid-cols-5 gap-1.5">
                {DIFFICULTY_OPTIONS.map((diff) => {
                  const locked = diff > maxUnlockedDiff;
                  const same = diff === targetQuest.difficulty;
                  return (
                    <button
                      key={diff}
                      type="button"
                      disabled={locked || same || gold < card.goldCost}
                      onClick={() => {
                        onFixedLevelShift(targetQuest.id, diff);
                        close();
                      }}
                      className={`flex min-h-[48px] flex-col items-center justify-center rounded-md border text-xs font-bold transition-colors disabled:cursor-not-allowed disabled:opacity-35 ${
                        same
                          ? 'border-amber-400/80 bg-amber-600/25 text-amber-100'
                          : 'border-[#4a3b2f] bg-[#1e1813] text-[#f3e8d8] hover:border-amber-400/70 hover:bg-amber-900/35'
                      }`}
                    >
                      <span className="font-mono-tabular">☆{diff}</span>
                      {locked && (
                        <span className="text-[9px] text-[#9e8c77]">未解放</span>
                      )}
                      {same && (
                        <span className="text-[9px] text-amber-300">現在</span>
                      )}
                    </button>
                  );
                })}
              </div>
              <p className="text-[11px] text-[#b8a792]">
                ※ 報酬金・経験値・発展度・疲労も難易度に合わせて再計算されます。
              </p>
            </div>
          )}

          {card.fixedKind !== 'level' &&
            (card.fixedKind === 'attr' || card.kind === 'shift_attribute') &&
            targetQuest && (
              <div className="space-y-2">
                <p className="text-xs text-[#e3d5c3]">
                  「{targetQuest.title}」の変更後の弱点属性
                  {card.fixedKind === 'attr' ? `（${card.goldCost}G）` : ''}：
                </p>
                <div className="grid grid-cols-3 gap-2">
                  {ELEMENT_ORDER.map((el) => {
                    const hasPartyMatch = partyElementSet.has(el);
                    return (
                      <button
                        key={el}
                        type="button"
                        disabled={
                          el === targetQuest.weakness ||
                          (card.fixedKind === 'attr' && gold < card.goldCost)
                        }
                        onClick={() => {
                          if (card.fixedKind === 'attr') {
                            onFixedAttributeShift(targetQuest.id, el);
                          } else {
                            onPlayCard({
                              card,
                              targetQuestId: targetQuest.id,
                              targetElement: el,
                            });
                          }
                          close();
                        }}
                        className={`flex min-h-[44px] flex-col items-center justify-center rounded-md border text-xs font-bold transition-colors disabled:cursor-not-allowed disabled:opacity-35 ${
                          hasPartyMatch
                            ? 'border-amber-400/70 bg-amber-600/20 text-amber-100 hover:bg-amber-600/35'
                            : 'border-[#4a3b2f] bg-[#1e1813] text-[#d9cbb8] hover:border-amber-400/50'
                        }`}
                      >
                        <span className="inline-flex items-center gap-1">
                          <ElementSymbol element={el} size={13} showLabel={false} />
                          <span>{ELEMENT_LABEL[el]}</span>
                        </span>
                        {hasPartyMatch && (
                          <span className="text-[9px] font-semibold text-amber-300">
                            自軍一致
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

          {card.kind === 'check_npc' && (
            <div className="flex flex-col gap-1.5">
              {unlockedNpcs.map((n) => (
                <button
                  key={n.id}
                  type="button"
                  onClick={() => {
                    onPlayCard({ card, targetNpcId: n.id });
                    close();
                  }}
                  className="flex min-h-[42px] items-center justify-between rounded-md border border-violet-500/50 bg-[#211829] px-3 text-xs font-semibold text-violet-100 hover:bg-violet-800/40"
                >
                  <span>{n.name}</span>
                  <span className="font-mono-tabular text-[11px]">
                    {n.gaugeName} {n.gauge}%
                  </span>
                </button>
              ))}
            </div>
          )}

          {card.kind === 'wildcard_resolve' && !targetQuest && (
            <div className="flex flex-col gap-1.5">
              {constrainedParties.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => {
                    onPlayCard({ card, targetPartyId: p.id });
                    close();
                  }}
                  className="flex min-h-[42px] items-center justify-between rounded-md border border-rose-500/50 bg-[#2a1518] px-3 text-xs font-semibold text-rose-100 hover:bg-rose-800/40"
                >
                  <span>{p.name}</span>
                  <span className="font-mono-tabular text-[11px]">
                    制約全解除 ({card.goldCost}G)
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  };

  const renderOpeningGuideModal = () => {
    if (!openingGuideOpen) return null;
    return (
      <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/75 p-4">
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="battle-opening-guide-title"
          className="game-panel-raised w-full max-w-sm space-y-3 p-4"
        >
          <h3
            id="battle-opening-guide-title"
            className="font-display text-sm font-bold text-amber-200"
          >
            朝の折衝
          </h3>
          <p className="text-xs leading-relaxed text-[#e3d5c3]">
            クエストに対してレベル調整や属性変更ができます
          </p>
          <button
            type="button"
            onClick={() => onCloseOpeningGuide?.()}
            className="inline-flex min-h-[42px] w-full items-center justify-center rounded-lg bg-amber-600 px-4 text-sm font-bold text-white transition-colors hover:bg-amber-500"
          >
            OK
          </button>
        </div>
      </div>
    );
  };

  const renderPartyListModal = () => {
    if (!isPartyListOpen) return null;
    const close = () => setIsPartyListOpen(false);
    return (
      <div
        className="fixed inset-0 z-[70] flex items-center justify-center bg-black/75 p-4"
        onClick={(e) => {
          if (e.target === e.currentTarget) close();
        }}
      >
        <div
          role="dialog"
          aria-modal="true"
          aria-label="所属パーティー一覧"
          className="game-panel-raised flex max-h-[84vh] w-full max-w-2xl flex-col overflow-hidden"
        >
          <div className="flex shrink-0 items-center justify-between gap-2 border-b border-[#3a2d24] px-4 py-3">
            <div className="flex items-center gap-2">
              <Users size={16} className="text-amber-300" aria-hidden="true" />
              <h3 className="font-display text-sm font-bold text-amber-200 sm:text-base">
                所属パーティー一覧
              </h3>
              <span className="font-mono-tabular text-xs text-[#c4b4a0]">
                ({parties.length}組)
              </span>
            </div>
            <button
              type="button"
              onClick={close}
              aria-label="閉じる"
              className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-line-strong text-[#d9cbb8] hover:text-ink"
            >
              <X size={16} aria-hidden="true" />
            </button>
          </div>

          <div className="desk-scroll flex-1 space-y-2.5 overflow-y-auto p-4">
            {parties.length === 0 ? (
              <p className="py-6 text-center text-xs text-[#c4b4a0]">
                所属しているパーティーはありません。
              </p>
            ) : (
              parties.map((party) => {
                const archetype = inferPartyArchetype(party);
                const archMeta = ARCHETYPE_META[archetype];
                const gear = getPartyEquipmentBonus(party);
                const maxLv = getMaxLevelForParty(Boolean(party.isHeroParty));
                const fatigue = Math.round(party.fatigue ?? 0);
                const satisfaction = Math.round(party.satisfaction ?? 70);
                const morale = Math.round(party.morale ?? 65);
                const health = getHealthStatusLabel(
                  party.condition,
                  fatigue,
                  party.recoveryDays ?? 0
                );
                const healthBadgeClass =
                  health.tone === 'danger'
                    ? 'border-rose-500/50 bg-rose-950/60 text-rose-200'
                    : health.tone === 'warn'
                      ? 'border-amber-500/50 bg-amber-950/60 text-amber-200'
                      : health.tone === 'info'
                        ? 'border-sky-500/50 bg-sky-950/60 text-sky-200'
                        : 'border-emerald-500/50 bg-emerald-950/60 text-emerald-200';
                const debt = Math.round(party.debt ?? 0);
                const purse = Math.round(party.purseGold ?? 0);

                return (
                  <div
                    key={party.id}
                    className="rounded-lg border border-[#4a3b2f] bg-[#1e1712] p-3"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="flex min-w-0 items-center gap-2.5">
                        <PartyEmblem element={party.element} size={36} />
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="font-display text-sm font-bold text-[#f5efe6]">
                              {party.name}
                            </span>
                            <span className="font-mono-tabular text-xs font-bold text-amber-300">
                              Lv.{party.level}/{maxLv}
                            </span>
                            {party.isHeroParty && (
                              <span className="rounded border border-amber-400/50 bg-amber-500/15 px-1.5 py-0.5 text-[10px] font-bold text-amber-200">
                                勇者
                              </span>
                            )}
                          </div>
                          <div className="mt-0.5 flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-[11px] text-[#cbb89e]">
                            <ElementSymbol element={party.element} size={12} />
                            <span>{archMeta.label}</span>
                            <span>{party.memberCount}名</span>
                          </div>
                        </div>
                      </div>

                      <span
                        className={`shrink-0 rounded border px-2 py-0.5 text-[10px] font-bold ${healthBadgeClass}`}
                      >
                        {health.label}
                      </span>
                    </div>

                    <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-[#34281f] pt-2 font-mono-tabular text-[11px] text-[#d9cbb8]">
                      <span>
                        疲労 <strong className={fatigue >= 60 ? 'text-rose-300' : 'text-ink'}>{fatigue}%</strong>
                      </span>
                      <span>
                        満足 <strong className="text-ink">{satisfaction}</strong>
                      </span>
                      <span>
                        機嫌 <strong className="text-ink">{morale}</strong>
                      </span>
                      <span>
                        装備 <strong className="text-emerald-300">+{gear.successBonusPct}%</strong>
                      </span>
                      <span>
                        所持金 <strong className="text-amber-300">{purse}G</strong>
                      </span>
                      {debt > 0 && (
                        <span className="font-bold text-rose-300">
                          借金 {debt}G
                        </span>
                      )}
                    </div>

                    {party.membersNote && (
                      <p className="mt-1.5 text-[11px] text-[#a99781]">
                        編成：{party.membersNote}
                      </p>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div
      className="fixed inset-0 z-40 flex flex-col overflow-hidden bg-[#140f0c] text-[#f5efe6]"
      style={{
        backgroundImage:
          'radial-gradient(ellipse at 50% 42%, rgba(92, 62, 34, 0.28) 0%, rgba(20, 15, 12, 0.98) 72%)',
      }}
    >
      {/* Top: Opponent NPC Zone */}
      <header className="relative z-40 shrink-0 border-b border-[#3a2d24] bg-[#1a130e]/95 px-3 py-2.5 sm:px-5">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-display text-sm font-bold text-amber-200 sm:text-base">
              第{day}週 · 朝の折衝
            </span>
            <span className="font-mono-tabular text-xs text-[#cbb89e]">
              資金 <strong className="text-amber-300">{gold}G</strong>
            </span>
            <span className="font-mono-tabular text-xs text-[#cbb89e]">
              手札 <strong className="text-ink">{fanCards.length}/{MAX_PLAYER_HAND_SIZE}</strong>
            </span>
            <button
              type="button"
              onClick={() => setIsPartyListOpen(true)}
              className="inline-flex min-h-[30px] items-center gap-1 rounded-md border border-[#4a3b2f] bg-[#241b14] px-2 py-1 text-[11px] font-bold text-amber-200 transition-colors hover:border-amber-400/70 hover:bg-[#31241a]"
            >
              <Users size={12} aria-hidden="true" />
              <span>パーティー</span>
              <span className="font-mono-tabular text-[#cbb89e]">{parties.length}</span>
            </button>
          </div>

          <div className="flex max-w-full flex-wrap items-center gap-1.5 sm:gap-2">
            {townLevel >= 2 &&
              npcs.map((npc) => {
                const unlocked = townLevel >= npc.unlockTownLevel;
                const Icon = getNpcIcon(npc.id);
                if (!unlocked) {
                  return (
                    <span
                      key={npc.id}
                      className="hidden items-center gap-1 rounded border border-[#2f251d] bg-[#15100c] px-2 py-1 font-mono-tabular text-[10px] text-[#7f6e5d] sm:inline-flex"
                    >
                      <Lock size={10} aria-hidden="true" />
                      Lv.{npc.unlockTownLevel}
                    </span>
                  );
                }
                const impactCount = affectedQuestIdsByNpc(npc.id).length;
                const isInspecting = inspectedNpcId === npc.id;
                const isDominant = dominantNpcId === npc.id;
                const dominancePenalty = isDominant
                  ? getDominanceWeeklyPenalty(npc.id, townLevel)
                  : null;
                return (
                  <button
                    key={npc.id}
                    type="button"
                    title={
                      dominancePenalty
                        ? `${getCrisisDominantName(npc.id)}が専横中：毎週 ${dominancePenalty.specificSummary}／${dominancePenalty.commonSummary}。専横中は介入を休止。`
                        : undefined
                    }
                    ref={(el) => {
                      npcButtonRefs.current[npc.id] = el;
                    }}
                    aria-pressed={isInspecting}
                    onClick={() => {
                      if (turnPhase === 'npc_turn') return;
                      clearSelection();
                      setInspectedNpcId((prev) => (prev === npc.id ? null : npc.id));
                    }}
                    className={`inline-flex min-h-[34px] items-center gap-1 rounded-md border px-2 py-1 text-[10px] transition-all sm:min-h-[36px] sm:gap-1.5 sm:px-2.5 sm:text-[11px] ${
                      isDominant
                        ? 'border-rose-400/80 bg-rose-950/55 ring-1 ring-rose-400/50'
                        : isInspecting
                        ? 'border-rose-400 bg-[#331a18] text-rose-50 ring-2 ring-rose-400/75 shadow-[0_0_16px_rgba(244,63,94,0.4)]'
                        : impactCount > 0
                          ? 'border-amber-500/60 bg-[#2a1f16] hover:border-amber-400 hover:bg-[#35261a]'
                          : 'border-[#4a3b2f] bg-[#241b14] hover:border-amber-400/70 hover:bg-[#2d2118]'
                    }`}
                  >
                    <Icon
                      size={12}
                      className={
                        isInspecting ? 'text-rose-300' : getAlignmentIconTone(npc.id)
                      }
                      aria-hidden="true"
                    />
                    <span className="font-bold text-ink">
                      {npc.name}
                    </span>
                    <span className="hidden font-mono-tabular text-[#c4b4a0] md:inline">
                      {npc.gauge}%
                    </span>
                    {impactCount > 0 && (
                      <span
                        className={`rounded px-1 py-0.5 font-mono-tabular text-[10px] font-bold ${
                          isInspecting
                            ? 'bg-rose-500 text-white'
                            : 'bg-rose-900/60 text-rose-200'
                        }`}
                      >
                        影響{impactCount}
                      </span>
                    )}
                    {isDominant && (
                      <span className="rounded bg-rose-500 px-1 py-0.5 font-mono-tabular text-[9px] font-bold text-white">
                        専横
                      </span>
                    )}
                    {npc.threatLevel > 0 && (
                      <span className="font-mono-tabular font-bold text-rose-300">
                        脅{npc.threatLevel}/{MAX_NPC_THREAT_LEVEL}
                      </span>
                    )}
                  </button>
                );
              })}

            {turnPhase === 'npc_turn' && (
              <button
                type="button"
                onClick={onSkipNpcTurn}
                className="inline-flex min-h-[36px] items-center gap-1 rounded-md border border-amber-400/60 bg-amber-600/25 px-3 text-xs font-bold text-amber-100 hover:bg-amber-600/40"
              >
                <FastForward size={13} aria-hidden="true" />
                <span>スキップ{revealProgressText ? ` ${revealProgressText}` : ''}</span>
              </button>
            )}
          </div>
        </div>

        {/* Status / Inspect Hint Strip (hidden when idle on Lv.1) */}
        {(inspectedNpc ||
          turnPhase === 'npc_turn' ||
          cardHintMessage ||
          battleLogMessage ||
          drawnCardNotice) && (
          <div className="mx-auto mt-2 flex max-w-6xl flex-wrap items-center justify-between gap-2 text-xs">
            {inspectedNpc ? (
              <div className="flex w-full flex-wrap items-center justify-between gap-2 rounded-md border border-rose-400/60 bg-[#2b1715] px-3 py-1.5">
                <span className="text-rose-100">
                  {inspectedQuestIds.size > 0
                    ? `${inspectedNpc.name}の影響を受けている依頼 ${inspectedQuestIds.size}件をハイライト中（再クリックで解除）`
                    : `現在、${inspectedNpc.name}が影響を及ぼしている依頼はありません（対策済みまたは別効果）。`}
                </span>
                <button
                  type="button"
                  onClick={() => setInspectedNpcId(null)}
                  className="shrink-0 font-bold text-amber-300 underline underline-offset-2 hover:text-amber-200"
                >
                  解除
                </button>
              </div>
            ) : (
              <div className="flex w-full flex-wrap items-center justify-between gap-2 rounded-md border border-[#3a2d24] bg-[#1e1712] px-3 py-1.5">
                <span
                  className={
                    cardHintMessage ? 'text-amber-200' : 'text-[#e3d5c3]'
                  }
                >
                  {turnPhase === 'npc_turn'
                    ? '影響が各依頼へ及んでいます…'
                    : cardHintMessage ?? battleLogMessage ?? ''}
                </span>
                {drawnCardNotice && turnPhase !== 'npc_turn' && (
                  <span className="shrink-0 font-mono-tabular text-[11px] font-semibold text-amber-300">
                    {drawnCardNotice.reason === 'drawn' && drawnCardNotice.cardName
                      ? `+${drawnCardNotice.count ?? 1}枚ドロー：${drawnCardNotice.cardName}`
                      : `手札上限(${MAX_PLAYER_HAND_SIZE}枚)のためドローなし`}
                  </span>
                )}
              </div>
            )}
          </div>
        )}
      </header>

      {/* Center: 2-Row Shared Quest Board (NO horizontal overlap) */}
      <main
        ref={mainBoardRef}
        onDragOver={(e) => {
          if (activeCard && !isQuestCardType(activeCard.kind)) {
            e.preventDefault();
          }
        }}
        onDrop={handleArenaDrop}
        onClick={(e) => {
          if (e.target === e.currentTarget && inspectedNpcId) {
            setInspectedNpcId(null);
          }
        }}
        className="desk-scroll relative flex min-h-0 flex-1 flex-col items-center overflow-y-auto px-3 py-3 sm:px-6"
      >
        <div className="my-auto w-full max-w-6xl">
          {/* Row 1 */}
          <div
            className="grid gap-2 sm:gap-3"
            style={{
              gridTemplateColumns: `repeat(${Math.max(1, topRowQuests.length)}, minmax(0, 1fr))`,
            }}
          >
            {topRowQuests.map((q) => renderQuestCard(q, 0))}
          </div>

          {/* Row 2 (gentle vertical overlap allowed; top band of row 1 always fully clear!) */}
          {bottomRowQuests.length > 0 && (
            <div
              className="mt-2 grid gap-2 sm:mt-2.5 sm:gap-3"
              style={{
                gridTemplateColumns: `repeat(${Math.max(1, bottomRowQuests.length)}, minmax(0, 1fr))`,
              }}
            >
              {bottomRowQuests.map((q) => renderQuestCard(q, 1))}
            </div>
          )}

          {activeCard && isQuestCardType(activeCard.kind) && (
            <p className="mt-3 text-center text-xs font-semibold text-emerald-300">
              「{activeCard.name}」を選択中 — 緑枠の依頼カードへドロップまたはタップして使用
              <button
                type="button"
                onClick={clearSelection}
                className="ml-2 underline underline-offset-2 text-[#cbb89e] hover:text-ink"
              >
                キャンセル
              </button>
            </p>
          )}
        </div>
      </main>

      {/* Bottom: Player Hand (non-overlapping scroll-linked fan arc on mobile/narrow, static fan on wide desktop) + Pass Button */}
      <footer className="relative z-30 shrink-0 border-t border-[#3a2d24] bg-[#1a130e]/95 px-2.5 pb-3 pt-2 sm:px-5 sm:pb-3.5 sm:pt-3 xl:pt-4">
        <div className="mx-auto flex max-w-6xl flex-col items-center gap-2 lg:flex-row lg:items-end lg:justify-between lg:gap-4">
          <div
            ref={handScrollRef}
            onScroll={
              isDesktopFan
                ? undefined
                : () => {
                    if (scrollRafRef.current !== null) return;
                    scrollRafRef.current = window.requestAnimationFrame(() => {
                      scrollRafRef.current = null;
                      updateMobileScrollFan();
                    });
                  }
            }
            className={`relative w-full min-w-0 flex-1 ${
              isDesktopFan
                ? 'flex items-end justify-center overflow-x-visible px-2 pb-1 pt-5'
                : 'desk-scroll touch-pan-x overflow-x-auto overscroll-x-contain px-3 pb-10 pt-6'
            }`}
          >
            <div
              className={`flex items-end ${
                isDesktopFan ? 'justify-center gap-1.5' : 'mx-auto w-max gap-2.5'
              }`}
            >
              {fanCards.map((card, idx) => {
                const total = fanCards.length;
                const center = (total - 1) / 2;
                const offset = idx - center;
                const maxAngle = total <= 3 ? 5 : total <= 5 ? 7 : 8;
                const angle =
                  total <= 1 ? 0 : (offset / Math.max(1, center)) * maxAngle;
                const arcY =
                  Math.abs(offset) * Math.abs(offset) * (total >= 6 ? 1.4 : 2.0);
                const playable = isCardPlayable(card);
                const isSelected = selectedCardId === card.instanceId;
                const isHovered = hoveredHandCardId === card.instanceId;
                const isFixed = Boolean(card.fixedKind);

                // Initial fallback fan before first rAF measurement on mobile
                const mobileInitNorm = Math.max(-1.1, Math.min(1.1, (idx - 1) * 0.62));
                const transformValue = isDesktopFan
                  ? isHovered || isSelected
                    ? 'translateY(-18px) rotate(0deg) scale(1.06)'
                    : `translateY(${arcY.toFixed(1)}px) rotate(${angle.toFixed(1)}deg)`
                  : isSelected || isHovered
                    ? 'translateY(-14px) rotate(0deg) scale(1.03)'
                    : `translateY(${(mobileInitNorm * mobileInitNorm * 18).toFixed(1)}px) rotate(${(mobileInitNorm * 9).toFixed(1)}deg)`;

                return (
                  <div
                    key={card.instanceId}
                    ref={(el) => {
                      handCardRefs.current[card.instanceId] = el;
                    }}
                    draggable={playable}
                    onDragStart={(e) => handleDragStart(e, card)}
                    onDragEnd={handleDragEnd}
                    onMouseEnter={() => setHoveredHandCardId(card.instanceId)}
                    onMouseLeave={() =>
                      setHoveredHandCardId((prev) =>
                        prev === card.instanceId ? null : prev
                      )
                    }
                    onClick={() => handleCardTap(card)}
                    role="button"
                    aria-disabled={!playable}
                    tabIndex={isLocked ? -1 : 0}
                    onKeyDown={(e) => {
                      if (!isLocked && (e.key === 'Enter' || e.key === ' ')) {
                        e.preventDefault();
                        handleCardTap(card);
                      }
                    }}
                    style={{
                      transformOrigin: 'bottom center',
                      transform: transformValue,
                      zIndex: isHovered ? 50 : isSelected ? 40 : 10 + idx,
                    }}
                    className={`relative flex min-h-[112px] w-[112px] shrink-0 cursor-pointer select-none flex-col justify-between rounded-lg border p-2.5 shadow-lg ${
                      isDesktopFan
                        ? 'transition-transform duration-150 sm:min-h-[104px] xl:w-[106px] xl:p-2'
                        : 'will-change-transform transition-colors duration-150'
                    } ${
                      isSelected
                        ? 'border-amber-300 bg-[#3a2817] ring-2 ring-amber-400/85'
                        : playable
                          ? 'cursor-grab border-[#5e4a38] bg-gradient-to-b from-[#291f17] to-[#1d1510] hover:border-amber-400/85 active:cursor-grabbing'
                          : 'border-[#3a2e25] bg-[#1a1410] opacity-55 hover:border-[#6e5a49] hover:opacity-80'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1 text-[10px]">
                      <span className="text-[#c4b4a0]">
                        {isFixed ? '固定' : card.roleLabel}
                      </span>
                      <span
                        className={`font-mono-tabular font-bold ${
                          card.goldCost > 0
                            ? card.goldCost <= gold
                              ? 'text-amber-300'
                              : 'text-rose-400'
                            : 'text-emerald-300'
                        }`}
                      >
                        {card.goldCost > 0 ? `${card.goldCost}G` : '無料'}
                      </span>
                    </div>
                    <p className="mt-1 text-xs font-bold leading-tight text-ink">
                      {card.name}
                    </p>
                    <p className="mt-1 line-clamp-3 text-[10px] leading-snug text-[#cbb89e] xl:line-clamp-2">
                      {card.shortEffect}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          <button
            type="button"
            disabled={isLocked}
            onClick={onPassToAssign}
            className={`inline-flex min-h-[46px] w-full shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-lg px-5 text-sm font-bold text-white shadow-md transition-colors disabled:cursor-not-allowed disabled:opacity-45 lg:min-h-[52px] lg:w-auto ${
              outOfActions
                ? 'bg-amber-500 ring-2 ring-amber-200/80 hover:bg-amber-400'
                : 'bg-amber-600 hover:bg-amber-500'
            }`}
          >
            <span>{outOfActions ? '手数完了 · 業務開始' : '業務開始'}</span>
            <ArrowRight size={16} aria-hidden="true" />
          </button>
        </div>
      </footer>

      {/* SVG Connector Lines when inspecting a top-right NPC */}
      {connectorLines.length > 0 && (
        <svg
          className="pointer-events-none fixed inset-0 z-30 h-full w-full"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="npcImpactGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#fbbf24" stopOpacity="0.95" />
              <stop offset="100%" stopColor="#fb7185" stopOpacity="0.95" />
            </linearGradient>
          </defs>
          {connectorLines.map((line) => (
            <g key={line.questId}>
              <path
                d={line.d}
                fill="none"
                stroke="#f43f5e"
                strokeWidth="7"
                strokeLinecap="round"
                opacity="0.22"
              />
              <path
                d={line.d}
                fill="none"
                stroke="url(#npcImpactGrad)"
                strokeWidth="2.5"
                strokeLinecap="round"
                className="npc-connector-flow"
              />
              <circle cx={line.x1} cy={line.y1} r="4.5" fill="#fbbf24" />
              <circle
                cx={line.x2}
                cy={line.y2}
                r="5"
                fill="#fb7185"
                stroke="#fff1f2"
                strokeWidth="1.5"
              />
            </g>
          ))}
        </svg>
      )}

      {/* Dramatic Cut-In Overlay: 「ガルドの影響」 */}
      {turnPhase === 'npc_turn' && activeRevealAction && (
        <div
          key={activeRevealAction.id}
          onClick={onSkipNpcTurn}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ' || e.key === 'Escape') {
              e.preventDefault();
              onSkipNpcTurn();
            }
          }}
          aria-label={`${activeRevealAction.npcName}の影響（クリックでスキップ）`}
          className="fixed inset-0 z-50 flex cursor-pointer items-center justify-center bg-black/45 px-4"
        >
          <div className="npc-cutin-band relative w-full max-w-5xl overflow-hidden border-y-2 border-amber-400/90 bg-gradient-to-r from-[#1a0d0b]/95 via-[#431814]/95 to-[#1a0d0b]/95 px-6 py-5 text-center shadow-[0_0_60px_rgba(0,0,0,0.75)] sm:px-10 sm:py-7">
            <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-amber-200/80 to-transparent" />
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-rose-300/80 to-transparent" />

            <div className="npc-cutin-text flex flex-col items-center gap-2">
              <p className="font-mono-tabular text-[11px] font-bold tracking-[0.28em] text-amber-300/90 sm:text-xs">
                {activeRevealAction.title}
                {revealProgressText ? ` · ${revealProgressText}` : ''}
              </p>
              <h2 className="font-display text-3xl font-bold tracking-[0.12em] text-[#fff6e8] drop-shadow-[0_4px_18px_rgba(244,63,94,0.65)] sm:text-5xl">
                {activeRevealAction.npcName}の影響
              </h2>
              <p className="mt-1 max-w-2xl text-sm font-semibold text-[#f3dfd6] sm:text-base">
                {activeRevealAction.summary}
              </p>
              <div className="mt-1 flex flex-wrap items-center justify-center gap-3 font-mono-tabular text-xs font-bold">
                <span className="text-emerald-300">
                  {activeRevealAction.upsideText}
                </span>
                <span className="text-[#9e8c77]">/</span>
                <span className="text-rose-300">
                  {activeRevealAction.downsideText}
                </span>
              </div>
              <p className="mt-1 text-[10px] tracking-wider text-[#cbb89e]/75">
                画面クリックでスキップ
              </p>
            </div>
          </div>
        </div>
      )}

      {renderPickerModal()}
      {renderPartyListModal()}
      {renderOpeningGuideModal()}
    </div>
  );
}
