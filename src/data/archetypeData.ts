import {
  AdventurerParty,
  PartyArchetype,
  Quest,
} from '../types/game';
import { getPartyEquipmentBonus } from './equipmentData';

export type FailureSeverity = 'minor' | 'moderate' | 'severe' | 'wipeout';

export interface ArchetypeMeta {
  id: PartyArchetype;
  label: string;
  shortLabel: string;
  strengthNote: string;
  weaknessNote: string;
  badgeClass: string;
}

export const ARCHETYPE_ORDER: PartyArchetype[] = [
  'vanguard',
  'arcane',
  'balanced',
  'skirmisher',
  'guardian',
];

export const ARCHETYPE_META: Record<PartyArchetype, ArchetypeMeta> = {
  vanguard: {
    id: 'vanguard',
    label: '戦士メイン',
    shortLabel: '戦士型',
    strengthNote: '討伐・突破・前衛護衛に強い',
    weaknessNote: '精密調査・結界解除が苦手',
    badgeClass: 'border-rose-500/45 bg-rose-950/35 text-rose-200',
  },
  arcane: {
    id: 'arcane',
    label: '魔法使いメイン',
    shortLabel: '魔法型',
    strengthNote: '結界・遺跡解析・術式討伐に強い',
    weaknessNote: '長期消耗戦・奇襲防衛が苦手',
    badgeClass: 'border-sky-500/45 bg-sky-950/35 text-sky-200',
  },
  balanced: {
    id: 'balanced',
    label: 'バランス型',
    shortLabel: '均衡型',
    strengthNote: 'どの依頼でも不利が出にくい安定型',
    weaknessNote: '特化型ほどの上振れはない',
    badgeClass: 'border-amber-500/40 bg-amber-950/30 text-amber-200',
  },
  skirmisher: {
    id: 'skirmisher',
    label: '斥候・遊撃型',
    shortLabel: '遊撃型',
    strengthNote: '追跡・偵察・隠密・迅速任務に強い',
    weaknessNote: '重装拠点の正面攻略が苦手',
    badgeClass: 'border-emerald-500/45 bg-emerald-950/35 text-emerald-200',
  },
  guardian: {
    id: 'guardian',
    label: '守護・回復型',
    shortLabel: '守護型',
    strengthNote: '防衛・救護・厄介ごとの鎮静に強い',
    weaknessNote: '短期強襲任務がやや苦手',
    badgeClass: 'border-yellow-500/45 bg-yellow-950/30 text-yellow-200',
  },
};

export const ARCHETYPE_ADVANTAGE_BONUS_PCT = 10;
export const ARCHETYPE_MISMATCH_PENALTY_PCT = -12;

// Mismatch pairs (partyArchetype vs quest preferredArchetype)
const ARCHETYPE_MISMATCH_MAP: Record<PartyArchetype, PartyArchetype[]> = {
  vanguard: ['arcane'],
  arcane: ['vanguard'],
  balanced: [],
  skirmisher: ['guardian'],
  guardian: ['skirmisher'],
};

export function inferPartyArchetype(
  party: Pick<AdventurerParty, 'archetype' | 'isHeroParty' | 'classTitle' | 'element'>
): PartyArchetype {
  if (party.archetype) return party.archetype;
  if (party.isHeroParty) return 'balanced';
  const title = party.classTitle ?? '';
  if (/バランス|均衡|万能|混成|冒険/.test(title)) return 'balanced';
  if (/魔法|魔導|術師|賢者|学者|精霊|結界/.test(title)) return 'arcane';
  if (/斥候|遊撃|弓|盗賊|隠密|追跡|狩人/.test(title)) return 'skirmisher';
  if (/守護|重装|盾|聖職|回復|僧|騎士|防衛/.test(title)) return 'guardian';
  if (/戦士|剣士|突撃|バーサーカー|槍|斧|傭兵/.test(title)) return 'vanguard';
  switch (party.element) {
    case 'fire':
      return 'vanguard';
    case 'water':
      return 'arcane';
    case 'wind':
      return 'skirmisher';
    case 'earth':
      return 'guardian';
    case 'light':
      return 'guardian';
    case 'dark':
      return 'skirmisher';
    default:
      return 'balanced';
  }
}

export function inferQuestArchetype(
  quest: Pick<
    Quest,
    'preferredArchetype' | 'title' | 'category' | 'isTrouble' | 'isBoss' | 'description'
  >
): PartyArchetype {
  if (quest.preferredArchetype) return quest.preferredArchetype;
  if (quest.isBoss) return 'balanced';
  const text = `${quest.title ?? ''} ${quest.description ?? ''}`;
  if (/結界|魔法|魔導|遺跡|符|呪い|解析|術|書庫|錬金/.test(text)) return 'arcane';
  if (/追跡|偵察|痕跡|密偵|潜入|斥候|隠密|捜索|連絡|街道調査/.test(text))
    return 'skirmisher';
  if (/防衛|護衛|救護|治癒|負傷|避難|鎮静|看病|輸送|守護/.test(text))
    return 'guardian';
  if (/討伐|撃退|殲滅|突破|強襲|盗賊|魔物|大猪|群れ|砦/.test(text))
    return 'vanguard';
  if (quest.isTrouble) return 'guardian';
  switch (quest.category) {
    case 'fire':
      return 'vanguard';
    case 'water':
      return 'arcane';
    case 'wind':
      return 'skirmisher';
    case 'earth':
      return 'guardian';
    case 'light':
      return 'guardian';
    case 'dark':
      return 'skirmisher';
    default:
      return 'balanced';
  }
}

export function getArchetypeMatchup(
  partyArchetype: PartyArchetype,
  questArchetype: PartyArchetype
): {
  relation: 'advantage' | 'neutral' | 'mismatch';
  bonusPct: number;
  label: string;
} {
  if (questArchetype === 'balanced' || partyArchetype === 'balanced') {
    return {
      relation: 'neutral',
      bonusPct: 0,
      label: partyArchetype === 'balanced' ? '均衡（±0%）' : '中立（±0%）',
    };
  }
  if (partyArchetype === questArchetype) {
    return {
      relation: 'advantage',
      bonusPct: ARCHETYPE_ADVANTAGE_BONUS_PCT,
      label: `型一致（+${ARCHETYPE_ADVANTAGE_BONUS_PCT}%）`,
    };
  }
  if (ARCHETYPE_MISMATCH_MAP[partyArchetype].includes(questArchetype)) {
    return {
      relation: 'mismatch',
      bonusPct: ARCHETYPE_MISMATCH_PENALTY_PCT,
      label: `型不利（${ARCHETYPE_MISMATCH_PENALTY_PCT}%）`,
    };
  }
  return {
    relation: 'neutral',
    bonusPct: 0,
    label: '中立（±0%）',
  };
}

// ============================================================
// Prerequisite Status Gate (Hero-dismissal safe: cap each PT at Lv.4)
// ============================================================

export const PREREQ_LEVEL_CAP = 4;
export const PREREQ_LEVEL_WEIGHT = 25;
export const PREREQ_MAX_PARTY_COUNT = 3;
export const PREREQ_INTERVAL_WEEKS = 2;

export const CHAPTER_PREREQ_POWER_THRESHOLD: Record<number, number> = {
  1: 0,
  2: 160,
  3: 270,
  4: 390,
  5: 510,
};

export interface GuildPrereqPower {
  total: number;
  countedLevelSum: number;
  maxCountedLevelSum: number;
  totalAvgGearPower: number;
  partyCount: number;
}

export function computeGuildPrereqPower(
  parties: AdventurerParty[]
): GuildPrereqPower {
  let countedLevelSum = 0;
  let totalAvgGearPower = 0;
  for (const p of parties) {
    countedLevelSum += Math.min(PREREQ_LEVEL_CAP, Math.max(1, p.level));
    totalAvgGearPower += getPartyEquipmentBonus(p).avgGearPower;
  }
  const total = countedLevelSum * PREREQ_LEVEL_WEIGHT + totalAvgGearPower;
  return {
    total,
    countedLevelSum,
    maxCountedLevelSum: PREREQ_MAX_PARTY_COUNT * PREREQ_LEVEL_CAP,
    totalAvgGearPower,
    partyCount: parties.length,
  };
}

export function getRequiredPrereqPowerForChapter(chapter: number): number {
  return CHAPTER_PREREQ_POWER_THRESHOLD[chapter] ?? 510;
}

// ============================================================
// Unified Health / Mood Labels & Tiered Failure Risk Evaluation
// ============================================================

export function getHealthStatusLabel(
  condition: AdventurerParty['condition'],
  fatigue: number,
  recoveryDays: number
): { label: string; tone: 'good' | 'warn' | 'danger' | 'info' } {
  if (condition === 'injured') {
    return { label: `療養中（残${Math.max(1, recoveryDays)}週）`, tone: 'danger' };
  }
  if (condition === 'on_mission') {
    return { label: '遠征中', tone: 'info' };
  }
  if (fatigue >= 80) return { label: '過労', tone: 'danger' };
  if (fatigue >= 60) return { label: '疲労', tone: 'warn' };
  if (fatigue >= 35) return { label: 'やや疲れ', tone: 'warn' };
  return { label: '快調', tone: 'good' };
}

export function evaluateFailureRiskProfile(params: {
  diffGap: number;
  mismatchCount: number;
  elementRatio: number;
  fatigue: number;
  morale: number;
  successRate: number;
  isLongSynthesis: boolean;
  longExtraDays: number;
}): {
  projectedFailureTier: FailureSeverity;
  dangerBadgeLabel: string;
  dangerTone: 'safe' | 'warn' | 'severe' | 'lethal';
  equipLossChanceOnFail: number;
  equipLossRiskPct: number;
  wipeoutChanceOnFail: number;
  wipeoutRiskPercent: number;
  injuryWeeksRange: string;
} {
  const {
    diffGap,
    mismatchCount,
    elementRatio,
    fatigue,
    morale,
    successRate,
    isLongSynthesis,
    longExtraDays,
  } = params;

  const isOverworked = fatigue >= 80;
  const isFatigued = fatigue >= 60;
  const isLowMorale = morale <= 25;

  let dangerScore = Math.max(0, diffGap) * 2;
  if (mismatchCount > 0) dangerScore += 1;
  if (elementRatio === 0 && diffGap >= 0) dangerScore += 1;
  if (isOverworked) dangerScore += 1.5;
  else if (isFatigued) dangerScore += 0.5;
  if (isLowMorale) dangerScore += 1;
  if (isLongSynthesis && diffGap >= 1) dangerScore += 0.5 * longExtraDays;

  let wipeoutChanceOnFail = 0;
  if (diffGap >= 3) {
    wipeoutChanceOnFail = 0.72;
  } else if (diffGap === 2) {
    wipeoutChanceOnFail = dangerScore >= 5 ? 0.5 : 0.36;
  } else if (dangerScore >= 4.5) {
    wipeoutChanceOnFail = 0.16;
  }
  if (isLongSynthesis && diffGap >= 1) {
    wipeoutChanceOnFail += 0.08 * longExtraDays;
  }
  wipeoutChanceOnFail *= 1 - elementRatio * 0.4;
  wipeoutChanceOnFail = Math.max(0, Math.min(0.88, wipeoutChanceOnFail));

  let equipLossChanceOnFail = 0;
  if (dangerScore >= 3.5) {
    equipLossChanceOnFail = Math.min(0.65, 0.25 + (dangerScore - 3.5) * 0.12);
  } else if (diffGap >= 2 || (mismatchCount > 0 && isOverworked)) {
    equipLossChanceOnFail = 0.22;
  }

  const failFrac = Math.max(0, (100 - successRate) / 100);
  const wipeoutRiskPercent = Math.round(failFrac * wipeoutChanceOnFail * 100);
  const equipLossRiskPct = Math.round(failFrac * equipLossChanceOnFail * 100);

  let projectedFailureTier: FailureSeverity = 'minor';
  let dangerBadgeLabel = '安全';
  let dangerTone: 'safe' | 'warn' | 'severe' | 'lethal' = 'safe';
  let injuryWeeksRange = '1〜2週';

  if (wipeoutRiskPercent >= 5 || diffGap >= 3) {
    projectedFailureTier = 'wipeout';
    dangerBadgeLabel = '全滅圏';
    dangerTone = 'lethal';
    injuryWeeksRange = '全滅の恐れ';
  } else if (equipLossChanceOnFail > 0 || dangerScore >= 3.5) {
    projectedFailureTier = 'severe';
    dangerBadgeLabel = '重傷・装備喪失圏';
    dangerTone = 'severe';
    injuryWeeksRange = '3〜4週';
  } else if (dangerScore >= 2 || successRate < 75) {
    projectedFailureTier = 'moderate';
    dangerBadgeLabel = '注意';
    dangerTone = 'warn';
    injuryWeeksRange = '2〜3週';
  }

  return {
    projectedFailureTier,
    dangerBadgeLabel,
    dangerTone,
    equipLossChanceOnFail,
    equipLossRiskPct,
    wipeoutChanceOnFail,
    wipeoutRiskPercent,
    injuryWeeksRange,
  };
}
