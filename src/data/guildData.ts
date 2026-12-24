import {
  EXP_TO_NEXT,
  HERO_EXP_TO_NEXT,
  HERO_PARTY_MAX_LEVEL,
  NORMAL_PARTY_MAX_LEVEL,
} from './balance';
import { EXTRA_QUEST_POOL } from './extraQuests';
import { EXTRA_QUEST_POOL_V1_A } from './extraQuestsV1A';
import { EXTRA_QUEST_POOL_V1_B } from './extraQuestsV1B';
import { createMembersForParty } from './equipmentData';
import { inferPartyArchetype } from './archetypeData';
import { AdventurerParty, DevelopmentSector, ElementType, QuestCategory } from '../types/game';

export interface TownStageInfo {
  level: number;
  title: string;
  subtitle: string;
  minProsperity: number;
  nextProsperity: number | null;
  maxQuestDifficulty: 1 | 2 | 3 | 4 | 5;
  partyCap: number;
  rankUpGoldBonus: number;
  imagePath: string;
  unlockNote: string;
}

export const DESK_TEXTURE_PATH = '/game-assets/bg_01.jpg';

// Temporarily capped at 2 for balance tuning (planned to return to 3)
export const MAX_QUESTS_PER_PARTY = 2;

export function getMaxPatienceForMembers(memberCount: number): number {
  return Math.max(2, 7 - memberCount);
}

export function getGrowthMultiplierForMembers(memberCount: number): number {
  return Number((0.7 + memberCount * 0.15).toFixed(2));
}

export function getMaxLevelForParty(isHeroParty = false): number {
  return isHeroParty ? HERO_PARTY_MAX_LEVEL : NORMAL_PARTY_MAX_LEVEL;
}

export function getExpForNextLevel(level: number, isHeroParty = false): number {
  if (isHeroParty) {
    return HERO_EXP_TO_NEXT[level] ?? 4500;
  }
  return EXP_TO_NEXT[level] ?? 3800;
}

export function getRequiredReputationForLevel(level: number): number {
  const table: Record<number, number> = {
    1: 0,
    2: 14,
    3: 28,
    4: 44,
    5: 60,
    6: 72,
    7: 82,
    8: 90,
  };
  return table[level] ?? Math.min(90, Math.max(0, (level - 1) * 14));
}

export function getShareRatioForDifficulty(difficulty: number): {
  guild: number;
  adventurer: number;
} {
  const clamped = Math.max(1, Math.min(5, difficulty));
  const guild = 8 - clamped; // ★1 -> 7, ★2 -> 6, ★3 -> 5, ★4 -> 4, ★5 -> 3
  const adventurer = 10 - guild;
  return { guild, adventurer };
}

export const RECEPTIONIST_DIARY_LOGS: string[] = [
  '昼下がり、受付カウンターの隅で依頼書の整理をしながら、古いインク壺を磨き直した。外では子供たちが木の枝を剣に見立てて駆け回っている。',
  '鍛冶屋の親方が「冒険者たちの盾がだいぶ傷んできている」と顔を出した。近いうちに修理費の相場も掲示板に貼っておこう。',
  '薬師のマーサから余った薬草茶を差し入れてもらった。窓口が静かな時間帯に飲む温かいお茶は、何よりの息抜きになる。',
  '行商人のトマスが隣町から新しい地図の写しを持ってきた。道のぬかるみ情報まで丁寧に書き込まれていて実に助かる。',
  '駆け出しの若者が「どうすれば一人前のパーティーとして登録できますか」と窓口を覗きに来た。まずは木剣の手入れからだと笑って送り出した。',
  '夕立がギルドの屋根を叩き、通りを歩く村人たちが軒先で雨宿りを始めた。濡れた羊皮紙を乾かすため、暖炉の火を少し強めた。',
  '宿屋の女将が余ったシチューの差し入れを届けてくれた。遠征中のパーティーが無事に戻ったら、真っ先に知らせてあげたい。',
  '街の掲示板の前で、吟遊詩人が少し誇張した冒険譚を歌い上げていた。噂が広まれば、また新しい腕利きがやって来るかもしれない。',
  '倉庫番の青年と一緒に古い依頼台帳を棚卸しした。開拓初期の記録を見返すと、この街もずいぶん賑やかになったと感じる。',
  '受付の引き出しから見慣れない真鍮の鍵が出てきた。調べてみると昔の物置の鍵らしく、中から保存状態のよい予備の羽根ペンが見つかった。',
  '日の入り前、見張り塔の兵士と通り越しに挨拶を交わした。街道には今のところ大きな異常なしとのことで、ひとまず胸を撫で下ろした。',
  '帳簿のインクを乾かしながら、明日の朝に届くはずの新しい依頼束に思いを巡らせる。どのパーティーにどの仕事を託すべきか、受付の腕の見せ所だ。',
];

export const TOWN_RANK_UP_PROSPERITY_BONUS = 200;

export const TOWN_STAGES: TownStageInfo[] = [
  {
    level: 1,
    title: '辺境の開拓村',
    subtitle: '木造の小さなギルド出張所から始まる一歩',
    minProsperity: 0,
    nextProsperity: 120,
    maxQuestDifficulty: 2,
    partyCap: 2,
    rankUpGoldBonus: 0,
    imagePath: '/game-assets/bg_02.jpg',
    unlockNote: '★1〜★2の依頼が届く · 登録上限 2組',
  },
  {
    level: 2,
    title: '活気ある宿場町',
    subtitle: '商隊と鍛冶屋が集い、依頼の数も増え始めた',
    minProsperity: 120,
    nextProsperity: 1100,
    maxQuestDifficulty: 2,
    partyCap: 3,
    rankUpGoldBonus: 0,
    imagePath: '/game-assets/bg_03.jpg',
    unlockNote: '自動割り振り・新規契約枠が解禁（依頼★1〜★2） · 発展+200 · 無料招待枠+1（上限3組）',
  },
  {
    level: 3,
    title: '交易の拠点都市',
    subtitle: '石畳の広場が賑わい、治安と評判の管理が問われ始める街',
    minProsperity: 1100,
    nextProsperity: 4600,
    maxQuestDifficulty: 3,
    partyCap: 3,
    rankUpGoldBonus: 180,
    imagePath: '/game-assets/bg_03.jpg',
    unlockNote: '★3の中級依頼が解禁 · 発展+200 · 発展祝金 +180G（治安悪化時の負担増）',
  },
  {
    level: 4,
    title: '城壁の要塞都市',
    subtitle: '魔物討伐の要衝として王国からも注目される街',
    minProsperity: 4600,
    nextProsperity: 14100,
    maxQuestDifficulty: 4,
    partyCap: 3,
    rankUpGoldBonus: 320,
    imagePath: '/game-assets/bg_04.jpg',
    unlockNote: '★4の上級依頼が解禁 · 発展+200 · 発展祝金 +320G（登録上限 3組）',
  },
  {
    level: 5,
    title: '王都級ギルド都市',
    subtitle: '数多の英雄が集う、大陸随一の冒険者ギルド',
    minProsperity: 14100,
    nextProsperity: null,
    maxQuestDifficulty: 5,
    partyCap: 3,
    rankUpGoldBonus: 550,
    imagePath: '/game-assets/bg_04.jpg',
    unlockNote: '★5の難関依頼が解禁 · 街の発展目標達成 · 発展+200 · 発展祝金 +550G（登録上限 3組）',
  },
];

export const ELEMENT_INFO: Record<
  ElementType,
  {
    label: string;
    specialty: string;
    domainLabel: string;
    colorHex: string;
  }
> = {
  fire: {
    label: '大胆・せっかち',
    specialty: '魔物討伐（先手必勝の速攻や掃討）に向く',
    domainLabel: '魔物討伐',
    colorHex: '#C2410C',
  },
  water: {
    label: '冷静・慎重',
    specialty: '調査・罠解除・探索に向く',
    domainLabel: '調査・探索',
    colorHex: '#0369A1',
  },
  wind: {
    label: '自由・気まぐれ',
    specialty: '高所・広域索敵・急行に向く',
    domainLabel: '高所・急行',
    colorHex: '#15803D',
  },
  earth: {
    label: '堅実・頑固',
    specialty: '防衛・採掘・難所踏破に向く',
    domainLabel: '防衛・採掘',
    colorHex: '#A16207',
  },
  light: {
    label: '正義感・生真面目',
    specialty: '住民保護・護衛・浄化に向く',
    domainLabel: '護衛・浄化',
    colorHex: '#6D28D9',
  },
  dark: {
    label: '現実主義・ドライ',
    specialty: '裏事情・治安・回収に向く',
    domainLabel: '治安・回収',
    colorHex: '#4F46E5',
  },
};

export const QUEST_CATEGORY_META: Record<
  QuestCategory,
  {
    label: string;
    shortLabel: string;
    sector: DevelopmentSector;
  }
> = {
  fire: { label: '魔物討伐', shortLabel: '討伐', sector: 'fire' },
  water: { label: '調査・探索', shortLabel: '調査', sector: 'water' },
  wind: { label: '高所・急行', shortLabel: '急行', sector: 'wind' },
  earth: { label: '防衛・採掘', shortLabel: '採掘', sector: 'earth' },
  light: { label: '護衛・浄化', shortLabel: '浄化', sector: 'light' },
  dark: { label: '治安・回収', shortLabel: '治安', sector: 'dark' },
};

export const DEVELOPMENT_SECTOR_META: Record<
  DevelopmentSector,
  {
    label: string;
    investLabel: string;
    effectShort: string;
    effectText: string;
    targetCategory: QuestCategory;
    recurringReason: string;
    escalatingReason: string;
    patronReason: string;
    rippleBoostSector: DevelopmentSector;
    rippleBoostNote: string;
    rippleStrainSector: DevelopmentSector;
    rippleStrainNote: string;
  }
> = {
  fire: {
    label: '武備・討伐拠点',
    investLabel: '武備投資',
    effectShort: '討伐依頼増・報酬↑',
    effectText: '討伐・遠征の正規依頼が集まり報酬も微増（不足で厄介ごと増）',
    targetCategory: 'fire',
    recurringReason:
      '武備・討伐拠点の戦力手配が遅れており、対応を急ぐ必要があります。',
    escalatingReason:
      '武備・討伐拠点の遅れに乗じて魔物が勢力を拡大中。放置すると翌朝さらに悪化する。',
    patronReason:
      '討伐司令官・有力武門からの名指し依頼。指定された部隊のみ受注でき、断る際はキャンセル料が必要です。',
    rippleBoostSector: 'earth',
    rippleBoostNote: '開拓地周辺の安全が確保され開墾・採掘が微増',
    rippleStrainSector: 'light',
    rippleStrainNote: '遠征討伐の負傷手当で救護院の負担が微増',
  },
  water: {
    label: '学術・観測院',
    investLabel: '学術投資',
    effectShort: '調査依頼増・報酬↑',
    effectText: '調査・探索の正規依頼が増え報酬も微増（不足で厄介ごと増）',
    targetCategory: 'water',
    recurringReason:
      '学術・観測院の解析網が手薄なため、対応を急ぐ必要があります。',
    escalatingReason:
      '学術・観測の遅れにより現地の異常が掴めぬまま進行中。放置すると危険度が跳ね上がる。',
    patronReason:
      '王立学術院・有力賢者からの名指し依頼。指定された部隊のみ受注でき、断る際はキャンセル料が必要です。',
    rippleBoostSector: 'wind',
    rippleBoostNote: '現地の測量・地図共有により街道・駅伝網が微増',
    rippleStrainSector: 'earth',
    rippleStrainNote: '人手が調査へ割かれ開墾・採掘が一時微減',
  },
  wind: {
    label: '街道・駅伝網',
    investLabel: '街道投資',
    effectShort: '急行依頼増・報酬↑',
    effectText: '高所・急行の正規依頼が集まり報酬も微増（不足で厄介ごと増）',
    targetCategory: 'wind',
    recurringReason:
      '街道・駅伝網の整備が追いつかず、対応を急ぐ必要があります。',
    escalatingReason:
      '街道・駅伝の遅延が連鎖しており、後回しにするほど緊急度と危険度が増していく。',
    patronReason:
      '大商隊・郵便協会の有力者からの名指し依頼。指定された部隊のみ受注でき、断る際はキャンセル料が必要です。',
    rippleBoostSector: 'dark',
    rippleBoostNote: '連絡網の高速化で諜報・巡回連携が微増',
    rippleStrainSector: 'fire',
    rippleStrainNote: '遠方急行が重なり討伐拠点の動員余力が微減',
  },
  earth: {
    label: '開墾・鉱山組合',
    investLabel: '開墾投資',
    effectShort: '採掘依頼増・報酬↑',
    effectText: '防衛・採掘の正規依頼が増え報酬も微増（不足で厄介ごと増）',
    targetCategory: 'earth',
    recurringReason:
      '開墾・鉱山組合の維持手が不足しており、対応を急ぐ必要があります。',
    escalatingReason:
      '開墾・地盤の補修が遅れており、放置するほど損壊と危険が広がってしまう。',
    patronReason:
      '鉱山主・大地主からの名指し依頼。指定された部隊のみ受注でき、断る際はキャンセル料が必要です。',
    rippleBoostSector: 'fire',
    rippleBoostNote: '石材と武具資材の供給により武備・討伐拠点が微増',
    rippleStrainSector: 'wind',
    rippleStrainNote: '重量物の運搬が続き街道の路面整備が微減',
  },
  light: {
    label: '神殿・救護院',
    investLabel: '神殿投資',
    effectShort: '護衛依頼増・報酬↑',
    effectText: '護衛・浄化の正規依頼が集まり報酬も微増（不足で厄介ごと増）',
    targetCategory: 'light',
    recurringReason:
      '神殿・救護院の手が足りず、対応を急ぐ必要があります。',
    escalatingReason:
      '救護・浄化が追いつかず住民の不安や穢れが拡大中。放置すると事態が悪化する。',
    patronReason:
      '大聖堂・有力寄進者からの名指し依頼。指定された部隊のみ受注でき、断る際はキャンセル料が必要です。',
    rippleBoostSector: 'water',
    rippleBoostNote: '聖域の古記録や治療知見が学術・観測院を微増',
    rippleStrainSector: 'dark',
    rippleStrainNote: '清廉な統制の強化で諜報・裏ルートの融通が微減',
  },
  dark: {
    label: '諜報・治安局',
    investLabel: '諜報投資',
    effectShort: '特務依頼増・報酬↑',
    effectText: '治安・回収の特務依頼が増え報酬も微増（不足で厄介ごと増）',
    targetCategory: 'dark',
    recurringReason:
      '諜報・治安局の巡回が手薄なため、対応を急ぐ必要があります。',
    escalatingReason:
      '監視網の隙を突いて悪党が勢いを増しており、放置するほど街の脅威が悪化する。',
    patronReason:
      '領主筋・裏社会の有力者からの名指し依頼。指定された部隊のみ受注でき、断る際はキャンセル料が必要です。',
    rippleBoostSector: 'fire',
    rippleBoostNote: '押収物資と裏資金の一部が武備・討伐拠点へ回り微増',
    rippleStrainSector: 'light',
    rippleStrainNote: '強引な裏処理により神殿・救護院の心証が微減',
  },
};

export interface QuestTemplate {
  title: string;
  client: string;
  location: string;
  description: string;
  hint: string;
  difficulty: 1 | 2 | 3 | 4 | 5;
  category: QuestCategory;
  durationDays: number;
  weakness: ElementType;
  rewardGold: number;
  rewardProsperity: number;
  rewardExp: number;
  successLogs: [string, string, string];
  failureLogs: [string, string, string];
  ongoingLogs: [string, string, string];
}

const BASE_QUEST_POOL: QuestTemplate[] = [
  // =========================================================
  // 1. 炎 (fire): 魔物討伐 (8 quests)
  // =========================================================
  {
    title: '薬草園を荒らす蔓魔物の駆除',
    client: '薬師マーサ',
    location: '村外れの薬草畑',
    description: '昨夜から絡みつく蔓の魔物が畑を占拠しています。根が張る前に焼き払ってほしい。',
    hint: '広がる前に迷わず踏み込む大胆さが必要',
    difficulty: 1,
    category: 'fire',
    durationDays: 1,
    weakness: 'fire',
    rewardGold: 45,
    rewardProsperity: 22,
    rewardExp: 35,
    successLogs: [
      '夜明けと同時に畑へ飛び込み、根が伸びきる前に一気に蔓を焼き払った。',
      '勢いを落とさず魔物の中心核を叩き割り、薬草への被害を最小限に抑えた。',
      '先手必勝の速攻で群れを散らし、依頼主マーサから感謝の軟膏まで受け取った。',
    ],
    failureLogs: [
      '蔓の絡みつきを侮って深入りし、足を取られて撤退を余儀なくされた。',
      '焼き払う手順が噛み合わず、煙に巻かれて数名が擦り傷を負った。',
      '根の再生速度に押され、日が暮れる前に畑から引き上げる結果となった。',
    ],
    ongoingLogs: [
      '薬草畑の外周から慎重に蔓を切り払い、残る根株の焼却作業を進めている。',
      '連日の駆除作業の合間に仮営地で道具を整え、明日の最終掃討へ備えている。',
      '畑の半分を取り戻し、奥に潜む親株の位置を特定して包囲を狭めている。',
    ],
  },
  {
    title: '牧場を脅かす野鳥型魔物の追い払い',
    client: '牧場主レナ',
    location: '北の丘陵地',
    description: '空から羊を狙う大型の怪鳥が居着いています。群れが増える前に勢いで追い払ってください。',
    hint: '怯まず突っ込んで群れを蹴散らす大胆な先制攻撃が効く',
    difficulty: 1,
    category: 'fire',
    durationDays: 1,
    weakness: 'fire',
    rewardGold: 42,
    rewardProsperity: 20,
    rewardExp: 35,
    successLogs: [
      '火矢と威嚇の連撃で怪鳥の巣を先制奇襲し、群れを山向こうまで追い払った。',
      '羊に被害が出る前に正面から押し切り、牧場に穏やかな午後を取り戻した。',
      '息をつかせぬ速攻でボス鳥を仕留め、残りの群れを一斉に飛び去らせた。',
    ],
    failureLogs: [
      '急降下する怪鳥の反撃に押され、荷物を荒らされて撤収した。',
      '深追いしすぎて囲まれ、引き返す結果となった。',
      '羊を守ろうと散開した隙を突かれ、討ち漏らして帰還した。',
    ],
    ongoingLogs: [
      '牧場周辺の丘を先制で踏み込み、怪鳥の巣棚を絞り込んでいる。',
      '群れの動きを牽制しながら、親鳥を仕留める好機を狙っている。',
      '数羽を追い払い、残る大型個体を山際まで押し返す作業を継続中。',
    ],
  },
  {
    title: '硫黄泉に現れた溶岩トカゲの退治',
    client: '湯治宿の女将',
    location: '赤岩の温泉谷',
    description: '熱い体液を撒き散らす魔獣が湯元に棲みつきました。繁殖する前に一網打尽にしたい。',
    hint: '熱気を恐れず踏み込んで一気に叩き潰す度胸が要る',
    difficulty: 2,
    category: 'fire',
    durationDays: 1,
    weakness: 'fire',
    rewardGold: 82,
    rewardProsperity: 36,
    rewardExp: 55,
    successLogs: [
      '湯煙を突いて巣穴へ飛び込み、孵化したての個体ごと一気に掃討した。',
      '相手の突進を上回る速攻で急所を貫き、宿の建物を傷つけず討伐した。',
      '勢いを殺さぬ連続攻撃で逃げ道を断ち、一匹残らず仕留めきった。',
    ],
    failureLogs: [
      '熱い体液を浴びて態勢を崩し、湯元から追い返されてしまった。',
      '蒸気の中で踏み込みすぎ、噛みつかれて撤退した。',
      '群れの数を読み誤り、挟み撃ちを避けるため退くしかなかった。',
    ],
    ongoingLogs: [
      '温泉谷の巣穴を先制で塞ぎ、溶岩トカゲの群れを追い詰めている。',
      '熱気の中を強行突破し、大型個体の巣まであと一歩に迫っている。',
      '群れの数頭を仕留め、残るボスの討伐へ向けて準備を整えている。',
    ],
  },
  {
    title: '繁殖期に入った大猪の群れの先制掃討',
    client: '猟師組合長ガルド',
    location: '西麓のけもの道',
    description: '気性の荒い大猪の群れが里へ降りる前に、繁殖地の奥で先手を打って掃討してください。',
    hint: '増える前に叩く迷いのない先制速攻が不可欠',
    difficulty: 2,
    category: 'fire',
    durationDays: 1,
    weakness: 'fire',
    rewardGold: 88,
    rewardProsperity: 38,
    rewardExp: 58,
    successLogs: [
      '群れが合流する前に火計と突撃で分断し、畑が荒らされる前に見事掃討した。',
      '先頭を切る大牙猪を一撃で仕留め、勢いに飲まれた群れを散り散りにさせた。',
      '夜明け前の電撃作戦で里への被害を完全に防ぎ、上質な肉まで持ち帰った。',
    ],
    failureLogs: [
      '大猪の猛突進に陣形を崩され、茂みへ逃げ込むのが精一杯だった。',
      '奇襲を警戒した群れに反撃され、手傷を負って撤収した。',
      '取り逃がした群れが分散してしまい、掃討を完遂できなかった。',
    ],
    ongoingLogs: [
      '西麓の足跡を追い、群れが集結している沼地へ接近している。',
      '斥候用の罠を踏み越えて、先制攻撃を仕掛ける位置取りを進めている。',
      '半数の大猪を退け、主格の大型個体を追撃中。',
    ],
  },
  {
    title: '焦土の荒野・砂蠍群巣の長期掃討',
    client: '商隊護衛長',
    location: '焦土の荒野',
    description: '2日間かけて荒野の取引路沿いに点在する熱砂サソリの巣穴を片っ端から潰してください。',
    hint: '灼熱の中でも攻撃の手を緩めないタフな突撃力が向く',
    difficulty: 3,
    category: 'fire',
    durationDays: 2,
    weakness: 'fire',
    rewardGold: 220,
    rewardProsperity: 90,
    rewardExp: 135,
    successLogs: [
      '二日間の猛攻で大小7つの巣穴を一気に焼き払い、商隊の安全路を確立した。',
      '砂中からの奇襲に怯まず即座に斬り伏せ、女王サソリまで確実に仕留めきった。',
      '攻めの姿勢を崩さぬ連続掃討により、荒野の脅威を根絶した。',
    ],
    failureLogs: [
      '日中の熱波と砂嵐に体力を奪われ、毒針を食らって急ぎ撤退した。',
      '強引な突撃が空振りし、二日目の掃討を諦めて帰還した。',
      '地中の巣穴が想像以上に深く、崩落に巻き込まれて引き返した。',
    ],
    ongoingLogs: [
      '東側の巣穴3つを焼き払い、明日の西部総攻撃に備えて野営している。',
      '熱砂の毒を振り払いながら、女王サソリの巣へ一直線に掘り進めている。',
      '商隊路の安全を確保しつつ、残るサソリの巣へ攻め込んでいる。',
    ],
  },
  {
    title: '峡谷に集結するゴブリン軍団の本陣急襲',
    client: '辺境警備隊長',
    location: '赤岩の狭間',
    description: 'ゴブリンたちが大型戦力を組む前に、本陣へ奇襲を掛けて司令官を討ち取ってください。',
    hint: '敵が陣形を組む前に突っ込む大胆・せっかちな奇襲が刺さる',
    difficulty: 3,
    category: 'fire',
    durationDays: 1,
    weakness: 'fire',
    rewardGold: 135,
    rewardProsperity: 58,
    rewardExp: 85,
    successLogs: [
      '朝の霧に乗じて本陣の柵を蹴破り、司令官が剣を抜く前に一気に討ち取った。',
      '指揮系統を真っ先に潰したことで軍団は大混乱に陥り、一人の被害もなく撃破した。',
      '火の手を上げて挟撃に見せかける大胆な策が嵌り、峡谷の脅威を一掃した。',
    ],
    failureLogs: [
      '見張りの角笛を止められず、膨大な数のゴブリンに囲まれて撤退した。',
      '本陣の罠を踏み抜いて足を止められ、司令官を取り逃がした。',
      '急襲の勢いが続かず、援軍の到着を許して引き返す結果となった。',
    ],
    ongoingLogs: [
      '峡谷の崖上からゴブリン本陣の配置を確認し、突撃経路を定めている。',
      '外周の哨戒兵を音もなく排除し、本陣の天幕へ迫っている。',
      '奇襲用の火薬と松明を整え、突入の合図を待っている。',
    ],
  },
  {
    title: '紅蓮大火山・炎帝イフリートの鎮圧',
    client: '王立魔導院',
    location: '紅蓮大火山',
    description: '大噴火を引き起こそうとする上位精霊を鎮圧してください。火口での苛烈な決戦です。',
    hint: '業火のただ中でも一歩も引かず核を砕く大胆さが命綱',
    difficulty: 4,
    category: 'fire',
    durationDays: 2,
    weakness: 'fire',
    rewardGold: 330,
    rewardProsperity: 135,
    rewardExp: 185,
    successLogs: [
      '二日間にわたり火口壁を駆け抜け、炎帝の懐へ飛び込んで核を一撃で砕いた。',
      '業火を恐れぬ果敢な突撃が精霊の構えを崩し、大噴火を寸前で阻止した。',
      '死闘の末に炎帝の勢いを完全に押し切り、街を火山災害から救い出した。',
    ],
    failureLogs: [
      '火山弾の雨と熱風に退路を断たれ、全身に火傷を負って撤収した。',
      '攻め急いだ一瞬の隙を突かれ、爆風に吹き飛ばされて失敗に終わった。',
      '二日目の噴火予兆に呑まれ、命を優先して下山するしかなかった。',
    ],
    ongoingLogs: [
      '火口壁の熱風を突破し、炎帝の本体が潜む中央火口へ迫っている。',
      '噴き上がる溶岩を躱しながら、魔導院の封印具を打ち込む好機を狙っている。',
      '初日の激突で炎帝の障壁に亀裂を入れた。明日、決着の一撃を叩き込む。',
    ],
  },
  {
    title: '星落ちの祭壇・漆黒の魔王片鱗',
    client: '国王直轄騎士団',
    location: '星落ちの祭壇',
    description: '世界の理を歪める闇の化身が顕現しました。圧倒的威圧を砕く最強の突破力を求む。',
    hint: '絶望的な威圧にも臆せず切り込める無鉄砲なほどの大胆さが活路を開く',
    difficulty: 5,
    category: 'fire',
    durationDays: 1,
    weakness: 'fire',
    rewardGold: 350,
    rewardProsperity: 145,
    rewardExp: 195,
    successLogs: [
      '闇の波動を真っ向から斬り裂き、捨て身の連続連撃で魔王の片鱗を打ち砕いた。',
      '王都騎士団すら怯む威圧の中、迷いなく踏み込んで最奥の核を撃ち抜いた。',
      '圧倒的な闘志で絶望を跳ね除け、夜明けとともに災厄を消滅させた。',
    ],
    failureLogs: [
      '虚無の波動に押し返され、祭壇の階段から引きずり下ろされるように撤退した。',
      '闇の障壁を破れず、重傷者を抱えて王都騎士団の陣へ退いた。',
      'あまりに巨大な魔力差に押し潰され、命からがら生還した。',
    ],
    ongoingLogs: [
      '祭壇の外周を強行突破し、魔王片鱗の結界へ猛攻を仕掛けている。',
      '騎士団の援護を受けながら、闇の核を露出させるための決死戦を展開中。',
      '闘志を奮い立たせ、最奥の祭壇へ突入する準備を終えた。',
    ],
  },

  // =========================================================
  // 2. 水 (water): 調査・罠解除・探索 (8 quests)
  // =========================================================
  {
    title: '朝露の薬草と森茸の採取調達',
    client: '薬師マーサ',
    location: '西の森の群生地',
    description: '毒茸が混じる群生地から、薬効の高い薬草だけを見極めて採取してください。',
    hint: '毒を見分けて丁寧に摘み取れる冷静な観察眼が要る',
    difficulty: 1,
    category: 'water',
    durationDays: 1,
    weakness: 'water',
    rewardGold: 45,
    rewardProsperity: 22,
    rewardExp: 35,
    successLogs: [
      '朝露が乾く前に良質な薬草を見極め、毒種を一本も混ぜず持ち帰った。',
      '毒茸との見分けを正確にこなし、村の薬棚をひと月分満たす収穫を上げた。',
      '足跡や胞子の向きから安全な群生地を探り当て、予定以上の素材を確保した。',
    ],
    failureLogs: [
      '急な雨で道がぬかるみ、収穫籠をひっくり返して大半を傷めてしまった。',
      '群生地に迷い込んだ野犬に追われ、採取途中で撤退することになった。',
      '似た毒草との選別に手間取り、依頼の品質に届く量を揃えられなかった。',
    ],
    ongoingLogs: [
      '西の森の湿った谷間を調べ、開花前の薬草を順に摘み取っている。',
      '採集した森茸を木陰で慎重に仕分けしながら、奥の群生地へ移動している。',
      '荷籠の半分を満たし、残る希少種を探して森の小道を調査中。',
    ],
  },
  {
    title: '枯れ井戸の異臭調査と水質サンプル回収',
    client: '村長ホレス',
    location: '旧市街の枯れ井戸',
    description: '数日前から異臭が立ち込める井戸の底を調べ、毒ガスに警戒しつつ水を採取してください。',
    hint: '目に見えない毒やガスを警戒できる冷静・慎重な調査が不可欠',
    difficulty: 1,
    category: 'water',
    durationDays: 1,
    weakness: 'water',
    rewardGold: 48,
    rewardProsperity: 23,
    rewardExp: 36,
    successLogs: [
      '小鳥や試薬でガスの有無を慎重に測り、汚染源の鉱脈を突き止めてサンプルを持ち帰った。',
      '井戸底の沈殿物を冷静に採集して原因を特定し、村の水源汚染を未然に防いだ。',
      '換気と安全確認を徹底して一人の体調不良者も出さず、完璧な調査報告書を上げた。',
    ],
    failureLogs: [
      '想定外の刺激臭に喉を痛め、サンプル瓶を割りかけて引き上げた。',
      'ロープの点検不足から井戸の中層で引き返す羽目になった。',
      '地下水の流れを見誤り、濁りのないサンプルを採れずに帰還した。',
    ],
    ongoingLogs: [
      '井戸の周囲で試薬の反応を確かめ、降下用の足場と換気筒を組んでいる。',
      '地下の横穴を慎重にライトで照らし、異臭の発生源を特定しつつある。',
      '水質サンプルの採取を終え、周辺の地下水脈図を書き上げている。',
    ],
  },
  {
    title: '霧深い湿地の地図作成と迷子捜索',
    client: '村長ホレス',
    location: '霧深い湿地',
    description: '2日間かけて湿地の安全路を調べつつ、行方不明の薬草採りを探してください。',
    hint: '視界が悪い中でも足場と方角を誤らない冷静・慎重な判断力が活きる',
    difficulty: 2,
    category: 'water',
    durationDays: 2,
    weakness: 'water',
    rewardGold: 130,
    rewardProsperity: 60,
    rewardExp: 90,
    successLogs: [
      '水深と底の硬さを棒で測りながら安全路を割り出し、迷子も地図も完璧に持ち帰った。',
      '濃い霧に惑わされず方角を保ち続け、二日目夕方に全員無事帰還した。',
      '魔物の縄張りを避ける精密な地図を作成し、村長から惜しみない賛辞を得た。',
    ],
    failureLogs: [
      '濃い霧の中で方向を見失い、体力を消耗して捜索を打ち切った。',
      '沼に足を取られて装備を傷め、救助どころか自力で戻るのが精一杯だった。',
      '瘴気に当てられて体調を崩し、二日目の調査を断念した。',
    ],
    ongoingLogs: [
      '高台の岩場に目印の杭を打ち、湿地の水路と霧の薄れる時刻を記録中。',
      '薬草採りの足跡を慎重に辿り、湿地の北東側へ向かって捜索を続けている。',
      '危険な毒沼を迂回するルートを半分描き上げ、明日の合流点を目指している。',
    ],
  },
  {
    title: '罠だらけの古い狩猟小屋の仕掛け解除',
    client: '林業組合',
    location: '北の森の廃小屋',
    description: '密猟者が遺した無数のトラバサミや毒針罠をすべて安全に解除し、小屋を調べてください。',
    hint: '小さな違和感を見逃さず罠の機構を解く慎重さが必須',
    difficulty: 2,
    category: 'water',
    durationDays: 1,
    weakness: 'water',
    rewardGold: 86,
    rewardProsperity: 38,
    rewardExp: 58,
    successLogs: [
      '床板の軋みや糸の張力を冷静に見抜き、14個の罠を傷一つ負わず解除しきった。',
      '隠し扉の毒針機構を分解して無力化し、奥に隠されていた密猟記録まで発見した。',
      '完璧な手際で小屋を安全地帯へ戻し、林業組合の巡回拠点として使えるようにした。',
    ],
    failureLogs: [
      '二重に張られたワイヤーを見落とし、足首に軽傷を負って作業を中断した。',
      '解除手順を焦った拍子に煙玉が破裂し、視界を失って退避した。',
      '地下室の錠前が固く、日没までにすべての罠を解除しきれなかった。',
    ],
    ongoingLogs: [
      '入口周辺のワイヤートラップを外し、小屋内部の床板を一枚ずつ調べている。',
      '毒矢の発射口を封鎖しながら、地下へ続く階段の仕掛けを検証中。',
      '大部分の罠を回収し、最後に残った金庫周りの連動機構を解除している。',
    ],
  },
  {
    title: '古代仕掛け迷宮の封印機構調査',
    client: '考古学協会',
    location: '森外れの石造迷宮',
    description: '2日間にわたり仕掛け満載の古代遺跡を探索し、奥の封印装置の状態を調べてください。',
    hint: '連動する罠と古文書を落ち着いて読み解く知性と慎重さが試される',
    difficulty: 3,
    category: 'water',
    durationDays: 2,
    weakness: 'water',
    rewardGold: 220,
    rewardProsperity: 90,
    rewardExp: 135,
    successLogs: [
      '壁画のヒントと踏み板の順番を正確に見抜き、一つの罠も発動させず最奥へ到達した。',
      '二日間の緻密なマッピングで遺跡の隠し通路を割り出し、封印装置の安全を確認した。',
      '古代の魔導罠を逆利用して守護石像を停止させ、貴重な調査資料を持ち帰った。',
    ],
    failureLogs: [
      '回転扉の罠で隊列が分断され、合流を優先して地上へ撤退した。',
      '石板の解読を誤って毒霧が噴出し、探索を打ち切る結果となった。',
      '時間内に最奥室の錠前を解けず、二日目夕方に引き返した。',
    ],
    ongoingLogs: [
      '第一階層の仕掛け扉を解除し、水路を辿って下層への階段を調査中。',
      '壁面の刻文を紙に写し取りながら、封印装置へ続く安全な経路を特定している。',
      '罠の連動機構を仮固定し、明日の最奥室突入に向けて記録を整理している。',
    ],
  },
  {
    title: '変異胞子が舞う菌糸洞窟の生態調査',
    client: '王立薬学派遣団',
    location: '蒼闇の菌糸洞',
    description: '空気中の状態が刻々と変わる洞窟で、危険な菌糸の生態と繁殖原因を突き止めてください。',
    hint: '状況変化に合わせて装備やルートを変えられる冷静さが生きる',
    difficulty: 3,
    category: 'water',
    durationDays: 1,
    weakness: 'water',
    rewardGold: 135,
    rewardProsperity: 58,
    rewardExp: 85,
    successLogs: [
      '湿った布と薬液の配分をこまめに調整し、胞子の吸込を完全に防いで調査を終えた。',
      '洞内の気流変化を見極めて安全な迂回路を選び、変異株のサンプルを無事に採集した。',
      '菌糸を刺激せずに原因となる魔力石だけを封じ込め、周囲への拡散を止めた。',
    ],
    failureLogs: [
      '急激な胞子の濃化に対応が遅れ、幻覚症状が出て洞口へ引き返した。',
      '採取容器の密閉が甘く、サンプルが変質してやり直しとなった。',
      '洞窟奥のぬかるみに足を取られ、調査を半ばで切り上げた。',
    ],
    ongoingLogs: [
      '洞窟入口の湿度を計測しつつ、防護布の薬液を塗り直している。',
      '胞子の濃い区画を避け、地下水脈沿いの安全ルートを探索中。',
      '変異菌糸の発生源である結晶岩を特定し、サンプル採取を進めている。',
    ],
  },
  {
    title: '古代溶鉱遺跡の長距離調査とキマイラ戦',
    client: '武器商組合',
    location: '古代の溶鉱遺跡',
    description: '2日間にわたり遺跡の希少金属と制御機構を調べ、棲み着いた炎獄キマイラを封じてください。',
    hint: '灼熱の中で判断を誤らない冷静・慎重さが生き残る条件',
    difficulty: 4,
    category: 'water',
    durationDays: 2,
    weakness: 'water',
    rewardGold: 320,
    rewardProsperity: 132,
    rewardExp: 180,
    successLogs: [
      '二日間の緻密な冷却と誘い込みでキマイラを封印室へ閉じ込め、希少金属を丸ごと確保した。',
      '熱風の吹き出す時間を正確に測り、一人の重傷者も出さず炎獄の怪物を討ち取った。',
      '遺跡の機構を冷静に操作して溶鉱炉を止め、組合に莫大な利益をもたらした。',
    ],
    failureLogs: [
      'キマイラの三つの頭による連携ブレスを防ぎきれず、金属回収を諦めて撤退した。',
      '遺跡の熱気に判断力を削られ、二日目に崩落寸前で脱出することになった。',
      '冷却剤の残量が尽き、火傷を負って調査を中断した。',
    ],
    ongoingLogs: [
      '溶鉱遺跡の第一炉を冷却し終え、制御室の機構を慎重に調査中。',
      'キマイラの縄張りを見極めながら、遺跡制御室の弁を操作している。',
      '二日目の決戦に向け、水脈から引いた冷却水で防護布を浸している。',
    ],
  },
  {
    title: '世界樹根元の賢者蜜と霊薬採集',
    client: '王立薬学研究院',
    location: '世界樹の根洞',
    description: '複雑な迷宮樹海を見極めて最深部へ辿り着き、万病に効く賢者蜜を採集してください。',
    hint: '霧と幻惑の迷宮樹海を見誤らず踏破できる冷静な観察眼が不可欠',
    difficulty: 5,
    category: 'water',
    durationDays: 2,
    weakness: 'water',
    rewardGold: 520,
    rewardProsperity: 210,
    rewardExp: 270,
    successLogs: [
      '二日間にわたり樹海の脈動と罠を冷静に見抜き、純度の高い賢者蜜を瓶三本分持ち帰った。',
      '迷宮の幻覚を水鏡で打ち破って最短路を見つけ出し、無傷で奇跡の霊薬を確保した。',
      '生態を一切傷つけない精密な採取手順が認められ、研究院から破格の報奨を得た。',
    ],
    failureLogs: [
      '根洞の瘴気と迷宮構造に方向感覚を奪われ、引き返すことになった。',
      '採集器具の扱いに手違いが生じ、賢者蜜が固まって持ち帰れなかった。',
      '守護植物の仕掛け罠に阻まれ、最深部へ辿り着けなかった。',
    ],
    ongoingLogs: [
      '世界樹の根洞へ入るための水脈地図を描きながら、第一の蜜溜まりへ到着した。',
      '幻惑の胞子に備えて慎重に足場を確認しつつ、最深部へ進んでいる。',
      '二日目の採取に向けて安全地帯で野営し、採取瓶を厳重に封印している。',
    ],
  },

  // =========================================================
  // 3. 風 (wind): 高所・広域索敵・急行 (8 quests)
  // =========================================================
  {
    title: '隣村への緊急書簡と特効薬の急行配達',
    client: '診療所長ユリア',
    location: '北の峠越え街道',
    description: '隣村で急病人が出ました。悪路を避け、最短の抜け道で今日中に特効薬を届けてください。',
    hint: '常識にとらわれないルート判断と脚力・機動力が必要',
    difficulty: 1,
    category: 'wind',
    durationDays: 1,
    weakness: 'wind',
    rewardGold: 45,
    rewardProsperity: 22,
    rewardExp: 35,
    successLogs: [
      '崖沿いの獣道を軽やかに駆け抜け、日暮れよりずっと早く特効薬を届けきった。',
      '峠の風を読んで魔物の群れをやり過ごし、書簡も薬も無傷で隣村へ手渡した。',
      '予定時刻の半分で往復をこなし、診療所長から健脚ぶりを絶賛された。',
    ],
    failureLogs: [
      '近道を選んだつもりが崖崩れに行き当たり、大きく迂回して遅れてしまった。',
      '道中の野犬に荷物袋を噛まれ、薬瓶を守るので精一杯だった。',
      '突風に体力を削られ、夕方までに峠を越えられなかった。',
    ],
    ongoingLogs: [
      '北の峠の抜け道を駆け上がり、見晴らしの良い尾根道を進んでいる。',
      '風向きを読みながら魔物の視界を外し、隣村の鐘楼を目指して急行中。',
      '無事往路の峠を越え、特効薬の受け渡し地点へ接近している。',
    ],
  },
  {
    title: '風見の丘に逃げ出した希少鳥の捕獲',
    client: '動物商バート',
    location: '風見の丘一帯',
    description: '籠から逃げた希少な風切り鳥を、傷つけずに広大な丘陵地から捕獲してください。',
    hint: '気まぐれに飛び回る対象に合わせて動ける柔軟なフットワークが合う',
    difficulty: 1,
    category: 'wind',
    durationDays: 1,
    weakness: 'wind',
    rewardGold: 42,
    rewardProsperity: 20,
    rewardExp: 35,
    successLogs: [
      '丘の風向きに合わせて軽やかに先回りし、網一振りで無傷のまま捕獲した。',
      '鳥の気まぐれな飛行癖を即興の陽動で誘導し、見事に元の籠へ収めた。',
      '広大な草原を縦横無尽に駆け回って見失わず、商人も驚く早業で仕事を終えた。',
    ],
    failureLogs: [
      '突風に乗った鳥の速度についていけず、森の奥へ見失ってしまった。',
      '網を投げる瞬間に足元を掬われ、逃げられてしまった。',
      '草原を追いかけ回して日が暮れ、手ぶらで戻る結果となった。',
    ],
    ongoingLogs: [
      '風見の丘のあちこちに鳴き声の囮を仕掛け、上空の影を追っている。',
      '鳥が羽を休める高木を見定め、風下から音もなく回り込んでいる。',
      '丘の西端まで追い詰め、捕獲網を構えて着地の瞬間を待っている。',
    ],
  },
  {
    title: '高原の星屑苔と希少薬木の採集',
    client: '治療院院長ミア',
    location: '霧見の高原',
    description: '高地にしか生えない薬草と星屑苔を広大な高原から集めてください。足場に注意が必要です。',
    hint: '高所や岩棚を身軽に渡り歩ける自由な機動力が活きる',
    difficulty: 2,
    category: 'wind',
    durationDays: 1,
    weakness: 'wind',
    rewardGold: 85,
    rewardProsperity: 38,
    rewardExp: 55,
    successLogs: [
      '岩棚の星屑苔を残さず摘み取り、傷薬の原料となる希少樹皮も併せて確保した。',
      '風を読みながら広大な高原を軽快に踏破し、上質な薬材を大量に持ち帰った。',
      '鳥の群れを驚かせずに作業を終え、治療院の備蓄を大幅に回復させた。',
    ],
    failureLogs: [
      '強風でロープが岩に擦れ、安全を優先して採取を切り上げた。',
      '霧に視界を奪われて群生地へ辿り着けず、日没前に帰還した。',
      '崖下で足を滑らせて荷を落とし、成果を持ち帰れなかった。',
    ],
    ongoingLogs: [
      '高原の岩棚沿いにロープを渡し、星屑苔の群生を探して駆け回っている。',
      '薬木の樹皮を傷めないよう素早く集め、麻袋へ詰めている。',
      '高地の風向きを見ながら、西側の断崖採集ポイントへ移動中。',
    ],
  },
  {
    title: '渓谷の吊り橋を荒らす風切り猿の追跡',
    client: '橋守の老人ヨハン',
    location: '風渡りの大吊り橋',
    description: '旅人の荷物を奪っては崖へ逃げる素早い魔猿の群れを、高所の巣まで追跡・撃退してください。',
    hint: '足場の悪い高所で跳び回れる立体機動と柔軟な発想が要る',
    difficulty: 2,
    category: 'wind',
    durationDays: 1,
    weakness: 'wind',
    rewardGold: 88,
    rewardProsperity: 38,
    rewardExp: 58,
    successLogs: [
      '吊り橋の揺れをものともせず崖づたいに追いかけ、盗まれた荷物を丸ごと奪還した。',
      '猿たちの逃走ルートを風上から予測して網を張り、群れごと渓谷から追い出した。',
      '宙を舞うような軽業でボス猿を捕らえ、旅人の通行安全を取り戻した。',
    ],
    failureLogs: [
      '揺れる吊り橋の上で翻弄され、逆に荷を奪われかけて退却した。',
      '断崖の枝伝いに逃げられ、足場が悪く追撃を断念した。',
      '猿の投石を躱そうとしてロープから落ちかけ、引き返す羽目になった。',
    ],
    ongoingLogs: [
      '吊り橋の下に張られた蔓を伝い、猿の群れの隠れ巣を追跡している。',
      '盗まれた荷物の欠片を手掛かりに、崖中腹の岩棚へ移動中。',
      '数匹を追い払い、残るボス猿を吊り橋の反対側へ誘い出している。',
    ],
  },
  {
    title: '断崖を翔けるワイバーン幼体の撃退',
    client: '見張り塔の隊長',
    location: '鷹の巣断崖',
    description: '数頭のワイバーンが街道を見下ろしています。風を読み、翼を封じる必要があります。',
    hint: '断崖の突風を苦にしない自由な機動力が必要',
    difficulty: 3,
    category: 'wind',
    durationDays: 1,
    weakness: 'wind',
    rewardGold: 130,
    rewardProsperity: 56,
    rewardExp: 85,
    successLogs: [
      '上昇気流を味方につけた巧みな連係で翼を射抜き、幼体の群れを山奥へ追いやった。',
      '断崖を身軽に駆け巡って注意を散らし、見張り塔に傷一つ付けさせなかった。',
      '変則的な包囲網が刺さり、数頭を捕獲・残りを撃退する大戦果を挙げた。',
    ],
    failureLogs: [
      '高空からの滑空攻撃に対応できず、崖際で体勢を崩して撤収した。',
      '強風に矢弾が逸らされ、翼を封じる前に逃げられてしまった。',
      '連携が乱れて孤立しかけ、塔へ退避する結果となった。',
    ],
    ongoingLogs: [
      '断崖の風洞を利用し、ワイバーンが降りてくる経路へ網を張っている。',
      '幼体の親鳥が近くにいないか周囲の山稜を偵察しつつ、機会を窺っている。',
      '一頭を傷つけて追い返し、残る個体の巣棚へ接近を試みている。',
    ],
  },
  {
    title: '深緑樹海の霊木伐採と丸太運搬',
    client: '大工棟梁ハンス',
    location: '深緑の大樹海',
    description: '広大な樹海の中から適齢の霊木を探し当て、最も早い運び道を開拓して川まで下ろしてください。',
    hint: '広域を素早く索敵し、自在に運搬路を見出す機動力と発想が活きる',
    difficulty: 3,
    category: 'wind',
    durationDays: 1,
    weakness: 'wind',
    rewardGold: 132,
    rewardProsperity: 58,
    rewardExp: 84,
    successLogs: [
      '木の上から大樹海全体を見渡して極上の霊木群を発見し、滑車路を一気に組んで運びきった。',
      '風の流れから川への最短ルートを割り出し、通常の半分の時間で丸太を届けた。',
      '森の魔物を気配で避けながら軽快に搬出を終え、街の建築が一気に進んだ。',
    ],
    failureLogs: [
      '運搬途中の斜面で丸太が滑り落ち、回収を諦めて引き返す羽目になった。',
      '森の奥で縄張りを持つ大猪に追われ、道具を残して撤退した。',
      '枝道に入り込みすぎて方角を見失い、搬出作業を中断した。',
    ],
    ongoingLogs: [
      '樹海の高台から適齢の霊木を探し出し、伐採地点に目印の旗を立てている。',
      '川までの斜面に木滑りの簡易ルートを切り開き、搬出準備を進行中。',
      '風向きを頼りに迷いの森を抜け、残る丸太の運搬を続けている。',
    ],
  },
  {
    title: '風鳴りの尖塔・嵐鷲の王討伐',
    client: '飛空郵便協会',
    location: '風鳴りの尖塔',
    description: '輸送路を妨害する巨大な嵐の魔鳥を撃墜してください。暴風域での高所戦闘になります。',
    hint: '荒れ狂う風さえ遊び場にする自由な身のこなしが活きる',
    difficulty: 4,
    category: 'wind',
    durationDays: 1,
    weakness: 'wind',
    rewardGold: 195,
    rewardProsperity: 82,
    rewardExp: 120,
    successLogs: [
      '尖塔の螺旋階段と暴風を巧みに利用し、嵐鷲の翼を捉えて見事に撃墜した。',
      '予想外の角度から飛び移る奇策が嵌り、空の王者を無力化した。',
      '風に身を預ける柔軟な回避で羽根の嵐を凌ぎ、決定打を叩き込んだ。',
    ],
    failureLogs: [
      '暴風に足場を奪われ、尖塔の途中から引き返すほかなくなった。',
      '急旋回する嵐鷲に翻弄され、装備を飛ばされて撤退した。',
      '落雷を伴う突風に阻まれ、頂上へ辿り着けなかった。',
    ],
    ongoingLogs: [
      '尖塔の中層で風向きを読みながら、嵐鷲の王が巣へ戻る時刻を待っている。',
      '輸送路の信号旗を守りつつ、塔の上層へロープを張る作業を進めている。',
      '雛鳥の警戒を掻い潜り、山頂の巣棚へ迫っている。',
    ],
  },
  {
    title: '天空の浮島・災厄の嵐竜テンペスト',
    client: '都市連合議長',
    location: '天空の浮島跡',
    description: '巨大な竜巻を纏う空の覇者が接近中です。浮島を飛び回る常識外の空中戦が求められます。',
    hint: '常識外の戦場で自在に舞える自由・気まぐれな発想が要',
    difficulty: 5,
    category: 'wind',
    durationDays: 1,
    weakness: 'wind',
    rewardGold: 325,
    rewardProsperity: 132,
    rewardExp: 185,
    successLogs: [
      '竜巻の上昇気流に自ら飛び込んで嵐竜の背へ乗り、見事な連撃で空の覇者を退けた。',
      '型破りな立体機動が災厄の竜を翻弄し、浮島跡の決戦を制した。',
      '風と一体化したような身のこなしで落雷を躱し、竜の角を折り取った。',
    ],
    failureLogs: [
      '暴風の壁に弾き返され、浮島から落下しかけて急ぎ帰還した。',
      '竜巻に武器を奪われ、攻め手を失って撤退を余儀なくされた。',
      '高高度の薄気と嵐に体力を奪われ、決戦前に退いた。',
    ],
    ongoingLogs: [
      '浮島跡の崩れた塔から風凧を揚げ、嵐竜の飛行高度を測っている。',
      '気流の変化に合わせて奇襲ポイントを移動しながら機会を窺っている。',
      '竜巻の外周を回り込み、嵐の目へ突入する準備を進めている。',
    ],
  },

  // =========================================================
  // 4. 地 (earth): 防衛・採掘・難所踏破 (8 quests)
  // =========================================================
  {
    title: '川辺の良質粘土と薪の切り出し',
    client: '鍛冶親方ドラン',
    location: '南の清流河川敷',
    description: '窯の補修に使う耐火粘土と、冬支度用の乾燥薪を重労働でまとめて確保してほしい。',
    hint: '重い荷を抱えて地道に作業を進められる堅実さが頼り',
    difficulty: 1,
    category: 'earth',
    durationDays: 1,
    weakness: 'earth',
    rewardGold: 48,
    rewardProsperity: 24,
    rewardExp: 35,
    successLogs: [
      '河岸の良質な粘土層を掘り当て、手早く薪を束ねて荷車二台分を運び込んだ。',
      '足場の悪い川辺でも安定した作業を続け、鍛冶場の窯をすぐ直せる量を揃えた。',
      '帰路の坂道も苦にせず荷を押し上げ、親方ドランから上乗せの礼を受け取った。',
    ],
    failureLogs: [
      '増水した川の流れに掘り場を流され、予定の半分も採れずに引き返した。',
      '荷車の車軸が重みに耐えきれず、資材を置いて戻る羽目になった。',
      '枯れ木の茂みから蜂の群れが飛び出し、作業を中断して撤収した。',
    ],
    ongoingLogs: [
      '河川敷の粘土層を掘り進めながら、荷車への積み込み作業を進めている。',
      '乾燥した広葉樹を選別して薪を束ね、夕方の搬出へ備えている。',
      '川辺の安全を確認しつつ、残りの粘土塊を切り出している。',
    ],
  },
  {
    title: '崩落しかけた山道バリケードの補修防衛',
    client: '峠の関所番',
    location: '東の山道関所',
    description: '土砂崩れで脆くなった山道の防柵を補修しつつ、工事が終わるまで魔物から守り抜いてください。',
    hint: '現場に留まって一歩も引かずに守り抜く堅実・頑固な粘りが要る',
    difficulty: 1,
    category: 'earth',
    durationDays: 1,
    weakness: 'earth',
    rewardGold: 50,
    rewardProsperity: 24,
    rewardExp: 36,
    successLogs: [
      '大石を積み上げて鉄壁の仮防壁を築き、寄ってきた山犬の群れも正面から押し返した。',
      '工兵さながらの手堅い杭打ちで山道を補強し、日没前に無事通行を再開させた。',
      '粘り強い守備で職人の作業を完璧に支え、関所番から厚く感謝された。',
    ],
    failureLogs: [
      '雨で緩んだ斜面が崩れ始め、防柵を完成させられず撤収した。',
      '魔物の体当たりで組んだばかりの丸太柵が壊れ、やり直しとなった。',
      '資材運びと防衛の両立に手こずり、日暮れまでに終わらなかった。',
    ],
    ongoingLogs: [
      '崩れかけた斜面に太い杭を打ち込み、周囲の警戒を続けている。',
      '岩塊を運んで基礎を固めながら、小魔物の接近を盾で退けている。',
      '補修作業の八割が完了し、仕上げの盛り土と安全確認を行っている。',
    ],
  },
  {
    title: '鉄鉱脈を塞ぐ甲殻獣の駆除',
    client: '鍛冶親方ドラン',
    location: '南西の試掘坑',
    description: '硬い甲羅を持つ魔物が鉱山を塞いでいます。狭い坑道で正面から押し切る力が必要です。',
    hint: '狭い坑道で一歩も引かない堅実・頑固な粘りが強みになる',
    difficulty: 2,
    category: 'earth',
    durationDays: 1,
    weakness: 'earth',
    rewardGold: 85,
    rewardProsperity: 38,
    rewardExp: 55,
    successLogs: [
      '狭い坑道に盾を並べ、甲殻獣の突撃を真正面から受け止めて甲羅を砕いた。',
      '支柱を傷つけないよう慎重かつ頑強に押し返し、鉱脈をまるごと奪還した。',
      '根比べの末に敵のスタミナを削りきり、親方ドランの笑顔を引き出した。',
    ],
    failureLogs: [
      '予想以上に硬い甲羅に武器が弾かれ、落盤の危険を感じて退避した。',
      '暗がりでの体当たりを食らい、隊列が崩れて坑口まで戻された。',
      '頑強な守りに押し負け、鉱脈の奥へ進むことができなかった。',
    ],
    ongoingLogs: [
      '坑道の支柱を補強しながら、甲殻獣の群れを少しずつ入口側へ誘い出している。',
      '硬い外殻に効く打撃点を検証しつつ、持久戦の構えで対峙を続けている。',
      '第一坑道の封鎖を解き、最奥に居座る大物との決着に備えている。',
    ],
  },
  {
    title: '北西氷結洞の長期採氷と魔物駆除',
    client: '保存庫管理人ガイル',
    location: '北西の氷結洞',
    description: '夏に備えた氷の切り出し護衛です。極寒の難所で2日間耐えながら作業を完遂してください。',
    hint: '過酷な環境でも根を上げず掘り抜く頑固な耐久力が頼り',
    difficulty: 2,
    category: 'earth',
    durationDays: 2,
    weakness: 'earth',
    rewardGold: 135,
    rewardProsperity: 56,
    rewardExp: 90,
    successLogs: [
      '二日間の極寒に微動だにせず氷スライムを防ぎきり、良質な氷塊を二台分確保した。',
      '氷壁の亀裂を補強しながら着実に採掘を進め、予定以上の採氷をやり遂げた。',
      '鉄壁の護衛のおかげで職人たちが安全に作業でき、過去最高の出来となった。',
    ],
    failureLogs: [
      '二日目の吹雪と氷スライムの増援に阻まれ、荷を捨てて命からがら下山した。',
      '凍りつく足場で荷車が滑落し、作業半ばで撤収した。',
      '奥の氷壁が崩落しかけ、採掘を断念して帰還することになった。',
    ],
    ongoingLogs: [
      '1日目の駆除を終えて洞窟入口に堅牢な風除けを組み、明日の本採掘に備えている。',
      '氷結洞の奥で陣形を固めながら、職人の採氷作業を順調に護衛している。',
      '半分の氷塊を切り出し終え、明朝の搬出に備えて荷車の点検を行っている。',
    ],
  },
  {
    title: '大河の古橋防衛とロックゴーレム戦',
    client: '土木ギルド長',
    location: '大河の古橋',
    description: '橋の補修が終わるまでの2日間、古代の石像から橋脚を守り抜いてください。',
    hint: '動じず持ち場を守り抜く堅実・頑固さが勝敗を分ける',
    difficulty: 3,
    category: 'earth',
    durationDays: 2,
    weakness: 'earth',
    rewardGold: 225,
    rewardProsperity: 92,
    rewardExp: 135,
    successLogs: [
      '二日間の昼夜を問わず橋脚の前線を守り抜き、補修完了と同時にゴーレムを粉砕した。',
      '頑強な防壁で橋への打撃をすべて受け止め、土木職人の作業を完璧に支えた。',
      '敵の重心を見抜いて川底へ崩し落とし、古橋の安全を盤石にした。',
    ],
    failureLogs: [
      'ゴーレムの巨腕を受け止めきれず、橋板の一部を砕かれて撤退した。',
      '二日目の夜襲に疲労が重なり、防衛線を下げざるを得なくなった。',
      '職人たちの退避を優先したため、討伐までは至らず引き返した。',
    ],
    ongoingLogs: [
      '橋の中央に簡易バリケードを築き、職人の石積み作業を守り続けている。',
      'ゴーレムの一撃を凌ぎながら、脚部の亀裂を少しずつ広げている。',
      '補修工程は七割完了。あと一晩、橋脚を守り抜けば任務達成となる。',
    ],
  },
  {
    title: '地下結晶洞の魔導原石採掘',
    client: '魔導具工房',
    location: '蒼穹の結晶洞',
    description: '街灯や結界石の材料となる魔導結晶を採掘してください。落盤リスクに耐える本格採掘です。',
    hint: '落盤を防ぎつつ硬い岩盤から着実に掘り出す堅実さが必須',
    difficulty: 3,
    category: 'earth',
    durationDays: 2,
    weakness: 'earth',
    rewardGold: 215,
    rewardProsperity: 88,
    rewardExp: 130,
    successLogs: [
      '坑道の支柱を完璧に組んで落盤を防ぎ、無傷の大結晶を多数掘り出した。',
      '二日間の掘削で一度の崩落も起こさず、街の魔導街灯を賄う原石を確保した。',
      '硬い岩盤を根気強く砕き抜いた手際が見事で、工房長から大絶賛された。',
    ],
    failureLogs: [
      '結晶が共鳴して小震動を起こし、坑道の安全のため退避するしかなかった。',
      '地中水の湧出に足場を奪われ、原石を抱えたまま撤退した。',
      '二日目の掘削で岩盤が想像以上に硬く、時間内に掘りきれなかった。',
    ],
    ongoingLogs: [
      '結晶洞の第一空洞を支柱で固めながら、良質な原石を掘り出している。',
      '地盤の揺れに備えて退避路を確保しつつ、最奥の大結晶脈へ掘り進めている。',
      '半分以上の原石を荷箱に収め、明日の搬出へ向けて坑道を補強している。',
    ],
  },
  {
    title: '黒鉄渓谷・重甲ベヒモス防衛線',
    client: '城塞司令官',
    location: '黒鉄の渓谷',
    description: '援軍到着までの3日間、渓谷の防衛線を維持して重甲ベヒモスを足止めしてください。',
    hint: '3日間微動だにしない堅実・頑固な精神力が求められる',
    difficulty: 4,
    category: 'earth',
    durationDays: 3,
    weakness: 'earth',
    rewardGold: 410,
    rewardProsperity: 175,
    rewardExp: 230,
    successLogs: [
      '三日三晩、一歩も防衛線を退くことなくベヒモスの突進を受け止めきり、援軍と共に撃破した。',
      '岩壁を利用した完璧な塹壕陣地を築き、城塞を守り抜いた英雄として称えられた。',
      '頑固なまでの粘り腰で巨獣の体力を削り続け、街に平和をもたらした。',
    ],
    failureLogs: [
      '二日目の大突撃で防壁が砕かれ、渓谷を放棄して城塞へ退却した。',
      '三日目の夜半に疲労が限界を超え、陣地を維持できず撤収した。',
      '巨獣の地震攻撃に足元を崩され、負傷者を抱えて引き上げた。',
    ],
    ongoingLogs: [
      '黒鉄渓谷の防壁を積み直しつつ、ベヒモスの二度目の突進を食い止めている。',
      '険しい岩場で交代しながら仮眠を取り、頑強な防衛陣を維持している。',
      '援軍の狼煙を確認。最終日の総攻撃まであと少し、持ち場を守り続けている。',
    ],
  },
  {
    title: '太古竜眠る秘境のオリハルコン採掘',
    client: '伝説武器鍛冶師',
    location: '竜眠の秘境鉱脈',
    description: '過酷な秘境を踏破し、古竜の吐息が結晶化した伝説の超硬金属を掘り出してください。',
    hint: '難所を踏破し伝説の硬岩を砕き切る揺るがぬ意志と腕力が不可欠',
    difficulty: 5,
    category: 'earth',
    durationDays: 1,
    weakness: 'earth',
    rewardGold: 340,
    rewardProsperity: 142,
    rewardExp: 192,
    successLogs: [
      '溶岩帯と落石の秘境を踏破し、鉄槌の一撃でオリハルコンの大塊を割り出した。',
      '古竜の震動にも怯まない頑健な足腰で鉱脈を掘り抜き、無事生還を果たした。',
      '伝説に謳われる純銀色の鉱石を持ち帰り、街の鍛冶屋たちが沸き立った。',
    ],
    failureLogs: [
      '秘境の熱気と落石に阻まれ、鉱床へ辿り着く前に撤退した。',
      'あまりに硬い岩盤に槌が折れ、時間切れで山を下りた。',
      '地盤崩落の予兆を受け、安全のため掘り出しを断念した。',
    ],
    ongoingLogs: [
      '竜眠の秘境へ踏み込み、崩落しやすい崖沿いの難所を進んでいる。',
      '堅牢な杭を打ち込みながら、オリハルコンの露頭を慎重に切り出し中。',
      '目標の鉱塊を確保し、安全な帰路を確保するため足場を固めている。',
    ],
  },

  // =========================================================
  // 5. 光 (light): 住民保護・護衛・浄化 (8 quests)
  // =========================================================
  {
    title: '街道の荷馬車護衛と落石除去',
    client: '行商人トマス',
    location: '南の切り通し',
    description: '旅人と商隊を守るため、小鬼を追い払いながら荷馬車を安全に村まで護衛してください。',
    hint: '市民の暮らしと約束を誠実に守り抜く生真面目さが頼り',
    difficulty: 1,
    category: 'light',
    durationDays: 1,
    weakness: 'light',
    rewardGold: 50,
    rewardProsperity: 24,
    rewardExp: 35,
    successLogs: [
      '商隊を先導して落石を一つずつ丁寧に退け、小鬼から荷主を完全に守り切った。',
      '荷馬車の周囲を隙間なく護衛し、一人の怪我人も出さず切り通しを通過した。',
      '住民への優しい声掛けと確実な仕事ぶりで、行商人たちから深い信頼を得た。',
    ],
    failureLogs: [
      '小鬼の投石から馬車を守ろうとして陣形が乱れ、引き返す羽目になった。',
      '落石の処理に手こずる間に背後を突かれ、負傷者を出して撤退した。',
      '道の安全を保てず、商隊ごと村へ逆戻りした。',
    ],
    ongoingLogs: [
      '切り通しの大岩を退けながら、荷馬車と御者の安全を見守っている。',
      '商隊を安全な窪地へ誘導し、周辺の警戒と道の補修を進めている。',
      '小鬼の斥候を退けつつ、残る街道区間の護衛を続けている。',
    ],
  },
  {
    title: '古い礼拝堂の夜光虫と幽霊騒ぎ',
    client: '神官セシル',
    location: '村の旧礼拝堂',
    description: '地下室から不気味な呻き声が聞こえます。礼を尽くして鎮魂と浄化を行ってください。',
    hint: '祈りと手順を疎かにしない生真面目さが通じる',
    difficulty: 1,
    category: 'light',
    durationDays: 1,
    weakness: 'light',
    rewardGold: 50,
    rewardProsperity: 24,
    rewardExp: 35,
    successLogs: [
      '古文書通りの鎮魂手順を丁寧に踏み、迷える霊体を穏やかに送り届けた。',
      '荒らされていた祭壇を清め直してから地下室へ入り、騒ぎを完全に鎮めた。',
      '生真面目な見回りで抜け落ちていた供物台を発見し、異変の根を断った。',
    ],
    failureLogs: [
      '地下室の冷気と呻き声に気押され、祭具を取り落として飛び出してしまった。',
      '鎮魂の作法を途中で飛ばしてしまい、怒った霊体に押し返された。',
      '暗闇で足場を踏み外し、調査を打ち切って帰還した。',
    ],
    ongoingLogs: [
      '礼拝堂の祭壇を清掃しながら、地下室に遺された古い記録を解読している。',
      '神官セシルと連絡を取りつつ、夜間の霊的反応を一つずつ記録している。',
      '地下第一区画の浄化を終え、最奥の納骨室へ向かう準備を整えている。',
    ],
  },
  {
    title: '炭焼き小屋のボヤ鎮火と警戒',
    client: '木こりバルド',
    location: '東の森の作業場',
    description: '炎の精霊による山火事が迫っています。作業員たちを保護しながら被害拡大を防いでください。',
    hint: '住民の避難と防火手順を疎かにしない正義感・生真面目さが要る',
    difficulty: 2,
    category: 'light',
    durationDays: 1,
    weakness: 'light',
    rewardGold: 82,
    rewardProsperity: 36,
    rewardExp: 56,
    successLogs: [
      '木こり全員を迅速かつ丁寧に避難させた上で、延焼帯を抑えて山火事を食い止めた。',
      '迷子の子供まで見つけ出して保護しつつ、精霊を鎮めて森と作業場を守り抜いた。',
      '住民保護と消火活動の手順を寸分違わずやり遂げ、村中から感謝された。',
    ],
    failureLogs: [
      '住民の誘導に時間を取られ、火の手が小屋の一部へ広がってしまった。',
      '煙に巻かれた作業員を背負って脱出するのが精一杯だった。',
      '水の段取りが追いつかず、作業場から引き上げる結果となった。',
    ],
    ongoingLogs: [
      '作業員たちを安全な広場へ誘導し、森への延焼を防ぐ防火帯を広げている。',
      '残る住民がいないか小屋の周辺を確認しつつ、消火と精霊の鎮静を進行中。',
      '炎の勢いを抑え込み、残り火の完全な点検を行っている。',
    ],
  },
  {
    title: '月影の森の巡礼路護衛',
    client: '修道院長アン',
    location: '西の巡礼街道',
    description: '隣村へ向かう巡礼団を往復2日間護衛してください。道中の礼儀と安全が重んじられます。',
    hint: '長旅でも規律を乱さない正義感・生真面目さが信頼される',
    difficulty: 2,
    category: 'light',
    durationDays: 2,
    weakness: 'light',
    rewardGold: 140,
    rewardProsperity: 62,
    rewardExp: 92,
    successLogs: [
      '二日間の道中、一度も隊列を乱さず夜の魔物も退け、巡礼団を完璧に送り届けた。',
      '老いた巡礼者への気配りも欠かさず、隣村との信頼関係が大きく深まった。',
      '夜営の結界を丁寧に張り続け、全員が安心して眠れる旅路を実現した。',
    ],
    failureLogs: [
      '夜襲を受けた際に巡礼団の荷馬車が破損し、予定を切り上げて引き返した。',
      '長距離行軍の疲労から見張りが疎かになり、魔物の侵入を許してしまった。',
      '悪天候と魔物の妨害が重なり、護衛を完遂できず村へ戻った。',
    ],
    ongoingLogs: [
      '隣村の聖堂へ無事到着。一泊の休息を取り、明朝に復路の護衛へ出発する。',
      '巡礼団とともに宿営地へ入り、夜間の見張りと魔除けの灯火を維持している。',
      '街道の難所を無傷で越え、順調な行程で目的地の鐘楼を望む位置まで来た。',
    ],
  },
  {
    title: '古戦場に蘇った腐敗樹精の討伐',
    client: '領主代理カレン',
    location: '嘆きの古戦場',
    description: '怨念を吸って暴走した大樹精を浄化討伐し、古戦場一帯の穢れを清めてください。',
    hint: '穢れに呑まれない強い正義感と浄化の祈りが鍵になる',
    difficulty: 3,
    category: 'light',
    durationDays: 1,
    weakness: 'light',
    rewardGold: 130,
    rewardProsperity: 56,
    rewardExp: 84,
    successLogs: [
      '聖別された刃と清めの祈りで腐敗の核を浄化し、古戦場に安らかな静けさを取り戻した。',
      '暴走する根を一つずつ鎮めながら幹の核を祓い、周囲の森への汚染を食い止めた。',
      '戦没者の慰霊も丁寧に行いつつ樹精を昇華させ、領主代理から厚く称えられた。',
    ],
    failureLogs: [
      '無数の根と瘴気に押され、浄化を終えられないまま撤退した。',
      '腐敗の胞子を吸い込んで動きが鈍り、引き返すことになった。',
      '樹精の再生力に押し切られ、時間切れで古戦場から退避した。',
    ],
    ongoingLogs: [
      '古戦場の外周に聖火を灯し、腐敗の広がりを食い止めている。',
      '絡みつく枝を払いながら、中心に居座る大樹精の浄化ポイントへ迫っている。',
      '聖水と清めの符を整え、最奥の核を昇華させる準備を進めている。',
    ],
  },
  {
    title: '旧貴族の地下墓所・死霊騎士の鎮魂',
    client: '大聖堂の使者',
    location: '旧貴族の地下墓所',
    description: '封印が緩み、闇の眷属が溢れ出しています。正しい手順で鎮魂と浄化を行ってください。',
    hint: '邪気に屈しない強い正義感・生真面目さが切り札になる',
    difficulty: 3,
    category: 'light',
    durationDays: 1,
    weakness: 'light',
    rewardGold: 135,
    rewardProsperity: 58,
    rewardExp: 85,
    successLogs: [
      '揺るがぬ信念と聖別の祈りで死霊騎士の剣を封じ、奥の祭壇を清め直した。',
      'すべての棺の封印を漏れなく点検し、悪霊の流出を完全に止めた。',
      '死者の尊厳を守りながら礼を以て鎮め、大聖堂の使者から深く感謝された。',
    ],
    failureLogs: [
      '死霊騎士の重い一撃と冷気に押され、封印扉を閉めるのが精一杯だった。',
      '呪いの霧で視界を遮られ、祭壇まで辿り着けず引き返した。',
      '眷属の数が想定を上回り、負傷者を抱えて地上へ脱出した。',
    ],
    ongoingLogs: [
      '地下第一層の棺を一つずつ聖別し、最奥の礼拝室へ歩を進めている。',
      '死霊騎士の巡回経路を把握し、決戦に備えて聖水の準備を整えた。',
      '使者から預かった封印石を柱へ嵌め込み、残る呪いの核を探索中。',
    ],
  },
  {
    title: '沈黙の古代神殿・深淵の怨霊王',
    client: '王国調査団',
    location: '沈黙の古代神殿',
    description: '闇の霧が街へ流れ込みつつあります。神殿最奥の怨霊王を聖なる力で祓ってください。',
    hint: '誘惑や恐怖に屈しない正義感・生真面目さが道を開く',
    difficulty: 4,
    category: 'light',
    durationDays: 1,
    weakness: 'light',
    rewardGold: 205,
    rewardProsperity: 86,
    rewardExp: 125,
    successLogs: [
      '囁かれる甘言をすべて跳ね除け、真っ直ぐな光の刃で怨霊王を昇華させた。',
      '神殿の壊れた灯台を一つずつ灯し直してから祭壇へ迫り、深淵の霧を晴らした。',
      '揺るぎない連帯で恐怖を克服し、古代神殿の封印を完全に取り戻した。',
    ],
    failureLogs: [
      '闇の霧が放つ幻覚に惑わされ、仲間同士の連携を崩して脱出した。',
      '怨霊王の呪詛に押し負け、神殿の入口まで退却を強いられた。',
      '聖遺物の灯火が消えてしまい、暗闇から撤収するしかなかった。',
    ],
    ongoingLogs: [
      '古代神殿の外廊に灯火を並べ、闇の霧を押し戻しながら内部を調査中。',
      '調査団が残した石碑を解読し、怨霊王の部屋へ続く封印扉を開けている。',
      '清めの陣を張り終え、最奥の間への突入タイミングを計っている。',
    ],
  },
  {
    title: '大坑道最深部・千年アダマン巨兵',
    client: 'ドワーフ長老会',
    location: '大坑道最深部',
    description: '暴走した古代の守護兵器から坑夫たちを保護し、2日間かけて動力炉を封印してください。',
    hint: '住民と仲間を守り抜く崇高な使命感と規律ある連係が要',
    difficulty: 5,
    category: 'light',
    durationDays: 2,
    weakness: 'light',
    rewardGold: 560,
    rewardProsperity: 225,
    rewardExp: 280,
    successLogs: [
      '取り残された坑夫全員を安全に救出した上で、古代封印式を寸分違わず発動し巨兵を鎮めた。',
      '二日間の護衛戦を無犠牲で守り抜き、アダマン巨兵の暴走核を聖なる楔で封じた。',
      '自己犠牲も厭わぬ気高い働きで都市基盤を守り切り、長老会から英雄として称えられた。',
    ],
    failureLogs: [
      '巨兵の鉄槌に押され、坑夫たちの退避を優先して深部から撤退した。',
      '封印儀式の直前で坑道が崩落を始め、全員の安全のため引き返した。',
      '強固な装甲を突破できず、負傷者を抱えて地上へ戻った。',
    ],
    ongoingLogs: [
      '最深部に取り残された坑夫たちを安全な避難坑道へ誘導している。',
      'ドワーフ工兵と規律ある連携を組み、巨兵の進路を封じる結界陣を構築中。',
      '初日で住民保護を完了。明日、古代封印具を用いて巨兵を完全に停止させる。',
    ],
  },

  // =========================================================
  // 6. 闇 (dark): 裏事情・治安・回収 (8 quests)
  // =========================================================
  {
    title: '密輸業者の隠し倉庫見張りと回収',
    client: '自警団長ロイド',
    location: '川沿いの廃倉庫',
    description: '盗品が隠されているらしい倉庫の中身を、騒ぎ立てずに回収してほしい。',
    hint: '情に流されず淡々と仕事を片付ける現実主義者が向く',
    difficulty: 1,
    category: 'dark',
    durationDays: 1,
    weakness: 'dark',
    rewardGold: 55,
    rewardProsperity: 20,
    rewardExp: 35,
    successLogs: [
      '見張りの交代時刻を冷徹に突き、無言で鍵を外して盗品箱を丸ごと押収した。',
      '密輸業者の口車に一切乗らず、証拠品だけを淡々と荷車へ積み込んで引き上げた。',
      '余計な戦闘を避けて退路を塞ぎ、最短の手間で依頼を完了させた。',
    ],
    failureLogs: [
      '相手の罠に嵌って時間を浪費し、品物を運び出される前に踏み込めなかった。',
      '交渉を仕掛けられて足並みが乱れ、逃げられた挙げ句に怪我を負った。',
      '裏口の見落としから包囲され、手ぶらで退却する結果となった。',
    ],
    ongoingLogs: [
      '川沿いの倉庫を遠巻きに監視し、荷の出し入れを行う人物の顔を控えている。',
      '夜間の潜入に備えて錠前の構造を調べ、撤収用の小舟を川岸へ手配した。',
      '一部の木箱を確保し、残る帳簿の隠し場所を割り出すため張込みを継続中。',
    ],
  },
  {
    title: '悪徳商人の違法帳簿の極秘回収',
    client: '商業組合監査役',
    location: '市場裏の商会執務室',
    description: '表沙汰にできない不正取引の証拠帳簿を、騒ぎを起こさず事務的に回収してください。',
    hint: '良心や同情を挟まず合理的に処理する現実主義・ドライさが向く',
    difficulty: 1,
    category: 'dark',
    durationDays: 1,
    weakness: 'dark',
    rewardGold: 58,
    rewardProsperity: 20,
    rewardExp: 36,
    successLogs: [
      '番頭の買収と合鍵の複製を迷いなく使い、誰も気づかぬうちに裏帳簿をすり替えた。',
      '金庫の仕掛けを静かに開け、指定された書類だけを抜き取って足跡も消した。',
      '商人の言い訳や賄賂に一切関心を示さず、監査役へ完璧な証拠を提出した。',
    ],
    failureLogs: [
      '護衛の私兵と鉢合わせし、帳簿に触れる前に窓から脱出する羽目になった。',
      '偽物の帳簿を掴まされて時間切れとなり、手ぶらで引き上げた。',
      '警戒を強めた商人が書類を移動させており、空振りに終わった。',
    ],
    ongoingLogs: [
      '商会執務室の灯りが消える時間帯を測り、裏通りの見張りを買収している。',
      '金庫室の構造を調べ上げ、書類のすり替え手順を淡々と進めている。',
      '第一の帳簿を確認し、奥の隠し棚にある契約書を探している。',
    ],
  },
  {
    title: '闇市に流れた偽造ギルド証の回収',
    client: '商業組合書記',
    location: '廃坑道裏の取引場',
    description: '偽造証を扱うブローカーと接触し、原版ごと回収してください。綺麗事では済みません。',
    hint: '脅しにも泣き落としにも動じない現実主義・ドライさが必要',
    difficulty: 2,
    category: 'dark',
    durationDays: 1,
    weakness: 'dark',
    rewardGold: 95,
    rewardProsperity: 34,
    rewardExp: 58,
    successLogs: [
      '相手の弱みを冷静に突き、血を一滴も流さずに偽造原版と名簿を巻き上げた。',
      '買い手を装って取引場へ入り、逃げ道を塞いだ上で淡々と品物を回収した。',
      '裏社会の相場を踏まえた現実的な交渉で、余計な恨みを買わずに決着させた。',
    ],
    failureLogs: [
      'ブローカーに正体を見破られ、偽造品を持ち逃げされてしまった。',
      '護衛のならず者との小競り合いに巻き込まれ、深手を負って撤退した。',
      '取引場所の罠に気づくのが遅れ、成果なしで引き上げる結果となった。',
    ],
    ongoingLogs: [
      '取引場の出入りを監視し、偽造原版を保管している仲介人の特定を進めている。',
      '買い手役の接触に成功し、明日夜の受け渡し現場を押さえる手筈を整えた。',
      '関係者の足取りを静かに追い、逃げ道を断つための包囲網を敷いている。',
    ],
  },
  {
    title: '駆け落ち貴族の連れ戻しと口止め工作',
    client: '伯爵家の執事',
    location: '港町の安宿',
    description: '町へ逃げ出したご令嬢と相手を別れさせ、噂が広まらぬよう手際よく連れ戻してください。',
    hint: '甘い同情や正義感では割り切れないドライな仕事ぶりが求められる',
    difficulty: 2,
    category: 'dark',
    durationDays: 1,
    weakness: 'dark',
    rewardGold: 100,
    rewardProsperity: 34,
    rewardExp: 60,
    successLogs: [
      '相手に適切な手切れ金と条件を淡々と突きつけ、波風を立てず令嬢を馬車へ乗せた。',
      '宿の主人に口止め料を握らせて噂の芽を摘み、執事の要望通りに一件を片付けた。',
      '感傷的な説得には目もくれず、最も効率的な手口で即日任務を完了した。',
    ],
    failureLogs: [
      '令嬢に裏口から逃げられ、港町じゅうを探し回ったが見つからなかった。',
      '雇われ用心棒の反撃を受け、騒ぎが大きくなって撤退を強いられた。',
      '相手の男がすでに船で出航しており、交渉が成立しなかった。',
    ],
    ongoingLogs: [
      '港町の宿帳を金で買い取り、二人の滞在部屋を静かに特定した。',
      '逃走用の馬車を押さえつつ、相手の男を別室へ呼び出す準備を進めている。',
      '目撃者の口止め手配を終え、連れ戻しの段取りを実行に移している。',
    ],
  },
  {
    title: '領主間の密書奪還と証拠隠滅',
    client: '匿名依頼人',
    location: '国境の関所裏',
    description: '盗賊団に渡った厄介な密書を取り戻し、取引記録を跡形もなく抹消してください。',
    hint: '余計な詮索をせず条件通りに動く現実主義・ドライさが不可欠',
    difficulty: 3,
    category: 'dark',
    durationDays: 1,
    weakness: 'dark',
    rewardGold: 145,
    rewardProsperity: 48,
    rewardExp: 85,
    successLogs: [
      '感情を挟まず最短経路で頭目の天幕へ踏み込み、密書と帳簿だけを回収して消えた。',
      '盗賊団内部の利害対立を巧みに突き、仲間割れを起こさせて労せず奪還した。',
      '証拠の灰すら残さず処理を終え、依頼人からの満額報酬を受け取った。',
    ],
    failureLogs: [
      '関所の兵と盗賊双方に動きを察知され、密書に手を触れる前に撤収した。',
      '罠の仕掛けられた偽箱を掴まされ、逃走時に手傷を負った。',
      '時間切れで取引が成立してしまい、追跡を断念した。',
    ],
    ongoingLogs: [
      '関所裏の宿場町に潜伏し、密書を持つ使者の宿泊先を突き止めている。',
      '盗賊団の見張りへ偽情報を流し、警備の手薄になる時間帯を作っている。',
      '帳簿の保管庫へ接近中。明朝の交代隙を突いて奪還する予定。',
    ],
  },
  {
    title: '天空渓谷のミスリル鉱脈採掘',
    client: '秘密取引商ギルド',
    location: '天空の白銀渓谷',
    description: '領主の徴税を逃れた非公式の隠し鉱脈から、極秘裏にミスリル原鉱を運び出してください。',
    hint: '表沙汰にできない極秘任務を割り切ってこなせる現実主義が頼り',
    difficulty: 3,
    category: 'dark',
    durationDays: 1,
    weakness: 'dark',
    rewardGold: 150,
    rewardProsperity: 50,
    rewardExp: 86,
    successLogs: [
      '徴税官の巡回時間を正確に外し、無申告の極上ミスリル鉱を丸ごと運び出した。',
      '谷間の見張りを小金で買収して通行を黙認させ、一戦も交えず荷を届けた。',
      '作業の痕跡を綺麗に隠して渓谷を引き上げ、秘密商から厚い報酬を得た。',
    ],
    failureLogs: [
      '領主軍の巡回隊と鉢合わせになり、鉱石を隠して手ぶらで退避した。',
      '渓谷の突風で荷袋が割れ、回収を諦めて撤収した。',
      '取引相手の裏切りで危険が迫り、採掘を中断して戻った。',
    ],
    ongoingLogs: [
      '徴税官の目を盗んで渓谷の裏道に入り、隠し鉱脈の露頭を切り出している。',
      '原鉱を偽装用の炭袋へ詰め替え、夜間の搬出時刻を待っている。',
      '口封じと買い取りの交渉を終え、最後の荷を下ろしている。',
    ],
  },
  {
    title: '貴族派閥の私兵団武装解除と密約確保',
    client: '王都監察官',
    location: '辺境伯の別邸',
    description: '反乱を企む貴族の別邸へ潜入し、私兵団の指揮官と密約書を押さえてください。',
    hint: '名声より実利と確実性を選ぶ現実主義・ドライさが不可欠',
    difficulty: 4,
    category: 'dark',
    durationDays: 2,
    weakness: 'dark',
    rewardGold: 340,
    rewardProsperity: 130,
    rewardExp: 185,
    successLogs: [
      '二日間にわたり私兵の給料未払いを煽って内応を引き出し、一戦もせず指揮官を拘束した。',
      '最も合理的な侵入経路を選び抜き、執事室から密約書一式を鮮やかに奪取した。',
      '貴族の命乞いに一切耳を貸さず、監察官へ証拠と身柄を引き渡した。',
    ],
    failureLogs: [
      '別邸の私兵に包囲網を敷かれ、密約書を確保できないまま夜陰に紛れて撤退した。',
      '寝返り工作が露見し、二日目の夜に激しい追撃を受けて負傷した。',
      '金庫の二重罠に引っかかり、警報を鳴らされて引き上げた。',
    ],
    ongoingLogs: [
      '別邸の庭園に潜み、私兵の巡回経路と執事室の灯りを二晩続けて記録中。',
      '不満を持つ古参兵へ接触を試み、無血開城に向けた裏交渉を進めている。',
      '別邸の裏門を確保し、明夜の密約書奪取に向けて機材を整えた。',
    ],
  },
  {
    title: '禁呪取引組織の本拠地壊滅',
    client: '王立情報局',
    location: '地下運河の隠し砦',
    description: '3日間かけて地下運河の闇組織へ潜入し、禁呪の核と首謀者を容赦なく処理してください。',
    hint: '敵の言葉に一瞬も情を動かされない現実主義・ドライさが必須',
    difficulty: 5,
    category: 'dark',
    durationDays: 3,
    weakness: 'dark',
    rewardGold: 620,
    rewardProsperity: 230,
    rewardExp: 300,
    successLogs: [
      '三日間、組織の一員になりきって幹部の信頼を得た瞬間、全員を拘束して禁呪を回収した。',
      '金と保身をちらつかせて幹部同士を裏切らせ、最小の労力で砦を瓦解させた。',
      '感情を一切見せず淡々と任務を完遂し、王立情報局からも別格と評された。',
    ],
    failureLogs: [
      '三日目に潜入が露見し、地下運河へ飛び込んで辛うじて逃亡した。',
      '二重スパイの罠に嵌り、禁呪を奪われた上で追撃を受けて負傷した。',
      '幹部の逃亡を許してしまい、砦の証拠を焼かれて引き上げた。',
    ],
    ongoingLogs: [
      '地下運河の見張りを買収して砦内部へ潜入。幹部の会議時刻を割り出した。',
      '禁呪保管庫の鍵の複製を完了。明日の最終日に首謀者ごと一網打尽にする。',
      '組織内の不和を利用して警備を分散させ、撤収路の確保を終えた。',
    ],
  },
];

export const QUEST_POOL: QuestTemplate[] = [
  ...BASE_QUEST_POOL,
  ...EXTRA_QUEST_POOL,
  ...EXTRA_QUEST_POOL_V1_A,
  ...EXTRA_QUEST_POOL_V1_B,
];

export interface PartyTemplate {
  name: string;
  classTitle: string;
  originTag: string;
  membersNote: string;
  backstory: string;
  memberCount: number;
  element: ElementType;
  emblemId: number;
  trait: string;
}

export const PARTY_TEMPLATES: PartyTemplate[] = [
  {
    name: '紅蓮の剣団',
    classTitle: '前衛炎剣士隊',
    originTag: '道場出たての新人組',
    membersNote: '剣士2・槍士1・火術師1・荷物持ち1',
    backstory:
      '町外れの剣術道場を卒業したばかりの5人組。勢いと度胸は一人前だが実戦経験が浅いためLv.1からの出発となった。大所帯で食費や宿代がかさむため、仕事がないとすぐに懐が寂しくなる。',
    memberCount: 5,
    element: 'fire',
    emblemId: 0,
    trait: '大所帯で成長が早いが、待機に耐えられない',
  },
  {
    name: '蒼流の探索隊',
    classTitle: '魔導・治癒混成',
    originTag: '解散小隊の再編組',
    membersNote: '水魔導士1・治癒師1・斥候1',
    backstory:
      'かつて別の小隊が解散した際、生き残った慎重派の3人が意気投合して組んだ小隊。危険な賭けを避けて低難度の依頼ばかりこなしてきたためLv.1に留まっているが、蓄えがあり数日は仕事がなくとも暮らせる。',
    memberCount: 3,
    element: 'water',
    emblemId: 1,
    trait: '少人数で辛抱強く、長期の待機にも耐える',
  },
  {
    name: '翠風の疾走者',
    classTitle: '弓士・斥候ペア',
    originTag: '気ままな旅の相棒',
    membersNote: '長弓手1・軽装斥候1',
    backstory:
      '各地を渡り歩いてきた2人組だが、気まぐれに寄り道ばかりして実入りを伸ばせずにいるため実力はまだLv.1相当。2人だけの身軽な暮らしなので生活費が安く、仕事がなくても長く持ちこたえられる。',
    memberCount: 2,
    element: 'wind',
    emblemId: 2,
    trait: '最小人数で機動力があり、最長の待機日数を持つ',
  },
  {
    name: '岩鉄の盾兵団',
    classTitle: '重装騎士・槌士',
    originTag: '元・守備隊の同期組',
    membersNote: '重盾騎士2・戦槌使い1・工兵1',
    backstory:
      '村の自警団を任期満了で離れた4人が、そのまま冒険者へ転向した堅実な部隊。防衛戦ばかり担当して魔物討伐の経験が浅いためLv.1からの再出発だが、規律正しく頼もしい。',
    memberCount: 4,
    element: 'earth',
    emblemId: 3,
    trait: '鉄壁防衛型 · 成長と待機日数のバランスが良い',
  },
  {
    name: '白暁の聖騎士団',
    classTitle: '聖職者・祓魔師大隊',
    originTag: '神殿派遣の若手奉仕団',
    membersNote: '聖騎士2・僧侶2・祓魔師2',
    backstory:
      '大聖堂の教えに従い辺境へ派遣された6名の若手奉仕団。学問は優秀だが現場での実戦は初めてで、最初は低ランクから経験を積む必要がある。6名分の維持費が重く、毎日の実働が欠かせない。',
    memberCount: 6,
    element: 'light',
    emblemId: 4,
    trait: '最速で成長する大隊 · 毎回の実働が必須',
  },
  {
    name: '黒羽の請負人',
    classTitle: '隠密・交渉混成組',
    originTag: '元・商隊護衛の現実派',
    membersNote: '短剣使い1・情報屋1・クロスボウ手1',
    backstory:
      '損得勘定だけで動く3人組。以前は商隊の裏方ばかり引き受けておりギルド実績が白紙のためLv.1登録となった。無駄遣いを嫌うため小銭を貯め込んでおり、数日の待機なら平気で暮らせる。',
    memberCount: 3,
    element: 'dark',
    emblemId: 5,
    trait: '現実的な3人組 · 裏稼業や交渉依頼に強い',
  },
  {
    name: '熾火の双銃士',
    classTitle: '錬金砲術師組',
    originTag: '工房出身の試験部隊',
    membersNote: '火薬砲手2・装填手1',
    backstory:
      '鍛冶工房の試作火器を実戦投入するために組まれた3人組。火力は派手だが連携が未熟で、まずは安全な依頼で腕を慣らしている。火薬代がかかるものの人数が少なく数日はやりくりできる。',
    memberCount: 3,
    element: 'fire',
    emblemId: 0,
    trait: '堅実な3人組 · 大胆な攻めを得意とする',
  },
  {
    name: '霧雨の刃',
    classTitle: '氷結剣舞隊',
    originTag: '学院卒業の優等生組',
    membersNote: '魔法剣士2・氷術師1・支援士1',
    backstory:
      '王都の冒険者学院を卒業して地方へ赴任した4人組。座学の成績は優秀だが、実戦の場数を踏むため辺境のギルドで一から実績を積もうとしている。',
    memberCount: 4,
    element: 'water',
    emblemId: 1,
    trait: '4名連携で成長が速め · 中期待機が可能',
  },
  {
    name: '銀翼の遊撃団',
    classTitle: '軽装弓騎・風術隊',
    originTag: '街道巡回からの転属組',
    membersNote: '軽弓手2・風術師1・斥候1',
    backstory:
      '遠方の街道で盗賊追討を請け負っていた4人組。気分屋な面もあるが風を読む斥候術と機動戦に長け、長期遠征でも音を上げない。',
    memberCount: 4,
    element: 'wind',
    emblemId: 2,
    trait: '気ままな4人組 · 広域索敵と空戦を得意とする',
  },
  {
    name: '山嵐の重槍隊',
    classTitle: '堅陣槍兵・地術組',
    originTag: '鉱山防衛の歴戦組',
    membersNote: '重槍兵2・地術師1・鍛冶師1・運び手1',
    backstory:
      '山岳鉱山の崩落と魔物から坑夫を守り続けてきた5人組。頑固で融通は利かないが、防衛線や長期籠城戦での安定感は折り紙付き。',
    memberCount: 5,
    element: 'earth',
    emblemId: 3,
    trait: '5名編成の鉄壁隊 · 粘り強い防衛に強い',
  },
  {
    name: '黎明の守護剣',
    classTitle: '騎士・導師トリオ',
    originTag: '巡礼路の守護者',
    membersNote: '白銀騎士1・導師1・護衛弓手1',
    backstory:
      '地方の小さな修道院を守っていた生真面目な3人組。人数は控えめだが規律を重んじ、住民保護や悪霊鎮魂の依頼で高い信頼を得ている。',
    memberCount: 3,
    element: 'light',
    emblemId: 4,
    trait: '規律正しい3人組 · 住民保護と浄化が得意',
  },
  {
    name: '夜霧の清算屋',
    classTitle: '暗器・索敵ペア',
    originTag: '元・情報網の請負人',
    membersNote: '斥候1・交渉兼暗器使い1',
    backstory:
      '余計な理想論を嫌い、報酬と危険の釣り合いだけを見る2人組。少人数ゆえに生活費が極めて安く、面倒な裏仕事も淡々と片付ける。',
    memberCount: 2,
    element: 'dark',
    emblemId: 5,
    trait: '2名最小構成 · 低維持費で合理的な対処が得意',
  },
];

export const HERO_PARTY_TEMPLATE: PartyTemplate = {
  name: '暁光の勇者一行',
  classTitle: '勇者候補・均衡小隊',
  originTag: '旅立ちの勇者一行（大器晩成）',
  membersNote: '見習い勇者1・重装剣士1・精霊術師1・聖職者1',
  backstory:
    'いずれ大陸を脅かす災厄に立ち向かうため、辺境から歩み始めた4人組の勇者一行。序盤の成長は緩やかで手がかかる大器晩成型だが、他部隊が頭打ちになるLv.7を超えて唯一Lv.8へ到達する資質を秘める。契約解除も可能だが、一度手放すと二度と募集には現れない。',
  memberCount: 4,
  element: 'light',
  emblemId: 4,
  trait: '大器晩成型 · 唯一Lv.8へ到達可能（解雇後は再招集不可）',
};

export function createStarterParties(): AdventurerParty[] {
  const pool = [...PARTY_TEMPLATES];
  const partnerCandidates = pool.filter(
    (p) => p.element !== HERO_PARTY_TEMPLATE.element && p.memberCount >= 3 && p.memberCount <= 5
  );
  const partner =
    partnerCandidates[Math.floor(Math.random() * partnerCandidates.length)] ??
    pool[0];

  const starters: Array<{ tpl: PartyTemplate; isHeroParty: boolean }> = [
    { tpl: HERO_PARTY_TEMPLATE, isHeroParty: true },
    { tpl: partner, isHeroParty: false },
  ];

  return starters.map(({ tpl, isHeroParty }, idx) => ({
    id: isHeroParty ? 'party-starter-hero' : `party-starter-${idx + 1}`,
    name: tpl.name,
    classTitle: tpl.classTitle,
    originTag: tpl.originTag,
    membersNote: tpl.membersNote,
    backstory: tpl.backstory,
    memberCount: tpl.memberCount,
    level: 1,
    exp: 0,
    nextExp: getExpForNextLevel(1, isHeroParty),
    requiredReputation: getRequiredReputationForLevel(1),
    element: tpl.element,
    archetype: inferPartyArchetype({
      isHeroParty,
      classTitle: tpl.classTitle,
      element: tpl.element,
    }),
    emblemId: tpl.emblemId,
    trait: tpl.trait,
    condition: 'ready',
    recoveryDays: 0,
    activeMission: null,
    fatigue: 0,
    morale: isHeroParty ? 72 : 65,
    bondLevel: isHeroParty ? 22 : 15,
    satisfaction: isHeroParty ? 75 : 70,
    completedQuests: 0,
    isHeroParty,
    purseGold: isHeroParty ? 80 : 65,
    debt: 0,
    debtGraceWeeks: 0,
    underTierStreak: 0,
    npcBonusPowerPct: 0,
    npcBlockedQuestFaction: null,
    members: createMembersForParty(
      tpl.membersNote,
      tpl.memberCount,
      tpl.element,
      1,
      isHeroParty
    ),
  }));
}
