import {
  AdventurerParty,
  ElementType,
  EquipmentSlot,
  FactionId,
  FactionStanding,
  FacilityId,
  GuildFacilities,
  Quest,
  SurveyRegionId,
  SurveyRegionState,
} from '../types/game';
import { getPartyEquipmentBonus } from './equipmentData';

// ============================================================
// Pillar 4: Guild Facilities & Materials
// ============================================================

export const OVERWORK_FATIGUE_THRESHOLD = 80;

export const INITIAL_GUILD_FACILITIES: GuildFacilities = {
  smithy: 0,
  armory: 0,
  training: 0,
  market: 0,
  infirmary: 0,
  tavern: 0,
  onsen: 0,
};

export const INITIAL_MATERIALS = 12;

export const MAX_FACILITY_LEVEL = 3;

export interface FacilityMeta {
  id: FacilityId;
  name: string;
  shortDesc: string;
  effectByLevel: [string, string, string, string];
  upgradeCosts: [
    { gold: number; materials: number },
    { gold: number; materials: number },
    { gold: number; materials: number },
  ];
}

export const FACILITY_ORDER: FacilityId[] = [
  'smithy',
  'armory',
  'training',
  'market',
  'infirmary',
  'tavern',
  'onsen',
];

export const FACILITY_META: Record<FacilityId, FacilityMeta> = {
  smithy: {
    id: 'smithy',
    name: '鍛冶工房',
    shortDesc: '武器・アクセサリの購入（商業組合と連動）',
    effectByLevel: [
      '未建設（購入機能ロック）',
      '武器・装飾の購入解放 / 解体資材 +1',
      '購入割引 +6% / 解体資材 +2',
      '購入割引 +12% / 解体資材 +3',
    ],
    upgradeCosts: [
      { gold: 140, materials: 8 },
      { gold: 320, materials: 18 },
      { gold: 650, materials: 34 },
    ],
  },
  armory: {
    id: 'armory',
    name: '板金工房',
    shortDesc: '防具（胴・籠手・脚・足）の購入（商業組合と連動）',
    effectByLevel: [
      '未建設（購入機能ロック）',
      '防具の購入解放 / 整備支援',
      '防具購入割引 +6%',
      '防具購入割引 +12%',
    ],
    upgradeCosts: [
      { gold: 140, materials: 8 },
      { gold: 320, materials: 18 },
      { gold: 650, materials: 34 },
    ],
  },
  training: {
    id: 'training',
    name: '訓練場',
    shortDesc: '資金で経験値を訓練・待機成長（領主衛兵隊と連動）',
    effectByLevel: [
      '未建設（有料訓練ロック）',
      '有料訓練解放 / 待機+8EXP・絆+2',
      '訓練効率UP / 待機+16EXP・絆+4',
      '訓練大幅UP / 待機+26EXP・絆+6',
    ],
    upgradeCosts: [
      { gold: 150, materials: 9 },
      { gold: 340, materials: 19 },
      { gold: 680, materials: 36 },
    ],
  },
  market: {
    id: 'market',
    name: '取得品市場',
    shortDesc: '資金で開拓資材を購入（冒険者連盟と連動）',
    effectByLevel: [
      '未建設（資材購入ロック）',
      '資材購入解放（週上限あり）',
      '単価 -10% / 週購入枠 +6',
      '単価 -20% / 週購入枠 +12',
    ],
    upgradeCosts: [
      { gold: 130, materials: 6 },
      { gold: 290, materials: 14 },
      { gold: 560, materials: 26 },
    ],
  },
  infirmary: {
    id: 'infirmary',
    name: '救護室',
    shortDesc: '治療費の軽減・休養回復強化（聖堂魔術院と連動）',
    effectByLevel: [
      '未建設（効果なし）',
      '治療費 -15% / 休養回復 +15 / 士気 +4',
      '治療費 -30% / 休養回復 +30 / 士気 +8',
      '治療費 -45% / 休養回復 +45 / 負傷自然回復+1週',
    ],
    upgradeCosts: [
      { gold: 120, materials: 7 },
      { gold: 280, materials: 15 },
      { gold: 580, materials: 28 },
    ],
  },
  tavern: {
    id: 'tavern',
    name: '酒場',
    shortDesc: '派遣・開拓による疲労上昇の軽減',
    effectByLevel: [
      '未建設（効果なし）',
      '疲労上昇 -15%',
      '疲労上昇 -30%',
      '疲労上昇 -45%',
    ],
    upgradeCosts: [
      { gold: 130, materials: 7 },
      { gold: 290, materials: 16 },
      { gold: 590, materials: 30 },
    ],
  },
  onsen: {
    id: 'onsen',
    name: '温泉',
    shortDesc: '待機休養の疲労回復を大幅強化（Lv.1で1週50%回復）',
    effectByLevel: [
      '未建設（効果なし · 通常35%回復）',
      '待機休養で1週50%回復',
      '待機休養で1週65%回復',
      '待機休養で1週80%回復',
    ],
    upgradeCosts: [
      { gold: 160, materials: 9 },
      { gold: 340, materials: 18 },
      { gold: 660, materials: 34 },
    ],
  },
};

export const SMITHY_SLOTS: EquipmentSlot[] = ['fire', 'light'];
export const ARMORY_SLOTS: EquipmentSlot[] = ['earth', 'water', 'dark', 'wind'];

export const FACILITY_FACTION_LINK: Partial<Record<FacilityId, FactionId>> = {
  smithy: 'merchants',
  armory: 'merchants',
  training: 'lords',
  market: 'explorers',
  infirmary: 'sanctuary',
};

export type FactionRank = 'hostile' | 'neutral' | 'friendly' | 'intimate';

export function getFactionRank(standing: number): FactionRank {
  if (standing >= 75) return 'intimate';
  if (standing >= 60) return 'friendly';
  if (standing >= 35) return 'neutral';
  return 'hostile';
}

export interface EquipmentShopPolicy {
  unlocked: boolean;
  lockedReason: string | null;
  maxTier: 1 | 2 | 3 | 4 | 5;
  discountRate: number;
  factionRank: FactionRank;
  standing: number;
  slots: EquipmentSlot[];
}

export function getEquipmentShopPolicy(
  facilityId: 'smithy' | 'armory',
  facilities: GuildFacilities,
  factions: FactionStanding,
  townLevel: number
): EquipmentShopPolicy {
  const lv = Math.max(0, facilities[facilityId] ?? 0);
  const standing = Math.round(factions.merchants ?? 50);
  const factionRank = getFactionRank(standing);
  const slots = facilityId === 'smithy' ? SMITHY_SLOTS : ARMORY_SLOTS;

  if (lv <= 0) {
    return {
      unlocked: false,
      lockedReason: '施設Lv.1の建設で利用可能になります',
      maxTier: 1,
      discountRate: 0,
      factionRank,
      standing,
      slots,
    };
  }
  if (factionRank === 'hostile') {
    return {
      unlocked: false,
      lockedReason: '商業組合の信用35（中立）以上で解放',
      maxTier: 1,
      discountRate: 0,
      factionRank,
      standing,
      slots,
    };
  }

  const clampedTown = Math.max(1, Math.min(5, Math.floor(townLevel)));
  const rankMaxTier =
    factionRank === 'intimate' ? 5 : factionRank === 'friendly' ? 3 : 2;
  const maxTier = Math.min(clampedTown, rankMaxTier) as 1 | 2 | 3 | 4 | 5;
  const rankDiscount =
    factionRank === 'intimate' ? 0.16 : factionRank === 'friendly' ? 0.08 : 0;
  const facilityDiscount = Math.max(0, lv - 1) * 0.06;
  return {
    unlocked: true,
    lockedReason: null,
    maxTier,
    discountRate: Math.min(0.4, rankDiscount + facilityDiscount),
    factionRank,
    standing,
    slots,
  };
}

export interface TrainingCourseOption {
  id: 'basic' | 'practical' | 'elite';
  label: string;
  requiredRank: Exclude<FactionRank, 'hostile'>;
  requiredStanding: number;
  unlocked: boolean;
  cost: number;
  expGain: number;
  bondGain: number;
}

export function getTrainingPolicy(
  facilities: GuildFacilities,
  factions: FactionStanding
): {
  unlocked: boolean;
  lockedReason: string | null;
  factionRank: FactionRank;
  standing: number;
  courses: TrainingCourseOption[];
} {
  const lv = Math.max(0, facilities.training ?? 0);
  const standing = Math.round(factions.lords ?? 50);
  const factionRank = getFactionRank(standing);
  const lvBonus = Math.max(0, lv - 1);

  const courses: TrainingCourseOption[] = [
    {
      id: 'basic',
      label: '基礎訓練',
      requiredRank: 'neutral',
      requiredStanding: 35,
      unlocked: lv >= 1 && standing >= 35,
      cost: 90,
      expGain: 45 + lvBonus * 15,
      bondGain: 2,
    },
    {
      id: 'practical',
      label: '実践訓練',
      requiredRank: 'friendly',
      requiredStanding: 60,
      unlocked: lv >= 1 && standing >= 60,
      cost: 180,
      expGain: 105 + lvBonus * 28,
      bondGain: 4,
    },
    {
      id: 'elite',
      label: '精鋭訓練',
      requiredRank: 'intimate',
      requiredStanding: 75,
      unlocked: lv >= 1 && standing >= 75,
      cost: Math.max(200, 300 - lvBonus * 20),
      expGain: 210 + lvBonus * 45,
      bondGain: 6,
    },
  ];

  if (lv <= 0) {
    return {
      unlocked: false,
      lockedReason: '訓練場Lv.1の建設で利用可能になります',
      factionRank,
      standing,
      courses,
    };
  }
  if (factionRank === 'hostile') {
    return {
      unlocked: false,
      lockedReason: '領主衛兵隊の信用35（中立）以上で解放',
      factionRank,
      standing,
      courses,
    };
  }
  return {
    unlocked: true,
    lockedReason: null,
    factionRank,
    standing,
    courses,
  };
}

export interface MarketLotOption {
  id: 'small' | 'medium' | 'large';
  label: string;
  materials: number;
  requiredRank: Exclude<FactionRank, 'hostile'>;
  requiredStanding: number;
  unlocked: boolean;
  cost: number;
}

export function getMarketPolicy(
  facilities: GuildFacilities,
  factions: FactionStanding,
  weeklyPurchased: number
): {
  unlocked: boolean;
  lockedReason: string | null;
  factionRank: FactionRank;
  standing: number;
  weeklyCap: number;
  remainingCap: number;
  discountRate: number;
  lots: MarketLotOption[];
} {
  const lv = Math.max(0, facilities.market ?? 0);
  const standing = Math.round(factions.explorers ?? 50);
  const factionRank = getFactionRank(standing);
  const discountRate = Math.min(0.3, Math.max(0, lv - 1) * 0.1);
  const baseCap =
    factionRank === 'intimate' ? 30 : factionRank === 'friendly' ? 18 : 9;
  const weeklyCap = lv >= 1 ? baseCap + Math.max(0, lv - 1) * 6 : 0;
  const remainingCap = Math.max(0, weeklyCap - Math.max(0, weeklyPurchased));

  const lots: MarketLotOption[] = [
    {
      id: 'small',
      label: '少量調達',
      materials: 3,
      requiredRank: 'neutral',
      requiredStanding: 35,
      unlocked: lv >= 1 && standing >= 35,
      cost: Math.max(15, Math.round(90 * (1 - discountRate))),
    },
    {
      id: 'medium',
      label: '中口調達',
      materials: 6,
      requiredRank: 'friendly',
      requiredStanding: 60,
      unlocked: lv >= 1 && standing >= 60,
      cost: Math.max(30, Math.round(150 * (1 - discountRate))),
    },
    {
      id: 'large',
      label: '大口調達',
      materials: 12,
      requiredRank: 'intimate',
      requiredStanding: 75,
      unlocked: lv >= 1 && standing >= 75,
      cost: Math.max(60, Math.round(240 * (1 - discountRate))),
    },
  ];

  if (lv <= 0) {
    return {
      unlocked: false,
      lockedReason: '取得品市場Lv.1の建設で利用可能になります',
      factionRank,
      standing,
      weeklyCap: 0,
      remainingCap: 0,
      discountRate,
      lots,
    };
  }
  if (factionRank === 'hostile') {
    return {
      unlocked: false,
      lockedReason: '冒険者連盟の信用35（中立）以上で解放',
      factionRank,
      standing,
      weeklyCap: 0,
      remainingCap: 0,
      discountRate,
      lots,
    };
  }
  return {
    unlocked: true,
    lockedReason: null,
    factionRank,
    standing,
    weeklyCap,
    remainingCap,
    discountRate,
    lots,
  };
}

export function getTavernFatigueMultiplier(
  facilities?: GuildFacilities | null
): number {
  const lv = Math.max(0, facilities?.tavern ?? 0);
  return Math.max(0.55, Number((1 - lv * 0.15).toFixed(2)));
}

export function getIdleFatigueRecovery(
  facilities?: GuildFacilities | null
): number {
  const onsenLv = Math.max(0, facilities?.onsen ?? 0);
  const base = onsenLv > 0 ? 50 + (onsenLv - 1) * 15 : 35;
  return base + Math.max(0, facilities?.infirmary ?? 0) * 15;
}

export const FATIGUE_FACILITY_IDS: FacilityId[] = [
  'infirmary',
  'tavern',
  'onsen',
];

export function canUpgradeAnyFatigueFacility(
  facilities: GuildFacilities | undefined | null,
  gold: number,
  materials: number
): boolean {
  return FATIGUE_FACILITY_IDS.some((id) => {
    const cost = getFacilityUpgradeCost(id, facilities?.[id] ?? 0);
    return cost !== null && gold >= cost.gold && materials >= cost.materials;
  });
}

export function getFacilityUpgradeCost(
  facilityId: FacilityId,
  currentLevel: number
): { gold: number; materials: number } | null {
  if (currentLevel >= MAX_FACILITY_LEVEL || currentLevel < 0) return null;
  return FACILITY_META[facilityId].upgradeCosts[currentLevel] ?? null;
}

export function getSupplyDiscountRate(
  facilities: GuildFacilities,
  factions: FactionStanding
): number {
  const smithyRate = Math.max(0, facilities.smithy ?? 0) * 0.12;
  const merchantTrust = factions.merchants ?? 50;
  const factionRate = merchantTrust >= 75 ? 0.12 : merchantTrust >= 60 ? 0.06 : 0;
  return Math.min(0.5, smithyRate + factionRate);
}

export function getHealDiscountRate(
  facilities: GuildFacilities,
  factions: FactionStanding
): number {
  const infRate = Math.max(0, facilities.infirmary ?? 0) * 0.15;
  const sancTrust = factions.sanctuary ?? 50;
  const factionRate = sancTrust >= 75 ? 0.12 : sancTrust >= 60 ? 0.06 : 0;
  return Math.min(0.55, infRate + factionRate);
}

export function getSwapDiscountRate(_facilities?: GuildFacilities): number {
  return 0;
}

// ============================================================
// Pillar 5: Factions & Diplomacy
// ============================================================

export const FACTION_ORDER: FactionId[] = [
  'merchants',
  'lords',
  'sanctuary',
  'explorers',
];

export const INITIAL_FACTION_STANDING: FactionStanding = {
  merchants: 50,
  lords: 50,
  sanctuary: 50,
  explorers: 50,
};

export interface FactionMeta {
  id: FactionId;
  name: string;
  rivalId: FactionId;
  primaryElements: ElementType[];
  perkSummary: string;
  lowPenaltySummary: string;
}

export const FACTION_META: Record<FactionId, FactionMeta> = {
  merchants: {
    id: 'merchants',
    name: '商業組合',
    rivalId: 'lords',
    primaryElements: ['water', 'wind'],
    perkSummary: '鍛冶/板金工房の段階解放（中立→友好→親密）· 報酬金+8〜15%',
    lowPenaltySummary: '信用35未満: 鍛冶/板金ロック · 維持費+15G/週',
  },
  lords: {
    id: 'lords',
    name: '領主衛兵隊',
    rivalId: 'merchants',
    primaryElements: ['earth', 'fire'],
    perkSummary: '訓練場メニューの段階解放 · 脅威上昇緩和・ボス支援(+4%)',
    lowPenaltySummary: '信用35未満: 有料訓練ロック · 維持費+20G/週',
  },
  sanctuary: {
    id: 'sanctuary',
    name: '聖堂魔術院',
    rivalId: 'explorers',
    primaryElements: ['light', 'dark'],
    perkSummary: '救護室と連動し治療費割引・士気/負傷保護を強化',
    lowPenaltySummary: '信用30未満: 疲労蓄積+3・治療費割増',
  },
  explorers: {
    id: 'explorers',
    name: '冒険者連盟',
    rivalId: 'sanctuary',
    primaryElements: ['wind', 'fire'],
    perkSummary: '取得品市場の資材購入枠・割引を段階解放 · EXP+12%',
    lowPenaltySummary: '信用35未満: 取得品市場ロック · EXP-10%',
  },
};

export function getFactionTierLabel(standing: number): {
  label: string;
  tone: 'high' | 'mid' | 'low';
} {
  if (standing >= 75) return { label: '親密', tone: 'high' };
  if (standing >= 60) return { label: '友好', tone: 'high' };
  if (standing >= 35) return { label: '中立', tone: 'mid' };
  return { label: '警戒', tone: 'low' };
}

export function getQuestFaction(quest: Quest): FactionId {
  if (quest.factionId) return quest.factionId;
  if (quest.isTrouble) return 'lords';
  switch (quest.category) {
    case 'water':
      return 'merchants';
    case 'wind':
      return quest.difficulty >= 3 ? 'explorers' : 'merchants';
    case 'earth':
      return 'lords';
    case 'fire':
      return quest.difficulty >= 3 ? 'lords' : 'explorers';
    case 'light':
    case 'dark':
      return 'sanctuary';
  }
}

export function getFactionAidCost(standing: number): number {
  return standing < 35 ? 60 : 90;
}

// ============================================================
// Pillar 6: Surrounding Survey Map
// ============================================================

export interface SurveyRegionMeta {
  id: SurveyRegionId;
  name: string;
  subtitle: string;
  unlockTownLevel: number;
  recommendedLevel: number;
  elements: [ElementType, ElementType];
  baseMaterialsYield: number;
  baseGoldYield: number;
  baseProgressPerDay: number;
  bossBonusNote: string;
}

export const SURVEY_REGION_ORDER: SurveyRegionId[] = [
  'old_highway',
  'mist_woods',
  'iron_quarry',
  'sunken_ruins',
  'ashen_ridge',
];

export const SURVEY_REGION_META: Record<SurveyRegionId, SurveyRegionMeta> = {
  old_highway: {
    id: 'old_highway',
    name: '旧街道と崩れ関所',
    subtitle: '商隊の安全確保と石材・鉄屑の回収',
    unlockTownLevel: 1,
    recommendedLevel: 1,
    elements: ['fire', 'wind'],
    baseMaterialsYield: 5,
    baseGoldYield: 35,
    baseProgressPerDay: 34,
    bossBonusNote: '開拓完了で序盤ボス戦の成功率 +4%',
  },
  mist_woods: {
    id: 'mist_woods',
    name: '霧深い古森の辺縁',
    subtitle: '薬草・木材の採取と魔獣の縄張り特定',
    unlockTownLevel: 1,
    recommendedLevel: 2,
    elements: ['water', 'wind'],
    baseMaterialsYield: 6,
    baseGoldYield: 30,
    baseProgressPerDay: 30,
    bossBonusNote: '開拓完了で脅威度上昇緩和・ボス戦 +4%',
  },
  iron_quarry: {
    id: 'iron_quarry',
    name: '捨てられた古鉱山跡',
    subtitle: '良質な鍛冶鉱石と施設資材の採掘拠点',
    unlockTownLevel: 2,
    recommendedLevel: 3,
    elements: ['earth', 'fire'],
    baseMaterialsYield: 9,
    baseGoldYield: 45,
    baseProgressPerDay: 26,
    bossBonusNote: '開拓完了で第3章以降のボス戦 +5%',
  },
  sunken_ruins: {
    id: 'sunken_ruins',
    name: '水没遺構の回廊',
    subtitle: '古代魔導部品と希少装備の手掛かり探索',
    unlockTownLevel: 2,
    recommendedLevel: 4,
    elements: ['water', 'light'],
    baseMaterialsYield: 8,
    baseGoldYield: 65,
    baseProgressPerDay: 24,
    bossBonusNote: '開拓完了で第4章ボス戦の弱点看破 +5%',
  },
  ashen_ridge: {
    id: 'ashen_ridge',
    name: '灰燼の断崖域',
    subtitle: '災厄の震源地に迫る最前線偵察',
    unlockTownLevel: 3,
    recommendedLevel: 5,
    elements: ['dark', 'light'],
    baseMaterialsYield: 11,
    baseGoldYield: 85,
    baseProgressPerDay: 20,
    bossBonusNote: '開拓完了で最終決戦への総力戦ボーナス +7%',
  },
};

export function createInitialSurveyRegions(): SurveyRegionState[] {
  return SURVEY_REGION_ORDER.map((id) => ({
    id,
    progress: 0,
    dangerAlert: 10,
    completedCount: 0,
  }));
}

export function getSurveyIntelBossBonusPct(
  surveyRegions: SurveyRegionState[],
  _facilities?: GuildFacilities
): number {
  let bonus = 0;
  for (const r of surveyRegions) {
    if (r.completedCount > 0 || r.progress >= 100) {
      if (r.id === 'ashen_ridge') bonus += 7;
      else if (r.id === 'iron_quarry' || r.id === 'sunken_ruins') bonus += 5;
      else bonus += 4;
    }
  }
  return Math.min(25, bonus);
}

// ============================================================
// Pillar 7: Party Fatigue, Morale & Bond
// ============================================================

export function getQuestFatigueCost(quest: Quest): number {
  if (typeof quest.fatigueCost === 'number') return quest.fatigueCost;
  const base = 10 + quest.difficulty * 4;
  return quest.isBoss ? 32 : base + (quest.durationDays - 1) * 6;
}

export const INITIAL_PARTY_SATISFACTION = 70;
export const NEW_BELOW_STANDARD_CAP = 2;

export function getReputationStandardDifficulty(
  reputation: number
): 1 | 2 | 3 | 4 | 5 {
  if (reputation >= 80) return 5;
  if (reputation >= 60) return 4;
  if (reputation >= 45) return 3;
  if (reputation >= 35) return 2;
  return 1;
}

export function getBondRank(bondLevel: number): 0 | 1 | 2 | 3 | 4 {
  const b = Math.max(0, Math.min(100, bondLevel));
  if (b >= 90) return 4;
  if (b >= 65) return 3;
  if (b >= 40) return 2;
  if (b >= 20) return 1;
  return 0;
}

export function getBondDissatisfactionMitigationPct(bondLevel: number): number {
  const rank = getBondRank(bondLevel);
  if (rank === 4) return 70;
  if (rank === 3) return 50;
  if (rank === 2) return 30;
  if (rank === 1) return 15;
  return 0;
}

export function mitigateDissatisfaction(
  rawDelta: number,
  bondLevel: number
): number {
  if (rawDelta >= 0) return rawDelta;
  const mitigation = getBondDissatisfactionMitigationPct(bondLevel) / 100;
  if (mitigation <= 0) return rawDelta;
  const mitigated = Math.round(rawDelta * (1 - mitigation));
  return Math.min(-1, mitigated);
}

export function getSatisfactionDepartureChance(satisfaction: number): number {
  const s = Math.max(0, Math.min(100, satisfaction));
  if (s >= 40) return 0;
  if (s <= 0) return 1;
  if (s >= 30) return (8 + (40 - s) * 1.2) / 100; // ~9%–20%
  if (s >= 20) return (25 + (30 - s) * 2) / 100; // ~27%–45%
  return Math.min(0.96, (60 + (20 - s) * 2) / 100); // ~62%–96%
}

export function getSatisfactionMeta(satisfaction: number): {
  label: string;
  tone: 'high' | 'mid' | 'warn' | 'danger';
  departureChancePct: number;
} {
  const s = Math.max(0, Math.min(100, Math.round(satisfaction)));
  const departureChancePct = Math.round(getSatisfactionDepartureChance(s) * 100);
  if (s <= 0) {
    return { label: '離脱確定', tone: 'danger', departureChancePct: 100 };
  }
  if (s < 20) {
    return { label: '離脱寸前', tone: 'danger', departureChancePct };
  }
  if (s < 40) {
    return { label: '不満', tone: 'warn', departureChancePct };
  }
  if (s < 55) {
    return { label: 'やや不満', tone: 'mid', departureChancePct: 0 };
  }
  if (s >= 75) {
    return { label: '満足', tone: 'high', departureChancePct: 0 };
  }
  return { label: '普通', tone: 'mid', departureChancePct: 0 };
}

export function estimateMissionSatisfactionDelta(
  quests: Quest[],
  partyLevel: number,
  bondLevel = 0
): number {
  let delta = 0;
  for (const q of quests) {
    const diff = q.difficulty - partyLevel;
    let qDelta = 0;
    if (partyLevel >= 5 && q.difficulty >= 5) {
      qDelta = 0;
    } else if (diff >= 1) {
      qDelta = 9;
    } else if (diff === 0) {
      qDelta = 5;
    } else if (diff === -1) {
      qDelta = -4;
    } else {
      qDelta = -10;
    }

    if (q.isTrouble && diff <= -1 && !(partyLevel >= 5 && q.difficulty >= 5)) {
      qDelta -= 3;
    }

    delta += qDelta < 0 ? mitigateDissatisfaction(qDelta, bondLevel) : qDelta;
  }
  return Math.max(-26, Math.min(20, delta));
}

export function getPartyConditionModifiers(party: AdventurerParty): {
  fatigue: number;
  morale: number;
  bondLevel: number;
  satisfaction: number;
  satisfactionLabel: string;
  satisfactionTone: 'high' | 'mid' | 'warn' | 'danger';
  departureChancePct: number;
  dissatisfactionMitigationPct: number;
  bondRank: 0 | 1 | 2 | 3 | 4;
  fatigueStatusLabel: string;
  moraleStatusLabel: string;
  fatiguePenaltyPct: number;
  moraleBonusPct: number;
  bondBonusPct: number;
  netSuccessModifierPct: number;
  expMultiplier: number;
  extraInjuryDays: number;
} {
  const fatigue = Math.max(0, Math.min(100, party.fatigue ?? 0));
  const morale = Math.max(0, Math.min(100, party.morale ?? 65));
  const bondLevel = Math.max(0, Math.min(100, party.bondLevel ?? 15));
  const satisfaction = Math.max(
    0,
    Math.min(100, party.satisfaction ?? INITIAL_PARTY_SATISFACTION)
  );
  const satMeta = getSatisfactionMeta(satisfaction);
  const bondRank = getBondRank(bondLevel);
  const dissatisfactionMitigationPct =
    getBondDissatisfactionMitigationPct(bondLevel);

  let fatiguePenaltyPct = 0;
  let fatigueStatusLabel = '快調';
  let extraInjuryDays = 0;
  if (fatigue >= OVERWORK_FATIGUE_THRESHOLD) {
    fatiguePenaltyPct = 24;
    fatigueStatusLabel = '過労';
    extraInjuryDays = 1;
  } else if (fatigue >= 60) {
    fatiguePenaltyPct = 12;
    fatigueStatusLabel = '疲労';
  } else if (fatigue >= 35) {
    fatiguePenaltyPct = 4;
    fatigueStatusLabel = 'やや疲れ';
  }

  let moraleBonusPct = 0;
  let moraleStatusLabel = '普通';
  let expMultFromMorale = 1;
  if (morale >= 80) {
    moraleBonusPct = 6;
    moraleStatusLabel = '高揚';
    expMultFromMorale = 1.15;
  } else if (morale >= 55) {
    moraleBonusPct = 2;
    moraleStatusLabel = '良好';
  } else if (morale <= 25) {
    moraleBonusPct = -8;
    moraleStatusLabel = '低迷';
    expMultFromMorale = 0.85;
  }

  const keepsakeCount = getPartyEquipmentBonus(party).keepsakeCount;
  const keepsakeResonance = bondRank >= 2 && keepsakeCount > 0 ? 3 : 0;
  const bondBonusPct = bondRank * 2 + keepsakeResonance;
  const netSuccessModifierPct = moraleBonusPct + bondBonusPct - fatiguePenaltyPct;
  const expMultiplier = Number(
    (expMultFromMorale * (1 + bondRank * 0.05)).toFixed(2)
  );

  return {
    fatigue,
    morale,
    bondLevel,
    satisfaction,
    satisfactionLabel: satMeta.label,
    satisfactionTone: satMeta.tone,
    departureChancePct: satMeta.departureChancePct,
    dissatisfactionMitigationPct,
    bondRank,
    fatigueStatusLabel,
    moraleStatusLabel,
    fatiguePenaltyPct,
    moraleBonusPct,
    bondBonusPct,
    netSuccessModifierPct,
    expMultiplier,
    extraInjuryDays,
  };
}
