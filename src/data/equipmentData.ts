import {
  ElementType,
  EquipmentItem,
  EquipmentSlot,
  PartyMember,
  AdventurerParty,
} from '../types/game';

export type EquipmentStyle = 'martial' | 'caster';

export interface EquipmentSlotMeta {
  slot: EquipmentSlot;
  attributeLabel: string;
  slotLabel: string;
  shortLabel: string;
}

export const EQUIPMENT_SLOT_ORDER: EquipmentSlot[] = [
  'fire',
  'water',
  'wind',
  'earth',
  'light',
  'dark',
];

export const EQUIPMENT_SLOT_META: Record<EquipmentSlot, EquipmentSlotMeta> = {
  fire: {
    slot: 'fire',
    attributeLabel: '火',
    slotLabel: '武器',
    shortLabel: '武器（火）',
  },
  earth: {
    slot: 'earth',
    attributeLabel: '土',
    slotLabel: '胴装備',
    shortLabel: '胴装備（土）',
  },
  water: {
    slot: 'water',
    attributeLabel: '水',
    slotLabel: '籠手',
    shortLabel: '籠手（水）',
  },
  wind: {
    slot: 'wind',
    attributeLabel: '風',
    slotLabel: '足装備',
    shortLabel: '足装備（風）',
  },
  light: {
    slot: 'light',
    attributeLabel: '光',
    slotLabel: 'アクセサリ',
    shortLabel: 'アクセサリ（光）',
  },
  dark: {
    slot: 'dark',
    attributeLabel: '闇',
    slotLabel: '脚装備',
    shortLabel: '脚装備（闇）',
  },
};

export const CASTER_EQUIPMENT_SLOT_META: Record<EquipmentSlot, EquipmentSlotMeta> = {
  fire: {
    slot: 'fire',
    attributeLabel: '火',
    slotLabel: '杖・魔具',
    shortLabel: '杖・魔具（火）',
  },
  earth: {
    slot: 'earth',
    attributeLabel: '土',
    slotLabel: '法衣・ローブ',
    shortLabel: '法衣・ローブ（土）',
  },
  water: {
    slot: 'water',
    attributeLabel: '水',
    slotLabel: '術手・腕輪',
    shortLabel: '術手・腕輪（水）',
  },
  wind: {
    slot: 'wind',
    attributeLabel: '風',
    slotLabel: '履物',
    shortLabel: '履物（風）',
  },
  light: {
    slot: 'light',
    attributeLabel: '光',
    slotLabel: '聖印・護符',
    shortLabel: '聖印・護符（光）',
  },
  dark: {
    slot: 'dark',
    attributeLabel: '闇',
    slotLabel: '脚衣・袴',
    shortLabel: '脚衣・袴（闇）',
  },
};

export function getEquipmentStyleForRole(roleTitle?: string | null): EquipmentStyle {
  if (!roleTitle) return 'martial';
  if (/魔法剣/.test(roleTitle)) return 'martial';
  if (/魔導|術師|術|治癒|聖職|僧|祓|導師|賢者|学者|精霊/.test(roleTitle)) {
    return 'caster';
  }
  return 'martial';
}

export function getEquipmentSlotMeta(
  slot: EquipmentSlot,
  style: EquipmentStyle = 'martial'
): EquipmentSlotMeta {
  return style === 'caster'
    ? CASTER_EQUIPMENT_SLOT_META[slot]
    : EQUIPMENT_SLOT_META[slot];
}

export const QUEST_EQUIPMENT_DROP_CHANCE = 0.3;

export const GUILD_SUPPLY_TIER_CONFIG: Record<
  1 | 2 | 3 | 4 | 5,
  { cost: number; power: number; tierLabel: string }
> = {
  1: { cost: 140, power: 12, tierLabel: '開拓村支給品' },
  2: { cost: 320, power: 26, tierLabel: '宿場町支給品' },
  3: { cost: 620, power: 56, tierLabel: '拠点都市支給品' },
  4: { cost: 1000, power: 116, tierLabel: '要塞都市支給品' },
  5: { cost: 1650, power: 240, tierLabel: '王都級特注品' },
};

const GUILD_SUPPLY_NAMES: Record<EquipmentSlot, [string, string, string, string, string]> = {
  fire: [
    'ギルド制式・鉄剣',
    '鍛鋼の戦刃',
    '紅鉄の業物',
    '獅子の大剣',
    '星鉄の王剣',
  ],
  earth: [
    'ギルド制式・革胸甲',
    '鋲打ち鎖帷子',
    '堅牢な板金胴',
    '城塞重騎士の胸鎧',
    'アダマンタイト胴鎧',
  ],
  water: [
    'ギルド制式・皮籠手',
    '青鉄の籠手',
    '精妙な細工籠手',
    '銀波の魔導籠手',
    '賢者御用達の霊銀籠手',
  ],
  wind: [
    'ギルド制式・旅靴',
    '軽量疾風ブーツ',
    '森渡りの羽靴',
    '銀翼の戦靴',
    '天翔ける風精の具足',
  ],
  light: [
    'ギルド制式・真鍮の護符',
    '清浄なる銀鎖',
    '聖堂祝別のロザリオ',
    '暁光の輝石ブローチ',
    '王冠紋の大聖印',
  ],
  dark: [
    'ギルド制式・布脚絆',
    '夜色の忍び脚甲',
    '黒革の補強脛当て',
    '影縫いの鎖脚絆',
    '冥銀の密偵具足',
  ],
};

const GUILD_SUPPLY_NAMES_CASTER: Record<
  EquipmentSlot,
  [string, string, string, string, string]
> = {
  fire: [
    'ギルド制式・魔樫の杖',
    '銅環の術杖',
    '紅晶の導杖',
    '獅紋の大魔杖',
    '星鉄の賢者杖',
  ],
  earth: [
    'ギルド制式・旅法衣',
    '防魔の厚織ローブ',
    '堅牢な結界法衣',
    '城塞司祭の重法衣',
    '星織の大賢者衣',
  ],
  water: [
    'ギルド制式・布術手',
    '青玉の導き腕輪',
    '精妙な刻紋術手',
    '銀波の魔導腕輪',
    '賢者御用達の霊銀術手',
  ],
  wind: [
    'ギルド制式・旅履',
    '軽量風の法履',
    '森渡りの羽履',
    '銀翼の術師履',
    '天翔ける風精の聖履',
  ],
  light: [
    'ギルド制式・真鍮の聖印',
    '清浄なる銀聖印',
    '聖堂祝別のロザリオ',
    '暁光の輝石聖印',
    '王冠紋の大聖印',
  ],
  dark: [
    'ギルド制式・法袴',
    '夜色の隠れ脚衣',
    '黒織の補強法袴',
    '影縫いの結界袴',
    '冥銀糸の密術袴',
  ],
};

const QUEST_DROP_CATALOG: Record<
  EquipmentSlot,
  Record<1 | 2 | 3 | 4 | 5, { name: string; power: number }>
> = {
  fire: {
    1: { name: '焼け焦げない銅剣', power: 10 },
    2: { name: '赤岩鍛冶の烈火刀', power: 22 },
    3: { name: '砂蠍砕きの炎槍', power: 48 },
    4: { name: 'イフリート結晶の紅蓮剣', power: 100 },
    5: { name: '星落ちの破邪聖剣', power: 210 },
  },
  earth: {
    1: { name: '厚革の開拓胸当て', power: 10 },
    2: { name: '鉄鉱山の手打ち胸甲', power: 22 },
    3: { name: '岩巨人の鱗胴鎧', power: 48 },
    4: { name: '白銀鉱脈の重板金鎧', power: 100 },
    5: { name: '不落城塞の守護聖鎧', power: 210 },
  },
  water: {
    1: { name: '潮風の細工皮手袋', power: 10 },
    2: { name: '霧沼探しの防水籠手', power: 22 },
    3: { name: '古代迷宮の絡繰籠手', power: 48 },
    4: { name: '蒼氷結晶の術師籠手', power: 100 },
    5: { name: '世界樹露の叡智籠手', power: 210 },
  },
  wind: {
    1: { name: '峠越えの軽革靴', power: 10 },
    2: { name: '風見丘の狩人ブーツ', power: 22 },
    3: { name: '怪鳥羽根の跳躍具足', power: 48 },
    4: { name: '嵐切りの翼靴', power: 100 },
    5: { name: '雲海踏破の神風ブーツ', power: 210 },
  },
  light: {
    1: { name: '祈りの木彫り護符', power: 10 },
    2: { name: '巡礼者の銀ブローチ', power: 22 },
    3: { name: '白聖堂の祝福指輪', power: 48 },
    4: { name: '黎明の聖光首飾り', power: 100 },
    5: { name: '天啓の審判聖印', power: 210 },
  },
  dark: {
    1: { name: '裏路地の革脚絆', power: 10 },
    2: { name: '密偵用の音消し脛当て', power: 22 },
    3: { name: '夜霧の隠密脚甲', power: 48 },
    4: { name: '黒羽の影踏脚絆', power: 100 },
    5: { name: '深淵渡りの宵闇具足', power: 210 },
  },
};

const QUEST_DROP_CATALOG_CASTER: Record<
  EquipmentSlot,
  Record<1 | 2 | 3 | 4 | 5, { name: string; power: number }>
> = {
  fire: {
    1: { name: '煤払いの灰杖', power: 10 },
    2: { name: '赤石の炎導杖', power: 22 },
    3: { name: '砂蠍の焔宝杖', power: 48 },
    4: { name: '紅蓮結晶の法杖', power: 100 },
    5: { name: '星落ちの破邪聖杖', power: 210 },
  },
  earth: {
    1: { name: '厚織の開拓法衣', power: 10 },
    2: { name: '山苔染めの術衣', power: 22 },
    3: { name: '岩霊紋の守法衣', power: 48 },
    4: { name: '白銀糸の重聖衣', power: 100 },
    5: { name: '不落結界の守護聖衣', power: 210 },
  },
  water: {
    1: { name: '潮風の細工腕輪', power: 10 },
    2: { name: '霧沼の防水術手', power: 22 },
    3: { name: '古代迷宮の刻紋腕輪', power: 48 },
    4: { name: '蒼氷結晶の術師腕輪', power: 100 },
    5: { name: '世界樹露の叡智術手', power: 210 },
  },
  wind: {
    1: { name: '峠越えの軽布履', power: 10 },
    2: { name: '風見丘の巡礼履', power: 22 },
    3: { name: '怪鳥羽根の跳躍履', power: 48 },
    4: { name: '嵐切りの翼履', power: 100 },
    5: { name: '雲海踏破の神風履', power: 210 },
  },
  light: {
    1: { name: '祈りの白木聖印', power: 10 },
    2: { name: '巡礼者の銀ロザリオ', power: 22 },
    3: { name: '白聖堂の祝福聖印', power: 48 },
    4: { name: '黎明の聖光首飾り', power: 100 },
    5: { name: '天啓の審判聖印', power: 210 },
  },
  dark: {
    1: { name: '裏路地の黒脚衣', power: 10 },
    2: { name: '密偵用の静音法袴', power: 22 },
    3: { name: '夜霧の結界脚衣', power: 48 },
    4: { name: '黒羽の影踏法袴', power: 100 },
    5: { name: '深淵渡りの宵闇袴', power: 210 },
  },
};

const KEEPSAKE_POOL: Record<
  EquipmentSlot,
  Array<{ name: string; flavor: string; power: number }>
> = {
  fire: [
    {
      name: '亡き師匠の古びた鉄剣',
      flavor: '剣を握る意味を教えてくれた師の形見。刃こぼれすら誇りであり、絶対に手放さない。',
      power: 13,
    },
    {
      name: '父が鍛えた赤銅の小太刀',
      flavor: '旅立ちの朝に父から託された一振り。思い出が宿るため更新できない。',
      power: 12,
    },
  ],
  earth: [
    {
      name: '故郷の自警団胸当て',
      flavor: '仲間たちと傷を刻み合った革胴。ボロボロでも守るべき記憶が詰まっている。',
      power: 13,
    },
    {
      name: '妹が縫い直した旅外套',
      flavor: '裏地に家族の刺繍が入った胴衣。どれほど上等な鎧より大切にしている。',
      power: 12,
    },
  ],
  water: [
    {
      name: '初任務で揃えた革籠手',
      flavor: '初めて稼いだ報酬で買った手馴染みの籠手。思い出の品としてずっと身につけている。',
      power: 12,
    },
    {
      name: '恩人の名入り銀留め籠手',
      flavor: '命を救われた恩人から譲り受けた籠手。他の品には替えないと決めている。',
      power: 14,
    },
  ],
  wind: [
    {
      name: '相棒と色違いの旅靴',
      flavor: '昔ともに旅をした相棒と揃えた革靴。すり減った靴底を直しながら履き続けている。',
      power: 12,
    },
    {
      name: '母が編んだ風除け靴',
      flavor: 'どんな悪路でも無事に戻るよう願いが込められた靴。',
      power: 13,
    },
  ],
  light: [
    {
      name: '幼馴染と分け合った銀ロケット',
      flavor: '再会の約束を交わした思い出の首飾り。何より大切な宝物。',
      power: 14,
    },
    {
      name: '故郷の小さな教会のお守り',
      flavor: '旅立つ日に村の皆が持たせてくれた護符。',
      power: 12,
    },
  ],
  dark: [
    {
      name: '古参団長から継いだ黒脚絆',
      flavor: '解散した旧小隊の証として譲られた脚装備。誓いの品として更新しない。',
      power: 13,
    },
    {
      name: '恩師の仕立てた忍び脛当て',
      flavor: '静かに生き延びろと贈られた特製の脚絆。思い入れが深く替えない。',
      power: 12,
    },
  ],
};

const KEEPSAKE_POOL_CASTER: Record<
  EquipmentSlot,
  Array<{ name: string; flavor: string; power: number }>
> = {
  fire: [
    {
      name: '亡き師から継いだ樫杖',
      flavor: '術と祈りの礎を教えてくれた師の形見。擦れた握り跡すら誇りで、手放せない。',
      power: 13,
    },
    {
      name: '母が彫った祈りの小杖',
      flavor: '旅立ちの朝に託された小さな杖。思い出が宿るため更新できない。',
      power: 12,
    },
  ],
  earth: [
    {
      name: '故郷の修道院の古法衣',
      flavor: '学び舎で長く袖を通した思い出の法衣。色褪せても大切な誓いが込められている。',
      power: 13,
    },
    {
      name: '妹が縫い直した星織衣',
      flavor: '裏地に家族の刺繍が入った旅ローブ。どれほど上等な聖衣より大切にしている。',
      power: 12,
    },
  ],
  water: [
    {
      name: '初任務で揃えた布術手',
      flavor: '初めての報酬で買った手馴染みの術手袋。思い出の品として身につけている。',
      power: 12,
    },
    {
      name: '恩人の名入り銀腕輪',
      flavor: '命を救われた恩人から譲り受けた魔導腕輪。他の品には替えないと決めている。',
      power: 14,
    },
  ],
  wind: [
    {
      name: '相棒と色違いの布履',
      flavor: '昔ともに旅をした相棒と揃えた履物。傷んだ紐を直しながら履き続けている。',
      power: 12,
    },
    {
      name: '母が編んだ風除け履',
      flavor: 'どんな悪路でも無事に戻るよう願いが込められた布履。',
      power: 13,
    },
  ],
  light: [
    {
      name: '幼馴染と分け合った祈りの銀印',
      flavor: '再会の約束を交わした小さな聖印。何より大切な宝物。',
      power: 14,
    },
    {
      name: '故郷の小さな教会の聖札',
      flavor: '旅立つ日に村の皆が持たせてくれた護符。',
      power: 12,
    },
  ],
  dark: [
    {
      name: '古参司祭から継いだ黒法袴',
      flavor: '解散した旧祈祷団の証として譲られた脚衣。誓いの品として更新しない。',
      power: 13,
    },
    {
      name: '恩師の仕立てた祈祷脚衣',
      flavor: '静かに身を護れと贈られた特製の脚衣。思い入れが深く替えない。',
      power: 12,
    },
  ],
};

const STARTER_ITEM_NAMES: Record<EquipmentSlot, string> = {
  fire: '使い込まれた鉄剣',
  earth: '継ぎ接ぎの革胴',
  water: '粗布の作業籠手',
  wind: '履き慣れた旅靴',
  light: '木彫りの無銘護符',
  dark: '簡素な革脚絆',
};

const STARTER_ITEM_NAMES_CASTER: Record<EquipmentSlot, string> = {
  fire: '使い込まれた樫の杖',
  earth: '継ぎ接ぎの布ローブ',
  water: '粗布の術手袋',
  wind: '履き慣れた布履',
  light: '木彫りの祈祷護符',
  dark: '簡素な布脚衣',
};

const MEMBER_FIRST_NAMES = [
  'アレン',
  'セリア',
  'ガルド',
  'リナ',
  'カイン',
  'ミレイ',
  'バルド',
  'ノア',
  'フェリス',
  'レオ',
  'ティナ',
  'ダリオ',
  'エレナ',
  'ハンス',
  'ソフィア',
  'ユアン',
  'クララ',
  'ロイド',
  'マルス',
  'エマ',
  'トーマ',
  'イリス',
  'ジェイド',
  'ニコル',
];

export const MAX_MEMBER_NAME_LENGTH = 10;

const HERO_MEMBER_NAMES = ['ルーク（勇者候補）', 'アグネス', 'セドリック', 'ミリア'];
const HERO_LEADER_NAME_BY_GENDER = {
  male: 'ルーク（勇者候補）',
  female: 'エルナ（勇者候補）',
} as const;

export function getGuildSupplyCost(townLevel: number): number {
  const tier = Math.max(1, Math.min(5, Math.floor(townLevel))) as 1 | 2 | 3 | 4 | 5;
  return GUILD_SUPPLY_TIER_CONFIG[tier].cost;
}

export function buildGuildSupplyItem(
  slot: EquipmentSlot,
  townLevel: number,
  style: EquipmentStyle = 'martial'
): EquipmentItem {
  const tier = Math.max(1, Math.min(5, Math.floor(townLevel))) as 1 | 2 | 3 | 4 | 5;
  const cfg = GUILD_SUPPLY_TIER_CONFIG[tier];
  const table = style === 'caster' ? GUILD_SUPPLY_NAMES_CASTER : GUILD_SUPPLY_NAMES;
  const slotMeta = getEquipmentSlotMeta(slot, style);
  const name = table[slot][tier - 1];
  return {
    id: `eq-guild-${style}-${slot}-t${tier}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
    name,
    slot,
    power: cfg.power,
    tier,
    source: 'guild',
    flavor:
      style === 'caster'
        ? `${cfg.tierLabel}として聖衣店から仕立てられた${slotMeta.slotLabel}。`
        : `${cfg.tierLabel}としてギルドから支給された${slotMeta.slotLabel}。`,
  };
}

export function getMerchantCustomOrderBonus(townLevel: number): number {
  const tier = Math.max(1, Math.min(5, Math.floor(townLevel))) as 1 | 2 | 3 | 4 | 5;
  const cfg = GUILD_SUPPLY_TIER_CONFIG[tier];
  return Math.max(8, Math.round(cfg.power * 0.25));
}

export function buildMerchantCustomOrderItem(
  slot: EquipmentSlot,
  townLevel: number,
  style: EquipmentStyle = 'martial'
): EquipmentItem {
  const tier = Math.max(1, Math.min(5, Math.floor(townLevel))) as 1 | 2 | 3 | 4 | 5;
  const cfg = GUILD_SUPPLY_TIER_CONFIG[tier];
  const bonus = getMerchantCustomOrderBonus(tier);
  const table = style === 'caster' ? GUILD_SUPPLY_NAMES_CASTER : GUILD_SUPPLY_NAMES;
  const slotMeta = getEquipmentSlotMeta(slot, style);
  const baseName = table[slot][tier - 1];
  return {
    id: `eq-custom-merchant-${style}-${slot}-t${tier}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
    name: `組合特注・${baseName}`,
    slot,
    power: cfg.power + bonus,
    tier,
    isCustomOrder: true,
    source: 'guild',
    flavor: `商業組合との親密な人脈で仕立てられた特別注文の${slotMeta.slotLabel}。同等級品より戦力+${bonus}。`,
  };
}

export function buildSanctuaryCustomOrderItem(
  slot: EquipmentSlot,
  townLevel: number
): EquipmentItem {
  const tier = Math.max(1, Math.min(5, Math.floor(townLevel))) as 1 | 2 | 3 | 4 | 5;
  const cfg = GUILD_SUPPLY_TIER_CONFIG[tier];
  const bonus = getMerchantCustomOrderBonus(tier);
  const slotMeta = getEquipmentSlotMeta(slot, 'caster');
  const baseName = GUILD_SUPPLY_NAMES_CASTER[slot][tier - 1];
  return {
    id: `eq-custom-sanctuary-${slot}-t${tier}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
    name: `聖堂特注・${baseName}`,
    slot,
    power: cfg.power + bonus,
    tier,
    isCustomOrder: true,
    source: 'guild',
    flavor: `聖堂魔術院との親密な人脈で祝福された特別注文の${slotMeta.slotLabel}。同等級品より戦力+${bonus}。`,
  };
}

const EXPLORER_RELIC_NAMES: Record<EquipmentSlot, string> = {
  fire: '連盟特注・古戦士の烈刃',
  water: '連盟特注・星見の導籠手',
  wind: '連盟特注・疾風踏破ブーツ',
  earth: '連盟特注・岩壁守護の胸甲',
  light: '連盟特注・開拓者の護符',
  dark: '連盟特注・夜路の偵察脚絆',
};

const EXPLORER_RELIC_NAMES_CASTER: Record<EquipmentSlot, string> = {
  fire: '連盟特注・古賢の導杖',
  water: '連盟特注・星見の術腕輪',
  wind: '連盟特注・疾風巡礼の履物',
  earth: '連盟特注・岩護りの旅法衣',
  light: '連盟特注・開拓者の聖印',
  dark: '連盟特注・夜路の術脚衣',
};

export function buildExplorerRelicItem(
  slot: EquipmentSlot,
  tier: 1 | 2 | 3 | 4 | 5,
  day: number,
  style: EquipmentStyle = 'martial'
): EquipmentItem {
  const cfg = GUILD_SUPPLY_TIER_CONFIG[tier];
  const bonus = Math.max(7, Math.round(cfg.power * 0.2));
  const names = style === 'caster' ? EXPLORER_RELIC_NAMES_CASTER : EXPLORER_RELIC_NAMES;
  const slotMeta = getEquipmentSlotMeta(slot, style);
  return {
    id: `eq-custom-exp-d${day}-${slot}-t${tier}-${Math.random().toString(36).slice(2, 6)}`,
    name: names[slot],
    slot,
    power: cfg.power + bonus,
    tier,
    isCustomOrder: true,
    source: 'quest',
    flavor: `冒険者連盟の親密契約によりもたらされた遠征特注の${slotMeta.slotLabel}（同等級品より戦力+${bonus}）。`,
  };
}

export function buildQuestDropEquipment(
  category: ElementType,
  difficulty: 1 | 2 | 3 | 4 | 5,
  day: number,
  style: EquipmentStyle = 'martial'
): EquipmentItem {
  const slot: EquipmentSlot = category;
  const catalog = style === 'caster' ? QUEST_DROP_CATALOG_CASTER : QUEST_DROP_CATALOG;
  const entry = catalog[slot][difficulty];
  const slotMeta = getEquipmentSlotMeta(slot, style);
  return {
    id: `eq-q-d${day}-${slot}-t${difficulty}-${Math.random().toString(36).slice(2, 6)}`,
    name: entry.name,
    slot,
    power: entry.power,
    tier: difficulty,
    source: 'quest',
    flavor: `依頼報酬として持ち帰った${slotMeta.slotLabel}。`,
  };
}

export function localizeEquipmentForMember(
  item: EquipmentItem,
  member: Pick<PartyMember, 'roleTitle'>
): EquipmentItem {
  const style = getEquipmentStyleForRole(member.roleTitle);
  if (style !== 'caster' || item.isKeepsake) return item;
  const slotMeta = getEquipmentSlotMeta(item.slot, 'caster');
  if (item.source === 'quest' && item.isCustomOrder && item.name.startsWith('連盟特注・')) {
    const bonus = Math.max(
      7,
      Math.round(GUILD_SUPPLY_TIER_CONFIG[item.tier].power * 0.2)
    );
    return {
      ...item,
      name: EXPLORER_RELIC_NAMES_CASTER[item.slot],
      flavor: `冒険者連盟の親密契約によりもたらされた遠征特注の${slotMeta.slotLabel}（同等級品より戦力+${bonus}）。`,
    };
  }
  if (item.source === 'quest') {
    return {
      ...item,
      name: QUEST_DROP_CATALOG_CASTER[item.slot][item.tier].name,
      flavor: `依頼報酬として持ち帰った${slotMeta.slotLabel}。`,
    };
  }
  return item;
}

export function canEquipItemOnMember(
  member: PartyMember,
  newItem: EquipmentItem
): { canEquip: boolean; reason: 'keepsake' | 'weaker_or_equal' | 'upgrade' } {
  const current = member.equipment[newItem.slot];
  if (current?.isKeepsake) {
    return { canEquip: false, reason: 'keepsake' };
  }
  if (current && current.power >= newItem.power) {
    return { canEquip: false, reason: 'weaker_or_equal' };
  }
  return { canEquip: true, reason: 'upgrade' };
}

export function parseMemberRoles(membersNote: string, memberCount: number): string[] {
  const roles: string[] = [];
  const parts = membersNote.split('・').map((p) => p.trim()).filter(Boolean);
  for (const part of parts) {
    const match = part.match(/^(.+?)(\d+)$/);
    if (match) {
      const roleName = match[1].trim();
      const count = Number(match[2]);
      for (let i = 0; i < count; i += 1) {
        roles.push(roleName);
      }
    } else {
      roles.push(part);
    }
  }
  while (roles.length < memberCount) {
    roles.push('冒険者');
  }
  return roles.slice(0, memberCount);
}

function getPreferredSlotForRole(roleTitle: string, partyElement: ElementType): EquipmentSlot {
  if (/剣|槍|砲|斧|弓|銃|勇者/.test(roleTitle)) return 'fire';
  if (/盾|騎士|槌|重/.test(roleTitle)) return 'earth';
  if (/魔導|術|治癒|氷|魔法/.test(roleTitle)) return 'water';
  if (/斥候|軽|弓/.test(roleTitle)) return 'wind';
  if (/聖|僧|祓|導/.test(roleTitle)) return 'light';
  if (/隠|暗|情|盗/.test(roleTitle)) return 'dark';
  return partyElement;
}

export function createMembersForParty(
  membersNote: string,
  memberCount: number,
  partyElement: ElementType,
  initialLevel = 1,
  isHeroParty = false
): PartyMember[] {
  const roles = parseMemberRoles(membersNote, memberCount);
  const shuffledNames = [...MEMBER_FIRST_NAMES].sort(() => Math.random() - 0.5);
  const tier = Math.max(1, Math.min(5, Math.ceil(initialLevel / 1.5))) as 1 | 2 | 3 | 4 | 5;
  const starterPower = initialLevel >= 3 ? 11 + initialLevel * 2 : 5 + (initialLevel - 1) * 3;

  // At most 1 member in a freshly generated party carries a keepsake (~35% per party, or ~12% per member)
  let keepsakeAssigned = false;

  return roles.map((roleTitle, idx) => {
    const preferredSlot = getPreferredSlotForRole(roleTitle, partyElement);
    const secondarySlot = EQUIPMENT_SLOT_ORDER[(EQUIPMENT_SLOT_ORDER.indexOf(preferredSlot) + 1) % EQUIPMENT_SLOT_ORDER.length];
    const style = getEquipmentStyleForRole(roleTitle);
    const starterTable = style === 'caster' ? STARTER_ITEM_NAMES_CASTER : STARTER_ITEM_NAMES;
    const dropTable = style === 'caster' ? QUEST_DROP_CATALOG_CASTER : QUEST_DROP_CATALOG;
    const keepsakeTable = style === 'caster' ? KEEPSAKE_POOL_CASTER : KEEPSAKE_POOL;

    const equipment: Partial<Record<EquipmentSlot, EquipmentItem>> = {
      [preferredSlot]: {
        id: `eq-init-${idx}-${preferredSlot}-${Math.random().toString(36).slice(2, 6)}`,
        name: initialLevel >= 3 ? dropTable[preferredSlot][Math.min(3, tier) as 1 | 2 | 3].name : starterTable[preferredSlot],
        slot: preferredSlot,
        power: starterPower,
        tier: Math.min(3, tier) as 1 | 2 | 3,
        source: 'initial',
      },
    };

    if (idx === 0 || initialLevel >= 2) {
      equipment[secondarySlot] = {
        id: `eq-init-${idx}-${secondarySlot}-${Math.random().toString(36).slice(2, 6)}`,
        name: starterTable[secondarySlot],
        slot: secondarySlot,
        power: Math.max(4, starterPower - 2),
        tier: 1,
        source: 'initial',
      };
    }

    // Rare chance (~18% per member, max 1 keepsake per party on initial draw)
    if (!keepsakeAssigned && Math.random() < 0.2) {
      keepsakeAssigned = true;
      const keepsakeSlot =
        EQUIPMENT_SLOT_ORDER[Math.floor(Math.random() * EQUIPMENT_SLOT_ORDER.length)];
      const choices = keepsakeTable[keepsakeSlot];
      const pick = choices[Math.floor(Math.random() * choices.length)];
      equipment[keepsakeSlot] = {
        id: `eq-keep-${idx}-${keepsakeSlot}-${Math.random().toString(36).slice(2, 6)}`,
        name: pick.name,
        slot: keepsakeSlot,
        power: pick.power,
        tier: 1,
        isKeepsake: true,
        source: 'keepsake',
        flavor: pick.flavor,
      };
    }

    const isHeroLeader = isHeroParty && idx === 0;
    const heroGender: 'male' | 'female' | undefined = isHeroLeader
      ? Math.random() < 0.5
        ? 'male'
        : 'female'
      : undefined;

    const name = isHeroLeader
      ? HERO_LEADER_NAME_BY_GENDER[heroGender!]
      : isHeroParty
        ? (HERO_MEMBER_NAMES[idx] ?? shuffledNames[idx % shuffledNames.length])
        : shuffledNames[idx % shuffledNames.length];

    return {
      id: `mem-${idx}-${Math.random().toString(36).slice(2, 7)}`,
      name,
      roleTitle,
      basePower: (idx === 0 ? 4 : 2) + (isHeroParty ? 2 : 0),
      specialtySlot: preferredSlot,
      ...(heroGender ? { heroGender } : {}),
      equipment,
    };
  });
}

export function getMemberGearPower(member: PartyMember): number {
  let total = 0;
  for (const slot of EQUIPMENT_SLOT_ORDER) {
    total += member.equipment[slot]?.power ?? 0;
  }
  return total;
}

export function getMemberCombatPower(member: PartyMember, partyLevel: number): number {
  return 10 + partyLevel * 5 + member.basePower + getMemberGearPower(member);
}

export function getPartyEquipmentBonus(party: AdventurerParty): {
  totalGearPower: number;
  avgGearPower: number;
  successBonusPct: number;
  bossBonusPct: number;
  keepsakeCount: number;
} {
  const members = party.members ?? [];
  if (members.length === 0) {
    return {
      totalGearPower: 0,
      avgGearPower: 0,
      successBonusPct: 0,
      bossBonusPct: 0,
      keepsakeCount: 0,
    };
  }
  let totalGearPower = 0;
  let keepsakeCount = 0;
  for (const member of members) {
    totalGearPower += getMemberGearPower(member);
    for (const slot of EQUIPMENT_SLOT_ORDER) {
      if (member.equipment[slot]?.isKeepsake) {
        keepsakeCount += 1;
      }
    }
  }
  const avgGearPower = Math.round(totalGearPower / members.length);
  const successBonusPct = Math.min(
    60,
    Math.round(13.5 * Math.log2(1 + avgGearPower / 72))
  );
  const bossBonusPct = Math.min(
    55,
    Math.round(12 * Math.log2(1 + avgGearPower / 72))
  );
  return {
    totalGearPower,
    avgGearPower,
    successBonusPct,
    bossBonusPct,
    keepsakeCount,
  };
}

export function getBossRequiredGearPower(difficulty: number): number {
  if (difficulty >= 5) return 210; // 全員Lv.2全身(156) + 3割Lv.3全身(336)
  if (difficulty === 4) return 114; // 全員Lv.1全身(72) + 半数Lv.2全身(156)
  if (difficulty === 3) return 72; // 全員Lv.1全身(72)
  if (difficulty === 2) return 25;
  return 0;
}

export function getNormalRequiredGearPower(difficulty: number): number {
  if (difficulty >= 5) return 156;
  if (difficulty === 4) return 86;
  if (difficulty === 3) return 54;
  if (difficulty === 2) return 18;
  return 0;
}

export function evaluateGearShortfallPenalty(
  parties: AdventurerParty[],
  difficulty: number,
  mode: 'boss' | 'normal'
): {
  avgGearPower: number;
  requiredGearPower: number;
  effectiveAvgGearPower: number;
  keepsakeExemptCount: number;
  penaltyPct: number;
} {
  const requiredGearPower =
    mode === 'boss'
      ? getBossRequiredGearPower(difficulty)
      : getNormalRequiredGearPower(difficulty);
  if (parties.length === 0 || requiredGearPower <= 0) {
    return {
      avgGearPower: 0,
      requiredGearPower,
      effectiveAvgGearPower: 0,
      keepsakeExemptCount: 0,
      penaltyPct: 0,
    };
  }

  const perSlotTarget = Math.ceil(requiredGearPower / EQUIPMENT_SLOT_ORDER.length);
  let totalRaw = 0;
  let totalEffective = 0;
  let totalMembers = 0;
  let keepsakeExemptCount = 0;

  for (const party of parties) {
    const members = party.members ?? [];
    for (const member of members) {
      totalMembers += 1;
      for (const slot of EQUIPMENT_SLOT_ORDER) {
        const item = member.equipment[slot];
        const rawPow = item?.power ?? 0;
        totalRaw += rawPow;
        if (item?.isKeepsake) {
          keepsakeExemptCount += 1;
          totalEffective += Math.max(rawPow, perSlotTarget);
        } else {
          totalEffective += rawPow;
        }
      }
    }
  }

  if (totalMembers === 0) {
    return {
      avgGearPower: 0,
      requiredGearPower,
      effectiveAvgGearPower: 0,
      keepsakeExemptCount: 0,
      penaltyPct: 0,
    };
  }

  const avgGearPower = Math.round(totalRaw / totalMembers);
  const effectiveAvgGearPower = Math.round(totalEffective / totalMembers);
  if (effectiveAvgGearPower >= requiredGearPower) {
    return {
      avgGearPower,
      requiredGearPower,
      effectiveAvgGearPower,
      keepsakeExemptCount,
      penaltyPct: 0,
    };
  }

  const ratio = Math.max(0, Math.min(1, effectiveAvgGearPower / requiredGearPower));
  const penaltyPct =
    mode === 'boss'
      ? Math.round((1 - ratio) * 42) + (difficulty >= 4 && ratio < 0.5 ? 8 : 0)
      : Math.round((1 - ratio) * 20);

  return {
    avgGearPower,
    requiredGearPower,
    effectiveAvgGearPower,
    keepsakeExemptCount,
    penaltyPct,
  };
}

export function equipBestMemberUpgrade(
  party: AdventurerParty,
  item: EquipmentItem
): {
  equipped: boolean;
  memberId?: string;
  memberName?: string;
  replacedItemName?: string;
  blockedByKeepsakeOnly?: boolean;
  equippedItem?: EquipmentItem;
} {
  const members = party.members ?? [];
  if (members.length === 0) return { equipped: false };

  let bestMember: PartyMember | null = null;
  let bestGain = -1;
  let keepsakeBlockCount = 0;

  for (const member of members) {
    const check = canEquipItemOnMember(member, item);
    if (!check.canEquip) {
      if (check.reason === 'keepsake') keepsakeBlockCount += 1;
      continue;
    }
    const currentPower = member.equipment[item.slot]?.power ?? 0;
    const gain = item.power - currentPower;
    if (
      gain > bestGain ||
      (gain === bestGain && member.specialtySlot === item.slot)
    ) {
      bestGain = gain;
      bestMember = member;
    }
  }

  if (!bestMember) {
    return {
      equipped: false,
      blockedByKeepsakeOnly: keepsakeBlockCount > 0,
    };
  }

  const prev = bestMember.equipment[item.slot];
  const localizedItem = localizeEquipmentForMember(item, bestMember);
  bestMember.equipment = {
    ...bestMember.equipment,
    [item.slot]: localizedItem,
  };

  return {
    equipped: true,
    memberId: bestMember.id,
    memberName: bestMember.name,
    replacedItemName: prev?.name,
    equippedItem: localizedItem,
  };
}
