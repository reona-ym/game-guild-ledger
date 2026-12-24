import {
  AdventurerParty,
  ElementType,
  FactionAlignment,
  FactionId,
  GuildFacilities,
  NpcActionCard,
  NpcActorState,
  NpcId,
  NpcThreatEvent,
  PlayerCardKind,
  PlayerHandCard,
  Quest,
  QuestInterventionEntry,
  QuestInterventionKind,
  QuestSupportKind,
} from '../types/game';
import { ALIGNMENT_LABEL, FACTION_META } from './sevenAxesData';

export const MAX_PLAYER_HAND_SIZE = 8;
export const FIXED_TOOL_CARDS_COUNT = 2;
export const MAX_DRAWN_HAND_SIZE = MAX_PLAYER_HAND_SIZE - FIXED_TOOL_CARDS_COUNT;
export const MAX_NPC_THREAT_LEVEL = 3;
export const WILDCARD_GOLD_COST = 90;

export const MAX_BATTLE_ACTIONS_PER_TURN = 2;
export const CONFLICT_BONUS_GOLD_PCT = 25;
export const CONFLICT_BONUS_EXP_PCT = 15;

export const PENALTY_BONUS_GOLD_PCT = 30;
export const PENALTY_FEE_RATE_PCT = 35;
export const MIN_PENALTY_FEE_GOLD = 25;

export const RALLY_BONUS_GOLD_PCT = 20;
export const COVER_INN_FATIGUE_REDUCE_PCT = 20;
export const DEBT_NEGOTIATE_FALLBACK_GOLD = 30;

export const QUEST_SUPPORT_META: Record<
  QuestSupportKind,
  { label: string; shortBadge: string; desc: string }
> = {
  rally_morale: {
    label: '鼓舞・労い',
    shortBadge: `鼓舞+${RALLY_BONUS_GOLD_PCT}%`,
    desc: `クリア時：報酬+${RALLY_BONUS_GOLD_PCT}%・機嫌+15・満足+10・格下不満緩和`,
  },
  cover_inn: {
    label: '宿代立替',
    shortBadge: '宿免除',
    desc: `クリア時：次回宿代免除・疲労-${COVER_INN_FATIGUE_REDUCE_PCT}%`,
  },
  debt_negotiate: {
    label: '負債交渉',
    shortBadge: '負債減',
    desc: `クリア時：負債50%減(最低25G) / 無借金+${DEBT_NEGOTIATE_FALLBACK_GOLD}G`,
  },
};

/** 固定カード「属性変更」の資金コスト（街Lvが上がるほど高額） */
export function getBattleAttributeShiftCost(townLevel: number): number {
  const lv = Math.max(1, Math.floor(townLevel));
  return 20 + (lv - 1) * 15;
}

/** 固定カード「レベル変更」の資金コスト（街Lvが上がるほど高額） */
export function getBattleLevelShiftCost(townLevel: number): number {
  const lv = Math.max(1, Math.floor(townLevel));
  return 30 + (lv - 1) * 20;
}

/** 町レベル別の週間最大介入勢力数（Lv1:0 / Lv2:1 / Lv3:2 / Lv4:3 / Lv5:4） */
export function getMaxInterveningFactions(townLevel: number): number {
  const lv = Math.floor(townLevel);
  if (lv <= 1) return 0;
  if (lv === 2) return 1;
  if (lv === 3) return 2;
  if (lv === 4) return 3;
  return 4;
}

/** 町レベル別の週間最大介入対象依頼数（6枚盤面・3組派遣に対し最大3枚に集中） */
export function getMaxIntervenedQuests(townLevel: number): number {
  const lv = Math.floor(townLevel);
  if (lv <= 1) return 0;
  if (lv === 2) return 1;
  if (lv === 3) return 2;
  return 3;
}

function getMaxUnlockedDifficultyByTownLevel(townLevel: number): 1 | 2 | 3 | 4 | 5 {
  const lv = Math.floor(townLevel);
  if (lv <= 2) return 2;
  if (lv === 3) return 3;
  if (lv === 4) return 4;
  return 5;
}

const DIFFICULTY_REWARD_MULT_LOCAL: Record<number, number> = {
  1: 1.0,
  2: 1.45,
  3: 2.05,
  4: 2.75,
  5: 3.6,
};

/** 四大勢力の表示順（正義・善・混沌・悪） */
export const NPC_ORDER: NpcId[] = ['commander', 'priest', 'explorers', 'merchant'];

const ALL_ELEMENTS: ElementType[] = [
  'fire',
  'water',
  'wind',
  'earth',
  'light',
  'dark',
];

const ELEMENT_JP: Record<ElementType, string> = {
  fire: '火',
  water: '水',
  wind: '風',
  earth: '地',
  light: '光',
  dark: '闇',
};

export interface NpcMeta {
  id: NpcId;
  name: string;
  title: string;
  factionId: FactionId;
  alignment: FactionAlignment;
  alignmentLabel: string;
  rivalNpcId: NpcId;
  unlockTownLevel: number;
  gaugeName: string;
  threatTitle: string;
  threatEffect: string;
  elements: ElementType[];
}

export const NPC_META: Record<NpcId, NpcMeta> = {
  commander: {
    id: 'commander',
    name: '領主衛兵隊',
    title: '正義',
    factionId: 'lords',
    alignment: 'justice',
    alignmentLabel: ALIGNMENT_LABEL.justice,
    rivalNpcId: 'explorers',
    unlockTownLevel: 2,
    gaugeName: '秩序圧力',
    threatTitle: '治安統制の強化',
    threatEffect: '脅威度+8% / 最終ボス難度上昇',
    elements: ['earth', 'fire'],
  },
  priest: {
    id: 'priest',
    name: '聖堂魔術院',
    title: '善',
    factionId: 'sanctuary',
    alignment: 'good',
    alignmentLabel: ALIGNMENT_LABEL.good,
    rivalNpcId: 'merchant',
    unlockTownLevel: 2,
    gaugeName: '聖堂権威',
    threatTitle: '寄進義務の強化',
    threatEffect: 'PT取り分-5% / 最終ボス難度上昇',
    elements: ['fire', 'wind', 'light'],
  },
  explorers: {
    id: 'explorers',
    name: '冒険者連盟',
    title: '混沌',
    factionId: 'explorers',
    alignment: 'chaos',
    alignmentLabel: ALIGNMENT_LABEL.chaos,
    rivalNpcId: 'commander',
    unlockTownLevel: 2,
    gaugeName: '自由旋風',
    threatTitle: '無秩序な依頼競争',
    threatEffect: '脅威度+4% / 最終ボス難度上昇',
    elements: ['wind', 'water'],
  },
  merchant: {
    id: 'merchant',
    name: '商業組合',
    title: '悪',
    factionId: 'merchants',
    alignment: 'evil',
    alignmentLabel: ALIGNMENT_LABEL.evil,
    rivalNpcId: 'priest',
    unlockTownLevel: 2,
    gaugeName: '市場独占',
    threatTitle: '宿代と取引相場の高騰',
    threatEffect: '全PTの宿代+20% / 最終ボス難度上昇',
    elements: ['water', 'earth', 'dark'],
  },
};

export interface PlayerCardMeta {
  kind: PlayerCardKind;
  name: string;
  shortEffect: string;
  goldCost: number;
  targetType: PlayerHandCard['targetType'];
  roleLabel: string;
  weight: number;
}

export const PLAYER_CARD_META: Record<PlayerCardKind, PlayerCardMeta> = {
  cancel_designation: {
    kind: 'cancel_designation',
    name: '指名解除',
    shortEffect: '依頼の専属・指名を解除',
    goldCost: 0,
    targetType: 'quest',
    roleLabel: '対抗',
    weight: 22,
  },
  reassign_party: {
    kind: 'reassign_party',
    name: '指名変更',
    shortEffect: '専属先を別PTへ変更(恩恵維持)',
    goldCost: 0,
    targetType: 'quest_party',
    roleLabel: '再配置',
    weight: 16,
  },
  purify_trouble: {
    kind: 'purify_trouble',
    name: '厄介鎮静',
    shortEffect: '厄介化した依頼を通常依頼へ戻す',
    goldCost: 0,
    targetType: 'quest',
    roleLabel: '鎮静',
    weight: 18,
  },
  shift_attribute: {
    kind: 'shift_attribute',
    name: '属性補正',
    shortEffect: '依頼の弱点属性を好みの属性へ変更',
    goldCost: 0,
    targetType: 'quest',
    roleLabel: '属性',
    weight: 18,
  },
  swap_quest: {
    kind: 'swap_quest',
    name: '依頼差替',
    shortEffect: '通常依頼1枚を別カードに引直す',
    goldCost: 0,
    targetType: 'quest',
    roleLabel: '盤面',
    weight: 10,
  },
  wildcard_resolve: {
    kind: 'wildcard_resolve',
    name: '万事解決',
    shortEffect: '90Gで依頼の介入・競合・制約を全解除',
    goldCost: WILDCARD_GOLD_COST,
    targetType: 'constraint',
    roleLabel: '万能',
    weight: 7,
  },
  cover_inn: {
    kind: 'cover_inn',
    name: '宿代立替',
    shortEffect: `クリア時：次回宿代免除・疲労-${COVER_INN_FATIGUE_REDUCE_PCT}%`,
    goldCost: 0,
    targetType: 'quest',
    roleLabel: '付与',
    weight: 12,
  },
  debt_negotiate: {
    kind: 'debt_negotiate',
    name: '負債交渉',
    shortEffect: `クリア時：負債50%減(無借金+${DEBT_NEGOTIATE_FALLBACK_GOLD}G)`,
    goldCost: 0,
    targetType: 'quest',
    roleLabel: '付与',
    weight: 10,
  },
  rally_morale: {
    kind: 'rally_morale',
    name: '鼓舞・労い',
    shortEffect: `クリア時：報酬+${RALLY_BONUS_GOLD_PCT}%・機嫌+15・満足+10`,
    goldCost: 0,
    targetType: 'quest',
    roleLabel: '付与',
    weight: 14,
  },
  cancel_penalty: {
    kind: 'cancel_penalty',
    name: '免責契約',
    shortEffect: `報酬+${PENALTY_BONUS_GOLD_PCT}%を維持し違約金のみ無効化`,
    goldCost: 0,
    targetType: 'quest',
    roleLabel: '免責',
    weight: 16,
  },
  check_npc: {
    kind: 'check_npc',
    name: '牽制・異議',
    shortEffect: '勢力ゲージ-18 ＆ 次週の圧力半減',
    goldCost: 0,
    targetType: 'npc',
    roleLabel: '妨害',
    weight: 8,
  },
};

const PLAYER_CARD_ORDER: PlayerCardKind[] = Object.keys(
  PLAYER_CARD_META
) as PlayerCardKind[];

export function createInitialNpcStates(): NpcActorState[] {
  return NPC_ORDER.map((id) => {
    const meta = NPC_META[id];
    return {
      id,
      name: meta.name,
      title: meta.title,
      factionId: meta.factionId,
      alignment: meta.alignment,
      unlockTownLevel: meta.unlockTownLevel,
      gaugeName: meta.gaugeName,
      gauge: 0,
      threatLevel: 0,
      lastActionCard: null,
      weakenedThisWeek: false,
      lastIntervenedWeek: 0,
    };
  });
}

export function getInitialPartyPurse(level: number): number {
  return 45 + Math.max(1, level) * 20;
}

export function getInnFeeForParty(
  party: AdventurerParty,
  facilities?: GuildFacilities | null,
  npcActors?: NpcActorState[] | null
): number {
  const base = 20 + Math.max(1, party.level) * 10;
  const onsenLv = Math.max(0, facilities?.onsen ?? 0);
  const infirmaryLv = Math.max(0, facilities?.infirmary ?? 0);
  const facilityDiscount = Math.min(0.4, onsenLv * 0.1 + infirmaryLv * 0.08);
  const merchantThreat =
    npcActors?.find((n) => n.id === 'merchant')?.threatLevel ?? 0;
  const threatMult = 1 + merchantThreat * 0.2;
  return Math.max(10, Math.round(base * (1 - facilityDiscount) * threatMult));
}

export function getPartyQuestShareRate(npcActors?: NpcActorState[] | null): number {
  const priestThreat =
    npcActors?.find((n) => n.id === 'priest')?.threatLevel ?? 0;
  return Math.max(0.2, Number((0.35 - priestThreat * 0.05).toFixed(2)));
}

export function getNpcBossPenaltyPct(npcActors?: NpcActorState[] | null): number {
  if (!npcActors || npcActors.length === 0) return 0;
  const totalThreat = npcActors.reduce(
    (sum, n) => sum + Math.max(0, n.threatLevel ?? 0),
    0
  );
  return Math.min(18, totalThreat * 2);
}

function makePlayerCard(kind: PlayerCardKind): PlayerHandCard {
  const meta = PLAYER_CARD_META[kind];
  return {
    instanceId: `card-${kind}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
    kind: meta.kind,
    name: meta.name,
    shortEffect: meta.shortEffect,
    goldCost: meta.goldCost,
    targetType: meta.targetType,
    roleLabel: meta.roleLabel,
  };
}

function pickWeightedCardKind(currentHand: PlayerHandCard[] = []): PlayerCardKind {
  const wildcardCount = currentHand.filter((c) => c.kind === 'wildcard_resolve').length;
  const eligible = PLAYER_CARD_ORDER.filter(
    (k) => !(k === 'wildcard_resolve' && wildcardCount >= 2)
  );
  const total = eligible.reduce((sum, k) => sum + PLAYER_CARD_META[k].weight, 0);
  let roll = Math.random() * total;
  for (const kind of eligible) {
    roll -= PLAYER_CARD_META[kind].weight;
    if (roll <= 0) return kind;
  }
  return 'cancel_designation';
}

export function createStarterPlayerHand(): PlayerHandCard[] {
  return [
    makePlayerCard('cancel_designation'),
    makePlayerCard('purify_trouble'),
    makePlayerCard('shift_attribute'),
  ];
}

export function drawOneCardForBattle(
  currentHand: PlayerHandCard[],
  maxHandSize = MAX_DRAWN_HAND_SIZE
): { nextHand: PlayerHandCard[]; drawnCard: PlayerHandCard | null } {
  if (currentHand.length >= maxHandSize) {
    return { nextHand: currentHand.slice(0, maxHandSize), drawnCard: null };
  }
  const drawnCard = makePlayerCard(pickWeightedCardKind(currentHand));
  return { nextHand: [...currentHand, drawnCard], drawnCard };
}

export function drawRandomOpeningHand(
  count = 2,
  maxHandSize = MAX_DRAWN_HAND_SIZE
): PlayerHandCard[] {
  const hand: PlayerHandCard[] = [];
  const limit = Math.min(count, maxHandSize);
  for (let i = 0; i < limit; i += 1) {
    hand.push(makePlayerCard(pickWeightedCardKind(hand)));
  }
  return hand;
}

export function refillPlayerHand(
  currentHand: PlayerHandCard[],
  maxHandSize = MAX_DRAWN_HAND_SIZE
): PlayerHandCard[] {
  if (currentHand.length > 0) return currentHand.slice(0, maxHandSize);
  return createStarterPlayerHand();
}

export function hasAnyPartyConstraint(party: AdventurerParty): boolean {
  return (party.debt ?? 0) > 0 || Boolean(party.npcBlockedQuestFaction);
}

export function getQuestInterventions(quest: Quest): QuestInterventionEntry[] {
  return Array.isArray(quest.factionInterventions)
    ? quest.factionInterventions
    : [];
}

export function isQuestAffectedByNpc(quest: Quest, npcId: NpcId): boolean {
  const entries = getQuestInterventions(quest);
  if (entries.length > 0) {
    return entries.some((e) => e.npcId === npcId);
  }
  return quest.npcId === npcId && isQuestModifiedByNpc(quest);
}

export function isQuestModifiedByNpc(quest: Quest): boolean {
  return Boolean(
    getQuestInterventions(quest).length > 0 ||
      quest.designatedPartyId ||
      quest.isTrouble ||
      quest.originalWeakness ||
      quest.originalDifficulty !== undefined ||
      quest.npcModifiedKind ||
      (quest.penaltyAmount ?? 0) > 0
  );
}

export function getQuestSupports(quest: Quest): QuestSupportKind[] {
  return quest.supportEffects ?? [];
}

export function hasQuestSupport(quest: Quest, kind: QuestSupportKind): boolean {
  return getQuestSupports(quest).includes(kind);
}

export function addQuestSupport(quest: Quest, kind: QuestSupportKind): Quest {
  const cur = getQuestSupports(quest);
  if (cur.includes(kind)) return quest;
  return { ...quest, supportEffects: [...cur, kind] };
}

export function hasActivePenaltyContract(quest: Quest): boolean {
  return (quest.penaltyAmount ?? 0) > 0;
}

export function isQuestPenaltyWaived(quest: Quest): boolean {
  return hasActivePenaltyContract(quest) && Boolean(quest.penaltyWaived);
}

/** 鼓舞・労い付与時の依頼報酬上乗せ額（基本報酬＋競合＋違約報酬に対する+20%） */
export function getQuestRallyGoldBonus(quest: Quest): number {
  if (!hasQuestSupport(quest, 'rally_morale')) return 0;
  return Math.max(10, Math.round((quest.rewardGold * RALLY_BONUS_GOLD_PCT) / 100));
}

function findRivalConflictLabel(
  entries: QuestInterventionEntry[]
): string | null {
  for (let i = 0; i < entries.length; i += 1) {
    const a = entries[i];
    const rivalFaction = FACTION_META[a.factionId]?.rivalId;
    if (!rivalFaction) continue;
    for (let j = i + 1; j < entries.length; j += 1) {
      const b = entries[j];
      if (b.factionId === rivalFaction) {
        return `${ALIGNMENT_LABEL[a.alignment]} × ${ALIGNMENT_LABEL[b.alignment]}`;
      }
    }
  }
  return null;
}

/** 介入履歴から対抗勢力の競合ボーナス（+25%G / +15%EXP）を整合的に反映・解除する */
export function reconcileQuestConflictBonus(quest: Quest): Quest {
  const entries = getQuestInterventions(quest);
  const conflictLabel = findRivalConflictLabel(entries);
  const hasConflict = Boolean(conflictLabel);
  const prevGoldDelta = quest.conflictGoldDelta ?? 0;
  const prevExpDelta = quest.conflictExpDelta ?? 0;

  if (hasConflict && prevGoldDelta === 0 && prevExpDelta === 0) {
    const goldDelta = Math.max(
      10,
      Math.round((quest.rewardGold * CONFLICT_BONUS_GOLD_PCT) / 100)
    );
    const expDelta = Math.max(
      5,
      Math.round((quest.rewardExp * CONFLICT_BONUS_EXP_PCT) / 100)
    );
    return {
      ...quest,
      rewardGold: quest.rewardGold + goldDelta,
      rewardExp: quest.rewardExp + expDelta,
      hasRivalConflict: true,
      rivalConflictLabel: conflictLabel!,
      conflictGoldDelta: goldDelta,
      conflictExpDelta: expDelta,
    };
  }

  if (!hasConflict && (prevGoldDelta > 0 || prevExpDelta > 0 || quest.hasRivalConflict)) {
    return {
      ...quest,
      rewardGold: Math.max(10, quest.rewardGold - prevGoldDelta),
      rewardExp: Math.max(5, quest.rewardExp - prevExpDelta),
      hasRivalConflict: false,
      rivalConflictLabel: undefined,
      conflictGoldDelta: 0,
      conflictExpDelta: 0,
    };
  }

  return {
    ...quest,
    hasRivalConflict: hasConflict,
    rivalConflictLabel: conflictLabel ?? undefined,
  };
}

/** プレイヤーの解除系カード使用時に、該当種別の介入履歴を取り除いて競合を再計算する */
export function removeQuestInterventionsByKind(
  quest: Quest,
  kinds: QuestInterventionKind[] | 'all'
): Quest {
  const prevEntries = getQuestInterventions(quest);
  const nextEntries =
    kinds === 'all'
      ? []
      : prevEntries.filter((e) => !kinds.includes(e.kind));
  const lastEntry = nextEntries[nextEntries.length - 1];
  const removingPenalty =
    kinds === 'all' || kinds.includes('penalty_contract');
  const prevPenaltyDelta = quest.penaltyGoldDelta ?? 0;
  const updated: Quest = {
    ...quest,
    factionInterventions: nextEntries,
    npcId: lastEntry?.npcId,
    npcActionTitle: lastEntry?.label,
    npcModifiedKind: lastEntry?.kind,
    ...(removingPenalty && (hasActivePenaltyContract(quest) || prevPenaltyDelta > 0)
      ? {
          rewardGold: Math.max(10, quest.rewardGold - prevPenaltyDelta),
          penaltyAmount: undefined,
          penaltyBonusGoldPct: undefined,
          penaltyGoldDelta: undefined,
          penaltyWaived: undefined,
        }
      : {}),
  };
  return reconcileQuestConflictBonus(updated);
}

export interface NpcTurnResult {
  nextNpcs: NpcActorState[];
  nextParties: AdventurerParty[];
  nextDeskQuests: Quest[];
  actions: NpcActionCard[];
  threatEvents: NpcThreatEvent[];
  threatDelta: number;
}

function applyGaugeGain(
  npc: NpcActorState,
  rawGain: number
): { nextNpc: NpcActorState; threatEvent: NpcThreatEvent | null; threatDelta: number } {
  const gain = npc.weakenedThisWeek ? Math.max(4, Math.round(rawGain * 0.5)) : rawGain;
  let nextGauge = Math.min(100, npc.gauge + gain);
  let nextThreatLv = npc.threatLevel;
  let threatEvent: NpcThreatEvent | null = null;
  let threatDelta = 0;

  if (nextGauge >= 100) {
    const meta = NPC_META[npc.id];
    nextThreatLv = Math.min(MAX_NPC_THREAT_LEVEL, nextThreatLv + 1);
    nextGauge = 25;
    if (npc.id === 'commander') {
      threatDelta += 8;
    } else if (npc.id === 'merchant') {
      threatDelta += 3;
    } else if (npc.id === 'explorers') {
      threatDelta += 4;
    } else {
      threatDelta += 4;
    }
    threatEvent = {
      npcId: npc.id,
      npcName: `${meta.alignmentLabel}・${meta.name}`,
      threatLevelAfter: nextThreatLv,
      title: meta.threatTitle,
      effectSummary: meta.threatEffect,
    };
  }

  return {
    nextNpc: {
      ...npc,
      gauge: nextGauge,
      threatLevel: nextThreatLv,
      weakenedThisWeek: false,
    },
    threatEvent,
    threatDelta,
  };
}

function pickFactionTargetElement(
  current: ElementType,
  factionElements: ElementType[],
  partyElements: Set<ElementType>
): ElementType {
  const pool = factionElements.filter((e) => e !== current);
  const unmatched = pool.filter((e) => !partyElements.has(e));
  if (unmatched.length > 0) {
    return unmatched[Math.floor(Math.random() * unmatched.length)];
  }
  if (pool.length > 0) {
    return pool[Math.floor(Math.random() * pool.length)];
  }
  const others = ALL_ELEMENTS.filter((e) => e !== current);
  return others[Math.floor(Math.random() * others.length)];
}

function bumpQuestDifficultyUp(
  q: Quest,
  maxDiff: 1 | 2 | 3 | 4 | 5
): { prevDiff: 1 | 2 | 3 | 4 | 5; nextDiff: 1 | 2 | 3 | 4 | 5 } {
  const prevDiff = q.difficulty;
  const nextDiff = Math.min(maxDiff, prevDiff + 1) as 1 | 2 | 3 | 4 | 5;
  if (nextDiff === prevDiff) {
    return { prevDiff, nextDiff };
  }
  const ratio =
    (DIFFICULTY_REWARD_MULT_LOCAL[nextDiff] ?? 1) /
    (DIFFICULTY_REWARD_MULT_LOCAL[prevDiff] ?? 1);
  q.originalDifficulty = q.originalDifficulty ?? prevDiff;
  q.difficulty = nextDiff;
  q.rewardGold = Math.max(20, Math.round((q.rewardGold * ratio) / 5) * 5);
  q.rewardExp = Math.max(10, Math.round(q.rewardExp * ratio));
  q.rewardProsperity = Math.max(
    4,
    Math.round(q.rewardProsperity * (0.6 + 0.4 * ratio))
  );
  q.fatigueCost = Math.max(
    8,
    Math.min(48, (q.fatigueCost ?? 14 + prevDiff * 4) + (nextDiff - prevDiff) * 4)
  );
  if (q.designatedPartyId) {
    q.cancelFee = 20 + nextDiff * 12;
  }
  if (q.isTrouble) {
    q.hushCost = 60 + nextDiff * 20;
  }
  return { prevDiff, nextDiff };
}

/**
 * V2.1.0 四大勢力介入ターン実行。
 * - 町Lv.1: 0勢力（介入なし）
 * - 町Lv.2: 1勢力（対象1枚）
 * - 町Lv.3: 2勢力（対象上限2枚・対抗勢力は65%で相乗り）
 * - 町Lv.4: 3勢力（対象上限3枚・対抗勢力は65%で相乗り）
 * - 町Lv.5: 4勢力（対象上限3枚・対抗勢力は65%で相乗り）
 */
export function executeNpcTurnPhase(
  npcs: NpcActorState[],
  parties: AdventurerParty[],
  deskQuests: Quest[],
  townLevel: number,
  day: number
): NpcTurnResult {
  const nextParties = parties.map((p) => ({ ...p }));
  const nextDeskQuests: Quest[] = deskQuests.map((q) => ({
    ...q,
    factionInterventions: q.factionInterventions
      ? [...q.factionInterventions]
      : [],
  }));
  const actions: NpcActionCard[] = [];
  const threatEvents: NpcThreatEvent[] = [];
  let threatDelta = 0;

  const maxFactions = getMaxInterveningFactions(townLevel);
  const maxTargetQuests = getMaxIntervenedQuests(townLevel);
  const maxDiff = getMaxUnlockedDifficultyByTownLevel(townLevel);

  const normalQuests = nextDeskQuests.filter((q) => !q.isScenario && !q.isBoss);
  if (maxFactions <= 0 || normalQuests.length === 0) {
    const idleNpcs = npcs.map((n) => ({
      ...n,
      lastActionCard: null,
      weakenedThisWeek: false,
    }));
    return {
      nextNpcs: idleNpcs,
      nextParties,
      nextDeskQuests,
      actions,
      threatEvents,
      threatDelta,
    };
  }

  // Pick intervening factions rotating away from last week's actors (unbiased Fisher-Yates tie-break)
  const shuffledPool = [...npcs];
  for (let i = shuffledPool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffledPool[i], shuffledPool[j]] = [shuffledPool[j], shuffledPool[i]];
  }
  shuffledPool.sort(
    (a, b) => (a.lastIntervenedWeek ?? 0) - (b.lastIntervenedWeek ?? 0)
  );
  const selectedIds = new Set<NpcId>(
    shuffledPool.slice(0, Math.min(maxFactions, shuffledPool.length)).map((n) => n.id)
  );
  // Keep deterministic alignment order for cut-in clarity
  const selectedNpcs = npcs.filter((n) => selectedIds.has(n.id));

  const partyElements = new Set<ElementType>(nextParties.map((p) => p.element));
  const readyParties = () => nextParties.filter((p) => p.condition === 'ready');
  const intervenedQuestIds = new Set<string>();
  const pickRandom = <T,>(arr: T[]): T | null =>
    arr.length > 0 ? arr[Math.floor(Math.random() * arr.length)] : null;

  const updatedNpcMap = new Map<NpcId, NpcActorState>();

  for (const npc of selectedNpcs) {
    const meta = NPC_META[npc.id];
    const rivalFactionId = FACTION_META[meta.factionId].rivalId;
    const wasWeakened = npc.weakenedThisWeek;

    // Select quest following the cap & 65% rival pile-on clustering rule
    const currentNormalQuests = nextDeskQuests.filter(
      (q) => !q.isScenario && !q.isBoss
    );
    const alreadyIntervened = currentNormalQuests.filter((q) =>
      intervenedQuestIds.has(q.id)
    );
    const rivalTouched = alreadyIntervened.filter(
      (q) =>
        (q.factionInterventions ?? []).some(
          (e) => e.factionId === rivalFactionId
        ) &&
        !(q.factionInterventions ?? []).some((e) => e.npcId === npc.id)
    );
    const untouched = currentNormalQuests.filter(
      (q) => !intervenedQuestIds.has(q.id)
    );

    let targetQuest: Quest | null = null;
    if (
      rivalTouched.length > 0 &&
      (intervenedQuestIds.size >= maxTargetQuests || Math.random() < 0.65)
    ) {
      targetQuest = pickRandom(rivalTouched);
    } else if (intervenedQuestIds.size >= maxTargetQuests && alreadyIntervened.length > 0) {
      const notSelf = alreadyIntervened.filter(
        (q) => !(q.factionInterventions ?? []).some((e) => e.npcId === npc.id)
      );
      targetQuest = pickRandom(notSelf.length > 0 ? notSelf : alreadyIntervened);
    } else if (untouched.length > 0) {
      targetQuest = pickRandom(untouched);
    } else {
      targetQuest = pickRandom(currentNormalQuests);
    }

    if (!targetQuest) {
      updatedNpcMap.set(npc.id, { ...npc, lastActionCard: null, weakenedThisWeek: false });
      continue;
    }

    const qIdx = nextDeskQuests.findIndex((q) => q.id === targetQuest!.id);
    const q = nextDeskQuests[qIdx];
    const existingKinds = new Set<QuestInterventionKind>(
      (q.factionInterventions ?? []).map((e) => e.kind)
    );
    const targetParty = pickRandom(readyParties());

    const eligibleKinds: QuestInterventionKind[] = ['attribute_shift'];
    if (q.difficulty < maxDiff) eligibleKinds.push('difficulty_up');
    if (!q.isTrouble) eligibleKinds.push('troubleify');
    if (!q.designatedPartyId && targetParty) eligibleKinds.push('designate');
    if (!hasActivePenaltyContract(q)) {
      eligibleKinds.push('penalty_contract');
      // Evil/Justice factions lean slightly more toward strict penalty contracts
      if (npc.id === 'merchant' || npc.id === 'commander') {
        eligibleKinds.push('penalty_contract');
      }
    }

    // Prefer a kind not yet stacked on this quest so multi-interventions are varied
    const freshKinds = eligibleKinds.filter((k) => !existingKinds.has(k));
    const kindPool = freshKinds.length > 0 ? freshKinds : eligibleKinds;
    const chosen = kindPool[Math.floor(Math.random() * kindPool.length)];

    const hadConflictBefore = Boolean(q.hasRivalConflict);
    let action: NpcActionCard | null = null;
    let entryLabel = '';

    if (chosen === 'attribute_shift') {
      const prevW = q.weakness;
      const nextW = pickFactionTargetElement(prevW, meta.elements, partyElements);
      q.originalWeakness = q.originalWeakness ?? prevW;
      q.weakness = nextW;
      entryLabel = `属性:${ELEMENT_JP[nextW]}`;
      if (!wasWeakened) {
        q.rewardGold = Math.round(q.rewardGold * 1.12);
        q.npcBonusGoldPct = (q.npcBonusGoldPct ?? 0) + 12;
      }
      action = {
        id: `npc-d${day}-${npc.id}-attr-${Math.random().toString(36).slice(2, 6)}`,
        npcId: npc.id,
        npcName: `${meta.alignmentLabel}・${meta.name}`,
        factionId: meta.factionId,
        alignment: meta.alignment,
        kind: 'attribute_shift',
        title: '属性変化',
        summary: `「${q.title}」の弱点を ${ELEMENT_JP[prevW]}→${ELEMENT_JP[nextW]} へ変化`,
        upsideText: wasWeakened ? '圧力半減中' : '報酬 +12%',
        downsideText: `弱点が${ELEMENT_JP[nextW]}へ`,
        targetQuestId: q.id,
        targetQuestTitle: q.title,
        gaugeGain: 14,
        weakened: wasWeakened,
      };
    } else if (chosen === 'difficulty_up') {
      const { prevDiff, nextDiff } = bumpQuestDifficultyUp(q, maxDiff);
      entryLabel = `難度☆${prevDiff}→${nextDiff}`;
      action = {
        id: `npc-d${day}-${npc.id}-diff-${Math.random().toString(36).slice(2, 6)}`,
        npcId: npc.id,
        npcName: `${meta.alignmentLabel}・${meta.name}`,
        factionId: meta.factionId,
        alignment: meta.alignment,
        kind: 'difficulty_up',
        title: '難易度上昇',
        summary: `「${q.title}」の規模を ☆${prevDiff}→☆${nextDiff} へ引き上げ`,
        upsideText: '報酬・経験値UP',
        downsideText: `難度・疲労増`,
        targetQuestId: q.id,
        targetQuestTitle: q.title,
        gaugeGain: 15,
        weakened: wasWeakened,
      };
    } else if (chosen === 'troubleify') {
      q.isTrouble = true;
      q.isPersistent = true;
      q.boardDaysStayed = q.boardDaysStayed ?? 1;
      q.troubleThreatValue = q.troubleThreatValue ?? 12 + q.difficulty * 3;
      q.hushCost = q.hushCost ?? 60 + q.difficulty * 20;
      entryLabel = '厄介化';
      q.rewardGold = Math.round(q.rewardGold * 1.2);
      q.npcBonusGoldPct = (q.npcBonusGoldPct ?? 0) + 20;
      action = {
        id: `npc-d${day}-${npc.id}-trb-${Math.random().toString(36).slice(2, 6)}`,
        npcId: npc.id,
        npcName: `${meta.alignmentLabel}・${meta.name}`,
        factionId: meta.factionId,
        alignment: meta.alignment,
        kind: 'troubleify',
        title: '厄介化',
        summary: `「${q.title}」を放置厳禁の厄介依頼に格上げ`,
        upsideText: '報酬 +20%',
        downsideText: '放置で脅威上昇',
        targetQuestId: q.id,
        targetQuestTitle: q.title,
        gaugeGain: 16,
        weakened: wasWeakened,
      };
    } else if (chosen === 'designate' && targetParty) {
      q.designatedPartyId = targetParty.id;
      q.designatedPartyName = targetParty.name;
      q.cancelFee = q.cancelFee ?? 20 + q.difficulty * 12;
      entryLabel = `専属:${targetParty.name}`;
      q.npcBonusGoldPct = (q.npcBonusGoldPct ?? 0) + 22;
      q.rewardGold = Math.round(q.rewardGold * 1.22);
      action = {
        id: `npc-d${day}-${npc.id}-des-${Math.random().toString(36).slice(2, 6)}`,
        npcId: npc.id,
        npcName: `${meta.alignmentLabel}・${meta.name}`,
        factionId: meta.factionId,
        alignment: meta.alignment,
        kind: 'designate',
        title: '専属化',
        summary: `「${q.title}」を ${targetParty.name} 専属に変更`,
        upsideText: '報酬 +22%',
        downsideText: '他PTに割当不可',
        targetPartyId: targetParty.id,
        targetPartyName: targetParty.name,
        targetQuestId: q.id,
        targetQuestTitle: q.title,
        bonusGoldPct: 22,
        gaugeGain: 14,
        weakened: wasWeakened,
      };
    } else if (chosen === 'penalty_contract') {
      const penaltyAmount = Math.max(
        MIN_PENALTY_FEE_GOLD,
        Math.round(((q.rewardGold * PENALTY_FEE_RATE_PCT) / 100) / 5) * 5
      );
      const penaltyGoldDelta = Math.max(
        15,
        Math.round((q.rewardGold * PENALTY_BONUS_GOLD_PCT) / 100)
      );
      q.rewardGold = q.rewardGold + penaltyGoldDelta;
      q.penaltyAmount = penaltyAmount;
      q.penaltyBonusGoldPct = PENALTY_BONUS_GOLD_PCT;
      q.penaltyGoldDelta = penaltyGoldDelta;
      q.penaltyWaived = false;
      entryLabel = `違約${penaltyAmount}G`;
      action = {
        id: `npc-d${day}-${npc.id}-pen-${Math.random().toString(36).slice(2, 6)}`,
        npcId: npc.id,
        npcName: `${meta.alignmentLabel}・${meta.name}`,
        factionId: meta.factionId,
        alignment: meta.alignment,
        kind: 'penalty_contract',
        title: '違約契約',
        summary: `「${q.title}」に違約契約を付帯（失敗時 双方-${penaltyAmount}G）`,
        upsideText: `報酬 +${PENALTY_BONUS_GOLD_PCT}%`,
        downsideText: `失敗時 双方-${penaltyAmount}G`,
        targetQuestId: q.id,
        targetQuestTitle: q.title,
        bonusGoldPct: PENALTY_BONUS_GOLD_PCT,
        gaugeGain: 15,
        weakened: wasWeakened,
      };
    }

    if (action) {
      const entry: QuestInterventionEntry = {
        id: action.id,
        npcId: npc.id,
        factionId: meta.factionId,
        alignment: meta.alignment,
        actorName: `${meta.alignmentLabel}・${meta.name}`,
        kind: chosen,
        label: entryLabel,
      };
      q.factionInterventions = [...(q.factionInterventions ?? []), entry];
      q.npcId = npc.id;
      q.npcActionTitle = action.title;
      q.npcModifiedKind = chosen;

      const reconciled = reconcileQuestConflictBonus(q);
      nextDeskQuests[qIdx] = reconciled;
      intervenedQuestIds.add(reconciled.id);

      if (!hadConflictBefore && reconciled.hasRivalConflict) {
        action.triggeredConflict = true;
        action.conflictLabel = reconciled.rivalConflictLabel;
        action.upsideText = `${action.upsideText} · 競合+${CONFLICT_BONUS_GOLD_PCT}%G`;
      }

      actions.push(action);
      const { nextNpc, threatEvent, threatDelta: td } = applyGaugeGain(
        { ...npc, lastActionCard: action, lastIntervenedWeek: day },
        action.gaugeGain
      );
      updatedNpcMap.set(npc.id, nextNpc);
      if (threatEvent) threatEvents.push(threatEvent);
      threatDelta += td;
    } else {
      updatedNpcMap.set(npc.id, { ...npc, lastActionCard: null, weakenedThisWeek: false });
    }
  }

  const nextNpcs = npcs.map((n) =>
    updatedNpcMap.has(n.id)
      ? updatedNpcMap.get(n.id)!
      : { ...n, lastActionCard: null, weakenedThisWeek: false }
  );

  return {
    nextNpcs,
    nextParties,
    nextDeskQuests,
    actions,
    threatEvents,
    threatDelta,
  };
}
