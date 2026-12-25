import {
  FactionId,
  NpcActorState,
  NpcId,
  Quest,
  QuestCategory,
  ElementType,
} from '../types/game';
import { FACTION_META } from './sevenAxesData';
import { MAX_NPC_THREAT_LEVEL, NPC_META, NPC_ORDER } from './npcCardData';

export const DOMINANCE_START_TITLE = '勢力の専横';

export interface DominanceWeeklyPenalty {
  npcId: NpcId;
  npcName: string;
  factionId: FactionId;
  specificSummary: string;
  commonSummary: string;
  fatigueGain: number;
  moraleLoss: number;
  shareRateDelta: number;
  reputationDelta: number;
  innFeeMultBonus: number;
  commonGoldLoss: number;
  commonProsperityLoss: number;
  commonReputationLoss: number;
}

export function getCommonDominancePenaltyGold(townLevel: number): number {
  return 10 + townLevel * 5;
}

export function getCommonDominancePenaltyProsperity(townLevel: number): number {
  return townLevel * 8;
}

export function getDominanceCandidate(
  npcActors: NpcActorState[]
): NpcId | null {
  const candidates = npcActors.filter(
    (n) => n.threatLevel >= MAX_NPC_THREAT_LEVEL
  );
  if (candidates.length === 0) return null;
  return [...candidates].sort((a, b) => {
    if (b.gauge !== a.gauge) return b.gauge - a.gauge;
    return NPC_ORDER.indexOf(a.id) - NPC_ORDER.indexOf(b.id);
  })[0].id;
}

export function getDominanceWeeklyPenalty(
  npcId: NpcId,
  townLevel: number
): DominanceWeeklyPenalty {
  const meta = NPC_META[npcId];
  const commonGoldLoss = getCommonDominancePenaltyGold(townLevel);
  const commonProsperityLoss = getCommonDominancePenaltyProsperity(townLevel);
  const commonSummary = `資金-${commonGoldLoss}G・繁栄度-${commonProsperityLoss}・評判-1`;

  if (npcId === 'commander') {
    return {
      npcId,
      npcName: meta.name,
      factionId: meta.factionId,
      specificSummary: '待機・療養PTの疲労+6・士気-4',
      commonSummary,
      fatigueGain: 6,
      moraleLoss: 4,
      shareRateDelta: 0,
      reputationDelta: 0,
      innFeeMultBonus: 0,
      commonGoldLoss,
      commonProsperityLoss,
      commonReputationLoss: 1,
    };
  }
  if (npcId === 'priest') {
    return {
      npcId,
      npcName: meta.name,
      factionId: meta.factionId,
      specificSummary: 'PT取り分をさらに-5pt',
      commonSummary,
      fatigueGain: 0,
      moraleLoss: 0,
      shareRateDelta: -0.05,
      reputationDelta: 0,
      innFeeMultBonus: 0,
      commonGoldLoss,
      commonProsperityLoss,
      commonReputationLoss: 1,
    };
  }
  if (npcId === 'explorers') {
    return {
      npcId,
      npcName: meta.name,
      factionId: meta.factionId,
      specificSummary: '評判-3',
      commonSummary,
      fatigueGain: 0,
      moraleLoss: 0,
      shareRateDelta: 0,
      reputationDelta: -3,
      innFeeMultBonus: 0,
      commonGoldLoss,
      commonProsperityLoss,
      commonReputationLoss: 1,
    };
  }
  return {
    npcId,
    npcName: meta.name,
    factionId: meta.factionId,
    specificSummary: '全PTの宿代+20%',
    commonSummary,
    fatigueGain: 0,
    moraleLoss: 0,
    shareRateDelta: 0,
    reputationDelta: 0,
    innFeeMultBonus: 0.2,
    commonGoldLoss,
    commonProsperityLoss,
    commonReputationLoss: 1,
  };
}

interface CrisisTemplate {
  title: string;
  client: string;
  location: string;
  description: string;
  hint: string;
  difficulty: 1 | 2 | 3 | 4 | 5;
  category: QuestCategory;
  weakness: ElementType;
  successLogs: [string, string, string];
  failureLogs: [string, string, string];
  ongoingLogs: [string, string, string];
}

const CRISIS_TEMPLATES: Record<NpcId, CrisisTemplate> = {
  commander: {
    title: '冒険者連盟の反撃依頼：領主の専横を止めよ',
    client: '冒険者連盟',
    location: '領主衛兵隊・徴発拠点',
    description:
      '領主衛兵隊が「治安維持」を名目に専横を振るい、街の要所を封鎖し始めた。冒険者連盟の依頼で徴発拠点を無力化し、均衡を取り戻せ。',
    hint: '機動力の高い冒険者らしい部隊が封鎖線を突破しやすい。',
    difficulty: 3,
    category: 'wind',
    weakness: 'wind',
    successLogs: [
      '封鎖拠点を制圧し、領主衛兵隊の専横は沈静化した！',
      '冒険者連盟の協力で徴発記録を暴き、過剰な統制を撤回させた！',
      '街道に自由な風が戻り、ギルドへの依頼が再開された！',
    ],
    failureLogs: [
      '衛兵隊の重装警備に阻まれ、拠点を制圧できなかった。',
      '封鎖線を抜けられず、専横は続いている。',
      '連盟の案内役が負傷し、作戦を中止した。',
    ],
    ongoingLogs: [
      '衛兵隊の徴発拠点へ向け、隠密裏に接近しています。',
      '封鎖線の裏手から拠点内部へ侵入しています。',
      '領主衛兵隊の専横を止めるため、記録庫を目指しています。',
    ],
  },
  priest: {
    title: '商業組合の反撃依頼：寄進の専横を崩せ',
    client: '商業組合',
    location: '大聖堂・寄進管理局',
    description:
      '聖堂魔術院が寄進を盾に街の商いへ過剰な介入を始めた。商業組合の依頼で不正な寄進台帳を押収し、専横を止めよ。',
    hint: '人脈と交渉力を活かせる商業組合との連携が有効。',
    difficulty: 3,
    category: 'water',
    weakness: 'water',
    successLogs: [
      '寄進台帳を押収し、聖堂魔術院の専横は沈静化した！',
      '商業組合の証言と共に不当な寄進を暴き、取り分が正常化した！',
      '市場に活気が戻り、ギルドへの依頼が再開された！',
    ],
    failureLogs: [
      '聖堂の結界に阻まれ、台帳を押収できなかった。',
      '警備の聖騎士に追い返され、専横は続いている。',
      '商いの証拠集めが足りず、交渉の材料を得られなかった。',
    ],
    ongoingLogs: [
      '大聖堂の裏手から寄進管理局へ潜入しています。',
      '商業組合の組合員と証拠の照合を進めています。',
      '不正な寄進の記録を押収するため、台帳庫を目指しています。',
    ],
  },
  explorers: {
    title: '領主衛兵隊の反撃依頼：無法な連盟を統制せよ',
    client: '領主衛兵隊',
    location: '冒険者連盟・自由市場',
    description:
      '冒険者連盟が自由を盾に依頼市場を荒らし、専横を振るい始めた。領主衛兵隊の依頼で無法な依頼仲介所を閉鎖し、秩序を取り戻せ。',
    hint: '規律ある陣形で制圧できる衛兵隊との連携が有効。',
    difficulty: 3,
    category: 'earth',
    weakness: 'earth',
    successLogs: [
      '無法な仲介所を閉鎖し、連盟の専横は沈静化した！',
      '領主衛兵隊の統制で依頼市場に秩序が戻り、評判が回復した！',
      '暴走した依頼争奪は収まり、ギルドへの依頼が再開された！',
    ],
    failureLogs: [
      '連盟の妨害に遭い、仲介所を閉鎖できなかった。',
      '群衆の乱入で統制が乱れ、専横は続いている。',
      '衛兵隊との連携が取れず、作戦を中止した。',
    ],
    ongoingLogs: [
      '自由市場の周辺で連盟の動きを警戒しています。',
      '衛兵隊と共に無法な仲介所への包囲網を狭めています。',
      '依頼争奪の現場を押さえるため、市場の中心へ向かっています。',
    ],
  },
  merchant: {
    title: '聖堂魔術院の反撃依頼：市場独占を打ち破れ',
    client: '聖堂魔術院',
    location: '商業組合・中央倉庫',
    description:
      '商業組合が物価と宿代を吊り上げ、市場を独占して専横を振るっている。聖堂魔術院の依頼で不当な備蓄倉庫を開放させ、均衡を取り戻せ。',
    hint: '聖なる加護と高い突破力を備えた聖堂との連携が有効。',
    difficulty: 3,
    category: 'light',
    weakness: 'light',
    successLogs: [
      '不当な備蓄倉庫を開放させ、商業組合の専横は沈静化した！',
      '聖堂魔術院の仲介で公正な価格協定が結ばれ、宿代が正常化した！',
      '市場に良心が戻り、ギルドへの依頼が再開された！',
    ],
    failureLogs: [
      '傭兵の警備に阻まれ、倉庫を開放できなかった。',
      '組合の買収工作に遭い、専横は続いている。',
      '交渉が決裂し、部隊は撤退を余儀なくされた。',
    ],
    ongoingLogs: [
      '中央倉庫の周辺で組合の警備体制を探っています。',
      '聖堂魔術院の使節と共に交渉の機会をうかがっています。',
      '不当な備蓄の証拠を押さえるため、倉庫内部へ向かっています。',
    ],
  },
};

const CRISIS_REWARDS: Record<
  number,
  { gold: number; prosperity: number; exp: number }
> = {
  2: { gold: 160, prosperity: 200, exp: 320 },
  3: { gold: 240, prosperity: 320, exp: 540 },
  4: { gold: 340, prosperity: 460, exp: 760 },
  5: { gold: 460, prosperity: 640, exp: 1100 },
};

export function getDominanceCrisisDifficulty(
  townLevel: number
): 1 | 2 | 3 | 4 | 5 {
  return Math.max(2, Math.min(5, townLevel + 1)) as 1 | 2 | 3 | 4 | 5;
}

export function createFactionCrisisQuest(
  dominantNpcId: NpcId,
  townLevel: number,
  week: number
): Quest {
  const template = CRISIS_TEMPLATES[dominantNpcId];
  const difficulty = getDominanceCrisisDifficulty(townLevel);
  const reward = CRISIS_REWARDS[difficulty] ?? CRISIS_REWARDS[3];
  const dominantMeta = NPC_META[dominantNpcId];
  const rivalNpcId = dominantMeta.rivalNpcId;
  const rivalMeta = NPC_META[rivalNpcId];
  const rivalFactionId = FACTION_META[metaFactionId(dominantNpcId)].rivalId;

  return {
    ...template,
    id: `crisis-${dominantNpcId}-w${week}`,
    difficulty,
    durationDays: 1,
    rewardGold: reward.gold,
    rewardProsperity: reward.prosperity,
    rewardExp: reward.exp,
    fatigueCost: 14 + difficulty * 4,
    isScenario: true,
    isFactionCrisis: true,
    isPersistent: true,
    isBoss: false,
    isFinalBoss: false,
    dominanceNpcId: dominantNpcId,
    factionId: rivalFactionId,
    scenarioKey: `crisis_${dominantNpcId}_w${week}`,
    scenarioStepLabel: `${rivalMeta.name}からの対勢力依頼`,
    client: template.client,
  };
}

function metaFactionId(npcId: NpcId): FactionId {
  return NPC_META[npcId].factionId;
}

export function getCrisisDominantName(npcId: NpcId): string {
  return NPC_META[npcId].name;
}

export function getRivalFactionIdForDominance(npcId: NpcId): FactionId {
  return FACTION_META[metaFactionId(npcId)].rivalId;
}

export function getDominanceFactionTrustDeltas(npcId: NpcId): {
  rivalFactionId: FactionId;
  dominantFactionId: FactionId;
  rivalDelta: number;
  dominantDelta: number;
} {
  const dominantFactionId = metaFactionId(npcId);
  const rivalFactionId = FACTION_META[dominantFactionId].rivalId;
  return {
    rivalFactionId,
    dominantFactionId,
    rivalDelta: 8,
    dominantDelta: -5,
  };
}
