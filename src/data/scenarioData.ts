import {
  AdventurerParty,
  ElementType,
  NpcId,
  Quest,
  QuestCategory,
  ScenarioRoute,
  TownDevelopment,
} from '../types/game';
import {
  computeGuildPrereqPower,
  getRequiredPrereqPowerForChapter,
} from './archetypeData';

export interface ScenarioQuestTemplate {
  scenarioKey: string;
  scenarioChapter: number;
  scenarioStepLabel: string;
  isBoss: boolean;
  isFinalBoss?: boolean;
  bossTargetLevel?: number;
  bossTownDamage?: number;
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

export interface ScenarioChapterDef {
  chapter: number;
  requiredTownLevel: number;
  title: string;
  goalSummary: string;
  enemyName: string;
  enemySubtitle: string;
  prerequisites: ScenarioQuestTemplate[];
  bossQuest: ScenarioQuestTemplate;
}

export interface ScenarioRouteEnding {
  headline: string;
  summary: string;
  epilogueQuote: string;
}

export interface ScenarioRouteDef {
  route: ScenarioRoute;
  routeTitle: string;
  routeShortDesc: string;
  badgeLabel: string;
  chapters: ScenarioChapterDef[];
  ending: ScenarioRouteEnding;
}

export const ATTRIBUTE_TRIAL_UNLOCK_TOWN_LEVEL = 3;
export const ATTRIBUTE_TRIAL_THRESHOLD = 0;

export const ROUTE_ORDER: ScenarioRoute[] = [
  'fire',
  'water',
  'wind',
  'earth',
  'light',
  'dark',
];

export const CHAPTER_ONE: ScenarioChapterDef = {
  chapter: 1,
  requiredTownLevel: 1,
  title: '第1章 · 開拓村の窓口を軌道に乗せよ',
  goalSummary: '村の問題を解決し、宿場町へ発展させる。',
  enemyName: '暴れ大猪・牙王',
  enemySubtitle: '開拓村の畑と街道を荒らし回る巨大な獣の群れの長',
  prerequisites: [
    {
      scenarioKey: 'ch1_p1',
      scenarioChapter: 1,
      scenarioStepLabel: '第1章 連続任務 1/1',
      isBoss: false,
      title: '西街道・獣道の痕跡調査',
      client: '開拓村の村長ガルド',
      location: '村の西はずれ・獣道',
      description:
        'ここ数日、西街道沿いの畑が荒らされている。まずは足跡と巣の方角を特定し、群れの頭目がどこに潜んでいるか突き止めたい。',
      hint: '痕跡を丁寧に追う冷静な観察眼があると見落としなく特定できる。',
      difficulty: 1,
      category: 'water',
      durationDays: 1,
      weakness: 'water',
      rewardGold: 55,
      rewardProsperity: 75,
      rewardExp: 110,
      successLogs: [
        '足跡の向きと泥の乾き具合から、西の森奥にある大猪のねぐらを正確に突き止めた。',
        '周辺の見張り地点を押さえ、群れの移動時間まで記録して帰還した。',
        '農民たちへ安全な迂回路を案内しつつ、主の潜伏先を完全に特定した。',
      ],
      failureLogs: [
        '濃い霧に足跡をかき消され、肝心のねぐらの特定に至らなかった。',
        '偵察中に小型の獣と小競り合いになり、負傷して引き返した。',
        '調査記録の途中で雨に降られ、証拠を失って出直すことになった。',
      ],
      ongoingLogs: [
        '森の奥で獣道の分岐を慎重に辿っています。',
        '周辺の泥地から新しい足跡を採取しています。',
        '高台から群れの動きを監視しています。',
      ],
    },
  ],
  bossQuest: {
    scenarioKey: 'ch1_boss',
    scenarioChapter: 1,
    scenarioStepLabel: '第1章 討伐目標',
    isBoss: true,
    bossTargetLevel: 2,
    bossTownDamage: 80,
    title: '暴れ大猪・牙王討伐',
    client: '開拓村の防衛団',
    location: '西の森・大岩の巣穴',
    description:
      '調査で突き止めた獣群の主「牙王」がついに村へ近づいている。放置すれば開拓地が踏み荒らされて発展が損なわれるため、今ここで討伐を決めたい。',
    hint: '突進を受け止める堅実で粘り強い隊列を組めると安全に仕留められる。',
    difficulty: 2,
    category: 'fire',
    durationDays: 1,
    weakness: 'earth',
    rewardGold: 95,
    rewardProsperity: 130,
    rewardExp: 200,
    successLogs: [
      '大岩の地形を利用して牙王の突進を封じ、見事一撃で仕留めきった！',
      '罠と盾で動きを止め、開拓村を脅かしていた巨獣を完全に退治した。',
      '村総出の歓声の中、巨大な牙を戦利品として掲げて堂々と帰還した。',
    ],
    failureLogs: [
      '牙王の猛烈な突進に隊列を崩され、取り逃がしてしまった。',
      '深追いした先で手傷を負い、討伐を果たせず撤退した。',
      '罠を踏み抜かれ、開拓地の柵を壊されたまま逃走を許した。',
    ],
    ongoingLogs: [
      '西の森で牙王の群れを包囲し、決戦の時機を窺っています。',
      '巣穴の前に簡易防壁を築いて誘い出しを図っています。',
      '獣群の主と正面から対峙しています。',
    ],
  },
};

export const CHAPTER_TWO: ScenarioChapterDef = {
  chapter: 2,
  requiredTownLevel: 2,
  title: '第2章 · 宿場町を脅かす赤爪盗賊団',
  goalSummary: '街道を荒らす盗賊団の拠点と連絡網を絶ち、宿場町に平穏を取り戻す。',
  enemyName: '赤爪盗賊団の頭目・バルド',
  enemySubtitle: '宿場町の商隊を狙い、街の治安と発展を蝕む武装賊',
  prerequisites: [
    {
      scenarioKey: 'ch2_p1',
      scenarioChapter: 2,
      scenarioStepLabel: '第2章 連続任務 1/2',
      isBoss: false,
      title: '商隊襲撃現場の足取り追跡',
      client: '宿場町の商人組合',
      location: '東街道・枯れ木峠',
      description:
        '宿場町へ向かう補給馬車が赤爪盗賊団に襲われた。積み荷の行方と賊が引き揚げた隠し道の位置を洗い出したい。',
      hint: '現場検証と逃走経路の読み解きを得意とする慎重な部隊が向く。',
      difficulty: 2,
      category: 'water',
      durationDays: 1,
      weakness: 'water',
      rewardGold: 85,
      rewardProsperity: 110,
      rewardExp: 180,
      successLogs: [
        '車輪の轍と落ちていた赤布から、賊の合流地点と隠れ谷を割り出した。',
        '奪われた木箱の一部を回収し、盗賊団の連絡ルートを正確に地図へ落とした。',
        '峠の監視小屋を無力化し、次の調査への足掛かりを築いた。',
      ],
      failureLogs: [
        '賊の仕掛けた偽の轍に惑わされ、追撃が空振りに終わった。',
        '峠の待ち伏せに遭い、負傷者を抱えて引き返すことになった。',
        '証拠品を持ち帰る直前で夜盗の襲撃を受け、取り落とした。',
      ],
      ongoingLogs: [
        '枯れ木峠一帯の痕跡を丹念に追っています。',
        '襲撃された荷車の周囲から手がかりを集めています。',
        '隠れ谷へ続く山道の調査を進めています。',
      ],
    },
    {
      scenarioKey: 'ch2_p2',
      scenarioChapter: 2,
      scenarioStepLabel: '第2章 連続任務 2/2',
      isBoss: false,
      title: '街道の密偵連絡網の遮断',
      client: '宿場町の自警団長',
      location: '宿場町外郭・古宿跡',
      description:
        '盗賊団は町の中に密偵を紛れ込ませ、商隊の出立時刻を探っている。古宿跡の連絡拠点を急襲し、頭目の目と耳を潰してほしい。',
      hint: '裏の事情に通じ、無駄なく拠点を制圧できる現実主義の部隊が頼もしい。',
      difficulty: 2,
      category: 'dark',
      durationDays: 1,
      weakness: 'dark',
      rewardGold: 95,
      rewardProsperity: 120,
      rewardExp: 210,
      successLogs: [
        '密偵の暗号帳を押収し、頭目バルドの本拠地である赤岩砦の位置を特定した！',
        '古宿跡の連絡係を音もなく取り押さえ、盗賊団の情報網を完全に断ち切った。',
        '偽の連絡を流して敵の防衛を手薄にし、本隊討伐の準備を整えた。',
      ],
      failureLogs: [
        '密偵に気配を悟られ、暗号帳を燃やされた上で逃亡された。',
        '古宿跡の罠にはまり、煙幕に巻かれて取り逃がした。',
        '町の外れで揉み合いとなり、連絡網の完全遮断には至らなかった。',
      ],
      ongoingLogs: [
        '古宿跡に出入りする怪しい人物の尾行を続けています。',
        '夜の合図を見極めて連絡拠点への突入機会を窺っています。',
        '密偵の暗号書解読と身柄確保に動いています。',
      ],
    },
  ],
  bossQuest: {
    scenarioKey: 'ch2_boss',
    scenarioChapter: 2,
    scenarioStepLabel: '第2章 討伐目標',
    isBoss: true,
    bossTargetLevel: 3,
    bossTownDamage: 180,
    title: '赤爪盗賊団の頭目・バルド討伐',
    client: '宿場町評議会',
    location: '赤岩砦・最奥の間',
    description:
      '孤立した頭目バルドが逆上し、宿場町の倉庫群へ襲撃を仕掛けてきている。放置すれば街の発展度が大きく削られるため、本拠地を叩いて決着をつけよう。',
    hint: '砦の防御を真正面から突き崩す大胆な突破力があると一気に決まる。',
    difficulty: 3,
    category: 'fire',
    durationDays: 1,
    weakness: 'fire',
    rewardGold: 190,
    rewardProsperity: 260,
    rewardExp: 380,
    successLogs: [
      '赤岩砦の門を破り、頭目バルドを捕縛して奪われた財宝をすべて取り戻した！',
      '炎を恐れぬ突撃で盗賊団を一掃し、宿場町の街道に完全な安全を取り戻した。',
      '討伐の功績が王都の街道筋にも響き渡り、交易都市への発展が見えてきた！',
    ],
    failureLogs: [
      '砦の罠とバルドの猛攻に押し戻され、撤退を余儀なくされた。',
      '盗賊団の逆襲により宿場町の倉庫が荒らされ、発展度が損なわれた。',
      '手傷を負って引き揚げ、再度討伐態勢を整えることになった。',
    ],
    ongoingLogs: [
      '赤岩砦の城壁前で盗賊団の残党と交戦しています。',
      'バルドの立てこもる本丸へ向け、突破口を切り拓いています。',
      '砦の最奥で盗賊団頭目と最終決着をつけています。',
    ],
  },
};

export const MAIN_FINAL_BOSS_KEY = 'main_ch5_final_boss';

export const MAIN_STORY_ENDING: ScenarioRouteEnding = {
  headline: '「深淵王・ノクスアーク」を討ち、夜明けを取り戻しました！',
  summary:
    '開拓村の窓口から始まった日誌は、多くの勢力の思惑と人々の協力を経て、星蝕の祭壇へと辿り着きました。深淵の王を討ったあなたの采配は、辺境の街を大陸の夜明けを告げる灯台へと変えたのです。',
  epilogueQuote:
    '「勢力の均衡も、部隊の信頼も、一冊の受付日誌から生まれた。夜明けを選んだのは、あなたの判断だった。」',
};

export const CHAPTER_THREE: ScenarioChapterDef = {
  chapter: 3,
  requiredTownLevel: 3,
  title: '第3章 · 目覚めた深淵の使徒',
  goalSummary: '封鎖された街道を開き、深淵の使徒グラヴォスを討ち果たす。',
  enemyName: '深淵の使徒・グラヴォス',
  enemySubtitle: '地下の封印を破り、瘴気の獣たちを率いて街道を閉ざす使徒',
  prerequisites: [
    {
      scenarioKey: 'main_ch3_p1',
      scenarioChapter: 3,
      scenarioStepLabel: '第3章 前提任務 (★4)',
      isBoss: false,
      title: '封鎖街道・瘴気の源を断て',
      client: '交易都市評議会',
      location: '旧街道・崩落した関所',
      description:
        '第2章で取り戻した街道が、再び瘴気の獣に閉ざされた。崩落した関所の奥に潜む瘴気の源を突き止め、使徒グラヴォスの居場所を暴け。',
      hint: '毒気に耐えながら正確に源を特定できる落ち着いた部隊が頼りになる。',
      difficulty: 4,
      category: 'water',
      durationDays: 1,
      weakness: 'water',
      rewardGold: 220,
      rewardProsperity: 290,
      rewardExp: 520,
      successLogs: [
        '関所の地下に続く瘴気の脈を特定し、獣たちの巣を封じることに成功した！',
        '崩落した街道を迂回する安全な輸送路を確保し、使徒の潜伏先を割り出した。',
        '瘴気の源に浄化の札を打ち込み、グラヴォスが待つ廃坑への道を開いた！',
      ],
      failureLogs: [
        '濃い瘴気に阻まれ、関所の奥まで到達できなかった。',
        '獣の群れに追い返され、街道の封鎖を解けなかった。',
        '源の特定に時間を取られ、日没までに引き返すことになった。',
      ],
      ongoingLogs: [
        '関所の崩落現場で瘴気の流れを追っています。',
        '廃坑へ続く地下道の安全を確かめています。',
        '獣たちの巣に浄化の札を設置しています。',
      ],
    },
  ],
  bossQuest: {
    scenarioKey: 'main_ch3_boss',
    scenarioChapter: 3,
    scenarioStepLabel: '第3章 討伐目標',
    isBoss: true,
    bossTargetLevel: 4,
    bossTownDamage: 360,
    title: '深淵の使徒・グラヴォス討伐',
    client: '交易都市ギルド本部',
    location: '廃坑・深淵の祭壇',
    description:
      '深淵の使徒グラヴォスが瘴気の獣を率いて街道へ溢れ出した。放置すれば街の物流と発展が大きく損なわれる。全待機部隊で使徒を討ち、封印を修復せよ！',
    hint: '素早い連携で使徒の詠唱を断ち切れる機敏な部隊が有効。',
    difficulty: 4,
    category: 'earth',
    durationDays: 1,
    weakness: 'wind',
    rewardGold: 320,
    rewardProsperity: 440,
    rewardExp: 680,
    successLogs: [
      '使徒グラヴォスの詠唱を疾風の連撃で断ち切り、深淵の祭壇を封じた！',
      '瘴気の獣たちを押し返し、使徒の核を打ち砕いて街道に平穏を取り戻した！',
      '封印の修復に成功し、地下深くで何かが目を覚ました気配だけを残した……！',
    ],
    failureLogs: [
      '使徒の瘴気に押し戻され、祭壇の封鎖を果たせなかった。',
      '瘴気の獣の反撃で街道の復旧が遅れ、街に被害が出た。',
      '使徒の詠唱を止められず、部隊は負傷して撤退した。',
    ],
    ongoingLogs: [
      '深淵の祭壇で使徒の詠唱を遮りながら攻め込んでいます。',
      '瘴気の獣の波をかいくぐり、グラヴォスへ迫っています。',
      '封印の核を砕くため、祭壇の中心を目指しています。',
    ],
  },
};

export const CHAPTER_FOUR: ScenarioChapterDef = {
  chapter: 4,
  requiredTownLevel: 3,
  title: '第4章 · 堕ちた守護竜',
  goalSummary: '北嶺の砲座を奪還し、堕天の守護竜ヴァルゼノを討つ。',
  enemyName: '堕天の守護竜・ヴァルゼノ',
  enemySubtitle: 'かつて街を守った聖竜。深淵の呪いに堕ち、空から炎を降らす',
  prerequisites: [
    {
      scenarioKey: 'main_ch4_p1',
      scenarioChapter: 4,
      scenarioStepLabel: '第4章 決戦前提 (★5)',
      isBoss: false,
      title: '北嶺・陥落した砲座を奪還せよ',
      client: '交易都市防衛隊',
      location: '北嶺・堕ちた聖竜砲座',
      description:
        '深淵の呪いに堕ちた守護竜ヴァルゼノが北嶺の砲座を奪い、街へ炎を降らせ始めた。砲座を取り戻し、決戦の準備を整えよ。',
      hint: '聖なる防護と高所踏破を両立できる精鋭部隊が突破口を開く。',
      difficulty: 5,
      category: 'wind',
      durationDays: 1,
      weakness: 'light',
      rewardGold: 360,
      rewardProsperity: 460,
      rewardExp: 920,
      successLogs: [
        '陥落した砲座を奪還し、聖銀の対竜砲を再起動させた！',
        '堕ちた眷属を一掃し、ヴァルゼノの飛行経路を完全に把握した！',
        '北嶺の空に防衛線が戻り、決戦の準備が整った！',
      ],
      failureLogs: [
        '眷属の空襲に阻まれ、砲座を取り戻せなかった。',
        '聖銀砲の弾薬輸送が途絶え、防衛線の再構築を断念した。',
        '厳しい寒気と竜の咆哮に押され、部隊を立て直すことになった。',
      ],
      ongoingLogs: [
        '北嶺の砲座へ続く坂道を押し上げています。',
        '堕ちた眷属と砲座の奪還を目指して交戦しています。',
        '対竜砲の再起動準備を進めています。',
      ],
    },
  ],
  bossQuest: {
    scenarioKey: 'main_ch4_boss',
    scenarioChapter: 4,
    scenarioStepLabel: '第4章 討伐目標',
    isBoss: true,
    bossTargetLevel: 5,
    bossTownDamage: 650,
    title: '堕天の守護竜・ヴァルゼノ討伐',
    client: '防衛総司令部',
    location: '北嶺城壁上空',
    description:
      '守護竜ヴァルゼノが街へ急降下を始めた。放置すれば城壁と街並みが焼かれ、発展が大きく損なわれる。全軍で対竜砲と連携し、堕ちた守護竜を討て！',
    hint: '光の防護で竜のブレスを耐え抜く部隊が決戦を支える。',
    difficulty: 5,
    category: 'fire',
    durationDays: 1,
    weakness: 'light',
    rewardGold: 520,
    rewardProsperity: 720,
    rewardExp: 1200,
    successLogs: [
      '聖銀砲が左翼を貫き、光の連撃でヴァルゼノを撃ち落とした！',
      '城壁を守り抜き、堕ちた守護竜を深淵の呪縛から解き放った！',
      '守護竜の最期の咆哮が、星蝕の祭壇へと続く道を示した……！',
    ],
    failureLogs: [
      '堕ちた竜の炎に防壁を焼かれ、決着をつけられなかった。',
      '城壁の一角が崩れ、街の発展に大きな爪痕が残った。',
      '空からの強襲を凌ぎきれず、部隊が傷を負って帰還した。',
    ],
    ongoingLogs: [
      '対竜砲の援護に合わせ、ヴァルゼノの翼を狙っています。',
      '黒炎を避けながら、堕ちた守護竜の背面へ回り込んでいます。',
      '城壁上空で、かつての守護竜との決着を付けようとしています。',
    ],
  },
};

export const CHAPTER_FIVE: ScenarioChapterDef = {
  chapter: 5,
  requiredTownLevel: 3,
  title: '最終章 · 深淵の王と夜明けの誓い',
  goalSummary: '最後の決戦準備を整え、深淵王ノクスアークを討ち果たす。',
  enemyName: '深淵王・ノクスアーク',
  enemySubtitle: '星蝕の夜に目覚める深淵の支配者。大陸に永劫の夜を招く存在',
  prerequisites: [
    {
      scenarioKey: 'main_ch5_p1',
      scenarioChapter: 5,
      scenarioStepLabel: '最終章 決戦前夜 (★1)',
      isBoss: false,
      title: '決戦前夜・夜明けの誓い',
      client: '大陸ギルド総本部',
      location: 'ギルド中央広場・決戦前線営',
      description:
        '深淵王ノクスアークが星蝕の祭壇で目覚めようとしている。最終決戦を前に、各部隊の点検と住民の避難、そして夜明けを信じる誓いを整えよ。',
      hint: '決戦前の戦列調整。どの部隊でも確実にこなせるが、主力の出撃を整えておこう。',
      difficulty: 1,
      category: 'light',
      durationDays: 1,
      weakness: 'light',
      rewardGold: 120,
      rewardProsperity: 180,
      rewardExp: 260,
      successLogs: [
        '全冒険者の装備と避難誘導が完了し、深淵王討伐の号令が響き渡った！',
        '街の灯を絶やさぬよう結界石を配置し、決戦の準備が整った！',
        'ギルドの旗の下にすべての精鋭が集い、夜明けを誓った！',
      ],
      failureLogs: [
        '直前の小競り合いで補給が乱れ、戦列集結をやり直すことになった。',
        '避難誘導に手間取り、合流確認に時間がかかった。',
        '結界石の調整が間に合わず、再点検を行った。',
      ],
      ongoingLogs: [
        '中央広場で対深淵兵器と聖油の最終配分を行っています。',
        '住民の避難経路と街の灯の配置を確認しています。',
        '星蝕の祭壇へ続く進軍路の安全を確保しています。',
      ],
    },
  ],
  bossQuest: {
    scenarioKey: MAIN_FINAL_BOSS_KEY,
    scenarioChapter: 5,
    scenarioStepLabel: '最終決戦 · ラスボス',
    isBoss: true,
    isFinalBoss: true,
    bossTargetLevel: 7,
    bossTownDamage: 950,
    title: '深淵王・ノクスアーク討伐',
    client: '大陸ギルド総本部 & 辺境の民',
    location: '星蝕の祭壇・最深部',
    description:
      '星蝕の祭壇に深淵王ノクスアークが姿を現した。その咆哮は街の灯を消し、放置すれば大陸は永劫の夜に沈む。ギルドのすべてを懸け、夜明けを取り戻せ！',
    hint: '全待機部隊による1週総力決戦。契約全組を揃え、弱点である光を噛み合わせると勝機が高まる。',
    difficulty: 5,
    category: 'dark',
    durationDays: 1,
    weakness: 'light',
    rewardGold: 1200,
    rewardProsperity: 1500,
    rewardExp: 2500,
    successLogs: [
      '凄絶な激闘の末、深淵王ノクスアークの核を打ち砕き、星蝕の夜を終わらせた！！',
      'すべての部隊と街の思いを結集し、深淵王を祭壇の底へ沈めた！！',
      '朝日が星蝕の帳を突き破り、辺境の街に新しい夜明けが訪れた！！',
    ],
    failureLogs: [
      '深淵王の黒炎に押し戻され、決死の突撃も一歩及ばず撤退した。',
      'その余波が都市を襲い、街の施設に甚大な被害が出てしまった。',
      '深淵の威圧の前に体勢を崩され、立て直しを余儀なくされた。',
    ],
    ongoingLogs: [
      '星蝕の祭壇で深淵王の黒炎をかいくぐり、反撃の機会をうかがっています。',
      '弱点である深淵王の核へ向け、全戦力を挙げた波状攻撃を仕掛けています。',
      '夜明けを信じ、最深部で深淵王との決戦を繰り広げています。',
    ],
  },
};

export const MAIN_CHAPTERS: ScenarioChapterDef[] = [
  CHAPTER_ONE,
  CHAPTER_TWO,
  CHAPTER_THREE,
  CHAPTER_FOUR,
  CHAPTER_FIVE,
];

export const LEGACY_CHAPTER_TWO_BOSS_KEYS = new Set([
  'ch2_boss',
  'water_ch2_boss',
  'wind_ch2_boss',
  'earth_ch2_boss',
  'light_ch2_boss',
  'dark_ch2_boss',
]);

export const ATTRIBUTE_CH3_BOSS_KEYS: Record<ScenarioRoute, string> = {
  fire: 'ch3_boss',
  water: 'water_ch3_boss',
  wind: 'wind_ch3_boss',
  earth: 'earth_ch3_boss',
  light: 'light_ch3_boss',
  dark: 'dark_ch3_boss',
};

export const ATTRIBUTE_CH3_PREREQ_KEYS: Record<ScenarioRoute, string> = {
  fire: 'ch3_p1',
  water: 'water_ch3_p1',
  wind: 'wind_ch3_p1',
  earth: 'earth_ch3_p1',
  light: 'light_ch3_p1',
  dark: 'dark_ch3_p1',
};

export const SCENARIO_ROUTES: Record<ScenarioRoute, ScenarioRouteDef> = {
  fire: {
    route: 'fire',
    routeTitle: '討伐・竜殺し篇',
    routeShortDesc:
      '武備の力で魔物と強竜の脅威を正面から打ち砕き、王国を守る王道の討伐物語。',
    badgeLabel: '武備試練',
    chapters: [
      {
        chapter: 3,
        requiredTownLevel: 3,
        title: '第3章 · 古坑道から目覚めた石巨人',
        goalSummary:
          '旧坑道の暴走魔力炉を先制掃討し、古代石巨人ガレオンを討ち倒す。',
        enemyName: '深淵の古代石巨人・ガレオン',
        enemySubtitle:
          '地鳴りと共に街の基盤を揺るがし、建造物を損壊させる巨像',
        prerequisites: [
          {
            scenarioKey: 'ch3_p1',
            scenarioChapter: 3,
            scenarioStepLabel: '第3章 属性試練前提 (★4 · 火)',
            isBoss: false,
            title: '旧坑道・暴走魔力炉の先制掃討',
            client: '交易都市の鉱山防衛隊',
            location: '旧銀山・第三坑道最深部',
            description:
              '武備の充実と共に坑道奥の古代魔力炉が反応し、守護魔獣の群れが地上へ溢れ始めた。苛烈な火力と突破力で前衛を掃討し、石巨人の潜伏先を暴け。',
            hint: '先手必勝の速攻を得意とする大胆（火）なパーティーにぴったりな試練だ。',
            difficulty: 4,
            category: 'fire',
            durationDays: 1,
            weakness: 'fire',
            rewardGold: 220,
            rewardProsperity: 290,
            rewardExp: 520,
            successLogs: [
              '暴走炉を守る魔獣群を一気呵成に掃討し、石巨人ガレオンの居場所を完全に突き止めた！',
              '炎の突破戦で坑道入口の脅威を取り除き、全軍突入の舞台を整えた。',
              '魔力炉の制御核に亀裂を入れ、ガレオンの装甲を弱体化させることに成功した！',
            ],
            failureLogs: [
              '熱波と魔獣の波状攻撃に阻まれ、最深部の掃討を完了できなかった。',
              '落盤に足止めされ、負傷者を抱えて引き返した。',
              '魔力炉の暴走が激しく、準備を整え直すことになった。',
            ],
            ongoingLogs: [
              '第三坑道の魔獣群を火力の連撃で押し返しています。',
              '暴走魔力炉の周囲に陣取る護衛魔像を突破しています。',
              '石巨人が眠る大空洞の座標を確定させています。',
            ],
          },
        ],
        bossQuest: {
          scenarioKey: 'ch3_boss',
          scenarioChapter: 3,
          scenarioStepLabel: '第3章 属性ボス · 討伐目標',
          isBoss: true,
          bossTargetLevel: 4,
          bossTownDamage: 360,
          title: '深淵の古代石巨人・ガレオン討伐',
          client: '交易都市ギルド本部',
          location: '旧坑道・大空洞',
          description:
            'ついに目覚めた古代石巨人ガレオンが坑道から街の基盤を揺さぶり始めた。放置すれば石畳や施設が崩れて街Lvが下がる危険がある。全待機部隊で核を砕け！',
          hint: '重厚な石巨人の隙を突き、高所や死角から急襲できる機敏な部隊が輝く。',
          difficulty: 4,
          category: 'earth',
          durationDays: 1,
          weakness: 'wind',
          rewardGold: 320,
          rewardProsperity: 440,
          rewardExp: 680,
          successLogs: [
            '巨像の肩へ駆け上がり、背面の魔力核を一閃で砕いてガレオンを完全停止させた！',
            '疾風のごとき連携で巨腕の連撃をかいくぐり、古代の脅威を打ち倒した。',
            '勝利の報せに都市中が沸き立ち、壊れた坑道跡から希少な魔石も確保した！',
          ],
          failureLogs: [
            '堅牢な石装甲を貫けず、地響きの一撃で退けられた。',
            '激しい振動が交易都市の区画を傷つけ、復旧を余儀なくされた。',
            '核に迫りながらも反撃を受け、撤退することになった。',
          ],
          ongoingLogs: [
            '大空洞でガレオンの巨腕をかわしながら足場を確保しています。',
            '防御陣地から矢と魔法を浴びせ、装甲の亀裂を探っています。',
            '巨像の背後に回り込み、魔力核への突撃準備を進めています。',
          ],
        },
      },
      {
        chapter: 4,
        requiredTownLevel: 3,
        title: '第4章 · 城塞を襲う黒翼の災竜',
        goalSummary:
          '竜城の外郭防衛線を突き崩し、猛威を振るう黒翼の災竜ヴァルガを撃墜する。',
        enemyName: '黒翼の災竜・ヴァルガ',
        enemySubtitle:
          '上空を旋回し、城壁と防衛拠点を焼き払う暴虐の飛竜',
        prerequisites: [
          {
            scenarioKey: 'ch4_p1',
            scenarioChapter: 4,
            scenarioStepLabel: '第4章 決戦前提 (★5)',
            isBoss: false,
            title: '黒翼の竜巣・聖銀砲座と外郭強行突破',
            client: '要塞都市司令官ヘクトル',
            location: '北嶺・断崖の竜城外郭',
            description:
              '黒翼の災竜ヴァルガの巣穴へ迫るには、急峻な断崖に築かれた眷属の防衛陣を突破し、対空用の聖銀矢弾を前線砲座へ配備せねばならない。最高難度の突破作戦だ！',
            hint: '高所踏破と聖なる防護、あるいは圧倒的火力で外郭を突破できる精鋭が頼りになる。',
            difficulty: 5,
            category: 'wind',
            durationDays: 1,
            weakness: 'light',
            rewardGold: 360,
            rewardProsperity: 460,
            rewardExp: 920,
            successLogs: [
              '断崖の防衛網を一気に突き破り、対空聖銀砲座の配備とヴァルガの飛行時刻特定を完了した！',
              '飛竜の眷属を悉く撃墜し、決戦の舞台となる北嶺城壁を完全に掌握した。',
              '聖銀の矢が砲台に装填され、あとは災竜ヴァルガを撃ち落とすのみ！',
            ],
            failureLogs: [
              '下降気流と眷属の空襲に押し戻され、外郭突破を果たせなかった。',
              '聖銀弾薬の輸送途中で急襲を受け、撤退を余儀なくされた。',
              '吹雪と竜咆哮に阻まれ、部隊を立て直すことになった。',
            ],
            ongoingLogs: [
              '北嶺の断崖を駆け上がり、竜巣の外郭防衛陣を叩いています。',
              '対空聖銀砲座の設営と護衛を同時に進めています。',
              'ヴァルガの飛来方角を見極め、迎撃陣を敷いています。',
            ],
          },
        ],
        bossQuest: {
          scenarioKey: 'ch4_boss',
          scenarioChapter: 4,
          scenarioStepLabel: '第4章 討伐目標',
          isBoss: true,
          bossTargetLevel: 5,
          bossTownDamage: 650,
          title: '黒翼の災竜・ヴァルガ討伐',
          client: '防衛総司令部',
          location: '北嶺城壁上空',
          description:
            'ついに黒翼の災竜ヴァルガが街へ急降下を始めた！ 放置・失敗すれば城壁が焼かれ、街の発展とランクが大きく損なわれる。全軍で聖銀砲座と連携し討ち落とせ！',
          hint: '光と正義の意志で仲間を繋ぎ、竜のブレスから城壁を守り抜く部隊が有効。',
          difficulty: 5,
          category: 'fire',
          durationDays: 1,
          weakness: 'light',
          rewardGold: 520,
          rewardProsperity: 720,
          rewardExp: 1200,
          successLogs: [
            '聖銀の矢が左翼を貫いた瞬間を逃さず、光の連撃で災竜ヴァルガを撃墜した！',
            '城壁を守り抜き、燃え盛る空を切り裂いて黒翼の飛竜を討ち果たした！',
            '勝利の鐘が鳴り響く中、遥か火山麓で太古の古龍が目を覚ましつつあった……！',
          ],
          failureLogs: [
            '黒翼の炎ブレスに防壁を焼かれ、決着をつけられず退いた。',
            '城壁の一角が崩れ、街の発展に大きな爪痕が残った。',
            '空からの強襲を凌ぎきれず、部隊が傷を負って帰還した。',
          ],
          ongoingLogs: [
            '城壁砲座の援護射撃に合わせ、飛竜の降下地点へ駆け上がっています。',
            '黒炎を避けながらヴァルガの翼を狙い続けています。',
            '地上に引きずり下ろした災竜と最後の攻防を繰り広げています。',
          ],
        },
      },
      {
        chapter: 5,
        requiredTownLevel: 3,
        title: '最終章 · 終焉の古龍とギルドの証明',
        goalSummary:
          '決戦前夜の号令を届け、全戦力を結集して「災厄の古龍・イグニヴァル」を討伐する。',
        enemyName: '災厄の古龍・イグニヴァル',
        enemySubtitle: '王都さえ灰燼に帰す伝説の古龍',
        prerequisites: [
          {
            scenarioKey: 'ch5_p1',
            scenarioChapter: 5,
            scenarioStepLabel: '最終章 決戦前夜 (★1)',
            isBoss: false,
            title: '対古龍決戦・聖火の号令と戦列集結',
            client: '王立ギルド総本部',
            location: 'ギルド中央広場・決戦前線営',
            description:
              '伝説の古龍イグニヴァルがついに動き出した。最終決戦を前に、各部隊の武具点検と結界石の配置を完了させ、全パーティーを戦列へ呼び集めよ！',
            hint: '決戦前の戦列調整。どの部隊でも確実にこなせるが、主力部隊の出撃タイミングを整えておこう。',
            difficulty: 1,
            category: 'fire',
            durationDays: 1,
            weakness: 'fire',
            rewardGold: 120,
            rewardProsperity: 180,
            rewardExp: 260,
            successLogs: [
              '全冒険者の装備と決戦陣形が整い、古龍イグニヴァル討伐の号令が高らかに響き渡った！',
              '弱点図面と対竜聖油が全隊へ行き渡り、あとは最終決戦を待つのみとなった。',
              'ギルドの旗の下にすべての精鋭が集結し、伝説の古龍へ挑む準備が完了した！',
            ],
            failureLogs: [
              '直前の小競り合いで補給が乱れ、戦列集結をやり直すことになった。',
              '荒天で伝令が遅れ、合流確認に一日余計にかかった。',
              '結界石の調整が間に合わず、再点検を行った。',
            ],
            ongoingLogs: [
              '中央広場で対竜兵器と聖油の最終配分を行っています。',
              '各部隊の戦列配置と連絡合図を確認しています。',
              '火口祭壇へ続く進軍路の安全を確保しています。',
            ],
          },
        ],
        bossQuest: {
          scenarioKey: 'ch5_final_boss',
          scenarioChapter: 5,
          scenarioStepLabel: '最終決戦 · ラスボス',
          isBoss: true,
          isFinalBoss: true,
          bossTargetLevel: 7,
          bossTownDamage: 950,
          title: '災厄の古龍・イグニヴァル討伐',
          client: '大陸ギルド総本部 & 国王陛下',
          location: '終焉の火口祭壇・頂上',
          description:
            '火口祭壇に姿を現した伝説の古龍イグニヴァル。その咆哮は都市の城壁さえ揺るがし、討伐を誤れば街は灰燼に帰する。ギルドのすべてを懸け、この災厄を討ち果たせ！',
          hint: '全待機部隊による1日総力決戦。契約全組を揃えて大胆な突破力（炎）を噛み合わせると勝機が大きく高まる。',
          difficulty: 5,
          category: 'fire',
          durationDays: 1,
          weakness: 'fire',
          rewardGold: 1200,
          rewardProsperity: 1500,
          rewardExp: 2500,
          successLogs: [
            '凄絶な激闘の末、古龍イグニヴァルの逆鱗を貫き、ついに大陸を脅かす災厄を討ち滅ぼした！！',
            'すべてのパーティーと街の思いを結集し、伝説の古龍を火口祭壇に沈めた！！',
            '陽光が黒雲を突き抜け、ギルドの勝利と平和が歴史に刻まれた！！',
          ],
          failureLogs: [
            '古龍の劫火に押し戻され、決死の突撃も一歩及ばず撤退した。',
            'その余波が都市を襲い、街の施設に甚大な被害が出てしまった。',
            '強大な威圧の前に体勢を崩され、立て直しを余儀なくされた。',
          ],
          ongoingLogs: [
            '火口祭壇で古龍イグニヴァルの業火をかいくぐり、反撃の機会を待っています。',
            '弱点である逆鱗へ向け、全戦力を挙げた波状攻撃を仕掛けています。',
            '黒雲渦巻く山頂で、伝説の古龍と一進一退の死闘を繰り広げています。',
          ],
        },
      },
    ],
    ending: {
      headline: '「災厄の古龍・イグニヴァル」を討伐しました！',
      summary:
        '武備への投資から始まったこの街は、数多の討伐行を経て王都級の武威を誇る大都市へと成長し、ついに大陸の脅威「災厄の古龍・イグニヴァル」を打ち倒しました。',
      epilogueQuote:
        '「剣と盾で道を切り拓いた日誌は、大陸で最も頼られる英雄たちの記録となった。」',
    },
  },

  water: {
    route: 'water',
    routeTitle: '古代迷宮踏破篇',
    routeShortDesc:
      '知識と調査力で古代遺跡の謎を解き明かし、最深部に眠る星辰迷宮の主・アストラルコアを鎮定する物語。',
    badgeLabel: '知識試練',
    chapters: [
      {
        chapter: 3,
        requiredTownLevel: 3,
        title: '第3章 · 深層回廊の幻影魔導師',
        goalSummary:
          '迷宮中層の鏡面空間を解き明かし、精神干渉を放つ幻影魔導師を討つ。',
        enemyName: '深層回廊の幻影魔導師',
        enemySubtitle:
          '迷宮に迷い込んだ者の心を操り、街へ悪夢の霧を溢れさせる守護者',
        prerequisites: [
          {
            scenarioKey: 'water_ch3_p1',
            scenarioChapter: 3,
            scenarioStepLabel: '第3章 属性試練前提 (★4 · 水)',
            isBoss: false,
            title: '鏡面迷廊の座標観測',
            client: '交易都市の学術院支部',
            location: '古代迷宮・鏡面の中層',
            description:
              '知識の集積が迷宮中層の封印を刺激した。空間がねじれた鏡面迷廊へ観測水晶を据え付け、真実の通路と魔導師の居場所を冷静に突き止めよ。',
            hint: '幻覚に惑わされず事実だけを記録し続ける冷静（水）な観測隊が適任だ。',
            difficulty: 4,
            category: 'water',
            durationDays: 1,
            weakness: 'water',
            rewardGold: 220,
            rewardProsperity: 290,
            rewardExp: 520,
            successLogs: [
              '7箇所に観測水晶を配置し、空間の歪みを計算し尽くして最短航路を確立した！',
              '幻影の繋ぎ目を見破り、魔導師が潜む中層奥殿への扉を正確に突き止めた。',
              '迷い込んでいた先遣隊の記録と清浄灯の手がかりを回収し、決戦の準備が整った。',
            ],
            failureLogs: [
              '深い霧と鏡像に方向感覚を奪われ、出発点へ戻されてしまった。',
              '魔力の奔流で観測水晶が割れ、測定をやり直すことになった。',
              '幻獣の奇襲を受けて負傷し、途中で撤収した。',
            ],
            ongoingLogs: [
              '鏡面の壁に印を刻みながら、空間の歪みを測っています。',
              '観測水晶の共鳴を頼りに正しい通路を選別しています。',
              '幻影の奥に隠された扉の反応を追っています。',
            ],
          },
        ],
        bossQuest: {
          scenarioKey: 'water_ch3_boss',
          scenarioChapter: 3,
          scenarioStepLabel: '第3章 属性ボス · 討伐目標',
          isBoss: true,
          bossTargetLevel: 4,
          bossTownDamage: 360,
          title: '深層回廊の幻影魔導師討伐',
          client: '交易都市評議会 & 学術院',
          location: '古代迷宮・幻影の円形劇場',
          description:
            '中層の主・幻影魔導師が交易都市の夢見を侵し、住民や商店主を混乱させている！ 全待機部隊の力を合わせ、本体を見極めて討伐せよ。',
          hint: '幻覚の向こうにある本物の気配を察知できる正義（光）の意志か冷静な目が勝利の鍵。',
          difficulty: 4,
          category: 'light',
          durationDays: 1,
          weakness: 'light',
          rewardGold: 320,
          rewardProsperity: 440,
          rewardExp: 680,
          successLogs: [
            '無数の分身の中から本体を見破り、清浄の光で幻影魔導師を完全に打ち砕いた！',
            '円形劇場を覆っていた紫霧が晴れ、迷宮最深部への星図階段が開かれた。',
            '都市を覆っていた原因不明の眠気と悪夢も霧散し、街に明晰な活気が戻った！',
          ],
          failureLogs: [
            '偽りの分身に魔力を浪費させられ、本体の反撃で撤退した。',
            '劇場から溢れた魔霧が街へ流れ込み、都市の活動に大きな遅れが出た。',
            '精神干渉を受けて足並みが乱れ、討伐に至らなかった。',
          ],
          ongoingLogs: [
            '円形劇場に響く詠唱から本体の位置を絞り込んでいます。',
            '清浄灯を掲げて幻霧を払い、一斉突入の時機を待っています。',
            '幻影魔導師の結界を少しずつ削り取っています。',
          ],
        },
      },
      {
        chapter: 4,
        requiredTownLevel: 3,
        title: '第4章 · 星図書庫と叡智の守衛',
        goalSummary:
          '水没した古代書庫を攻略し、暴走した叡智守衛を鎮めて最深部への道を開く。',
        enemyName: '星図書庫の叡智守衛',
        enemySubtitle:
          '星辰迷宮の最奥を守り、禁忌の魔導砲で地上を狙う結晶巨兵',
        prerequisites: [
          {
            scenarioKey: 'water_ch4_p1',
            scenarioChapter: 4,
            scenarioStepLabel: '第4章 決戦前提 (★5)',
            isBoss: false,
            title: '古代書庫・星鍵秘本の回収と冷却水路開放',
            client: '王立学術観測局',
            location: '古代迷宮・星図大書庫',
            description:
              '最深部を開く星鍵の術式を回収しつつ、暴走する叡智守衛の熱源を冷やすため地下導水路の岩盤を砕け。学術と突破力が同時に試される高難度任務だ！',
            hint: '水中の調査術と冷却水路の確保を両立できる冷静（水）な精鋭が頼りになる。',
            difficulty: 5,
            category: 'water',
            durationDays: 1,
            weakness: 'water',
            rewardGold: 360,
            rewardProsperity: 460,
            rewardExp: 920,
            successLogs: [
              '星鍵の原典を無傷で回収し、さらに冷却水路を貫通させて叡智守衛の過熱障壁を弱めた！',
              '水棲魔物の群れをやり過ごしながら、最深部の制御盤図面まで手に入れた。',
              '書庫の温度が下がり、天球の間へ突入する決戦態勢が整った！',
            ],
            failureLogs: [
              '水中の視界不良と蒸気噴出に阻まれ、秘本回収に至らなかった。',
              '導水路の岩盤を砕ききれず、時間切れで浮上することになった。',
              '書架の崩落に巻き込まれ、負傷して撤退した。',
            ],
            ongoingLogs: [
              '水没した大書庫の通路を灯火を頼りに潜航しています。',
              '密閉書架の解錠と導水路の障害排除を進めています。',
              '叡智守衛の魔力反応を計測しながら帰還路を確保しています。',
            ],
          },
        ],
        bossQuest: {
          scenarioKey: 'water_ch4_boss',
          scenarioChapter: 4,
          scenarioStepLabel: '第4章 討伐目標',
          isBoss: true,
          bossTargetLevel: 5,
          bossTownDamage: 650,
          title: '星図書庫の叡智守衛討伐',
          client: '防衛・学術合同本部',
          location: '星図書庫・中央天球の間',
          description:
            '天球儀の結晶を纏った叡智守衛が、都市直下から破壊魔導砲を放とうとしている！ 放置すれば都市の区画ごと吹き飛ぶ危険がある。結晶核を打ち砕け！',
          hint: '硬い結晶装甲には、熱と衝撃で一気に押し切る爆発力（火）が特に有効だ。',
          difficulty: 5,
          category: 'water',
          durationDays: 1,
          weakness: 'fire',
          rewardGold: 520,
          rewardProsperity: 720,
          rewardExp: 1200,
          successLogs: [
            '天球儀の中枢結晶を烈火の如き連続攻撃で砕き、叡智守衛を沈黙させた！',
            '冷却された装甲の亀裂を正確に突いて撃破し、最深部「星辰迷宮」への扉を開いた！',
            '大書庫の知識がギルドへ開放され、ついに迷宮中枢「アストラルコア」の所在が判明した！',
          ],
          failureLogs: [
            '結晶守衛の魔導光線に防具を焼かれ、やむなく後退した。',
            '地下からの震動と魔力波が都市の区画を損壊させてしまった。',
            '天球の護りを突破しきれず、体制を立て直すことになった。',
          ],
          ongoingLogs: [
            '天球の間の回転足場を飛び移りながら守衛へ接近しています。',
            '魔導砲の充填の隙を突き、外装結晶に亀裂を入れています。',
            '最後の中枢核を巡り、叡智守衛と激しく渡り合っています。',
          ],
        },
      },
      {
        chapter: 5,
        requiredTownLevel: 3,
        title: '最終章 · 星辰迷宮の主と真理の到達',
        goalSummary:
          '最深部の星門起動を完了し、星辰迷宮の主・アストラルコアを鎮定する。',
        enemyName: '星辰迷宮の主・アストラルコア',
        enemySubtitle: '迷宮全層を統べ、暴走すれば都市を呑み込む古代星辰の中枢核',
        prerequisites: [
          {
            scenarioKey: 'water_ch5_p1',
            scenarioChapter: 5,
            scenarioStepLabel: '最終章 決戦前夜 (★1)',
            isBoss: false,
            title: '星辰の扉・最終突入鍵の起動儀式',
            client: '王立学術院・星辰研究部',
            location: '星辰迷宮・星門前廊',
            description:
              '最深部のアストラルコアを鎮定するため、回収した星鍵の術式で封印扉を安全に開錠し、全冒険者部隊が同時に突入できる足場を整えよ。',
            hint: '安全に扉を開く最終確認任務。どの部隊でも確実に達成できる。',
            difficulty: 1,
            category: 'water',
            durationDays: 1,
            weakness: 'water',
            rewardGold: 120,
            rewardProsperity: 180,
            rewardExp: 260,
            successLogs: [
              '星鍵の術式が静かに共鳴し、最深部中枢の間へ続く古代星門が大きく開かれた！',
              '星脈の乱れを抑える結界灯を並べ終え、全パーティー突入の準備が整った。',
              '学術院の解析資料を全隊へ共有し、アストラルコア鎮定戦の幕が上がる！',
            ],
            failureLogs: [
              '星門の位相がわずかに噛み合わず、儀式をやり直すことになった。',
              '突発的な魔力風で結界灯が消え、再配置を行った。',
              '周辺の観測に時間を要し、突入を翌日に持ち越した。',
            ],
            ongoingLogs: [
              '星門の石盤へ星鍵の術式を正確に刻み込んでいます。',
              '最深部からの星脈共振を遮断し、通路を安定させています。',
              '全部隊突入に向けた星図座標を最終確認しています。',
            ],
          },
        ],
        bossQuest: {
          scenarioKey: 'water_ch5_final_boss',
          scenarioChapter: 5,
          scenarioStepLabel: '最終決戦 · ラスボス',
          isBoss: true,
          isFinalBoss: true,
          bossTargetLevel: 7,
          bossTownDamage: 950,
          title: '星辰迷宮の主・アストラルコア鎮定',
          client: '王立学術院総長 & ギルド本部',
          location: '星辰迷宮・最深部中枢の間',
          description:
            '星々の光を放ちながら浮遊する古代迷宮の主・アストラルコア。このまま暴走が続けば街ごと地下空間へ呑み込まれる。すべての叡智と勇気を結集し、この核を鎮定せよ！',
          hint: '全待機部隊による1日総力決戦。契約全組を揃えて冷静な探索力（水）を噛み合わせよう。',
          difficulty: 5,
          category: 'water',
          durationDays: 1,
          weakness: 'water',
          rewardGold: 1200,
          rewardProsperity: 1500,
          rewardExp: 2500,
          successLogs: [
            '暴走していたアストラルコアの中枢回路を完全に制御下に置き、迷宮の全層を鎮定した！！',
            'すべての冒険者たちの信頼が星辰の光を凌駕し、ついに迷宮踏破の偉業を成し遂げた！！',
            '古代の叡智は街の新たな灯火となり、学術都市の偉業が世界へ知れ渡った！！',
          ],
          failureLogs: [
            '星辰の閃光に阻まれ、中枢核の制御へ踏み切れず撤退した。',
            '迷宮からの魔力衝撃が地上を揺らし、街の区画に甚大な被害が出た。',
            '重なる結界展開を破りきれず、体制を立て直すことになった。',
          ],
          ongoingLogs: [
            '星辰の光の雨が降り注ぐ中、アストラルコアの回転輪をかいくぐっています。',
            '学術院の解析術式を核へ撃ち込み、防護結界を剥がしています。',
            '中枢核の最終制御を巡り、全戦力で挑み続けています。',
          ],
        },
      },
    ],
    ending: {
      headline: '「星辰迷宮の主・アストラルコア」を鎮定しました！',
      summary:
        '学術・観測への地道な投資が古代迷宮への扉を開き、あなたの的確な采配によって最深部の星辰中枢核が鎮定されました。街は大陸随一の学術都市として新たな時代を迎えます。',
      epilogueQuote:
        '「未知を恐れず記録し続けた受付日誌は、星辰の叡智を継ぐ新たな道標となった。」',
    },
  },

  wind: {
    route: 'wind',
    routeTitle: '他国侵略防衛篇',
    routeShortDesc:
      '街道・駅伝網を守り抜き、国境を越えて迫る隣国軍の侵略から街と市民を防衛する戦記。',
    badgeLabel: '街道試練',
    chapters: [
      {
        chapter: 3,
        requiredTownLevel: 3,
        title: '第3章 · 補給線を狙う鉄騎隊長',
        goalSummary:
          '渓谷の街道網を迅速に制圧し、交易路の遮断を目論む鉄騎隊長を討つ。',
        enemyName: '補給線を狙う鉄騎隊長',
        enemySubtitle: '重装甲の騎兵隊で交易路を寸断し、都市の兵糧攻めを目論む敵将',
        prerequisites: [
          {
            scenarioKey: 'wind_ch3_p1',
            scenarioChapter: 3,
            scenarioStepLabel: '第3章 属性試練前提 (★4 · 風)',
            isBoss: false,
            title: '赤土渓谷の遊撃強襲と補給路確保',
            client: '交易都市の兵站総監',
            location: '赤土渓谷・大吊り橋周辺',
            description:
              '街道網の発達を狙って隣国の重騎兵隊が渓谷へ展開してきた。高地の風を味方につけた高速遊撃で敵斥候網を払い、主戦場となる渓谷合流点を押さえよ。',
            hint: '高所や広い戦場を縦横に駆け抜ける自由（風）な機動力を持つ部隊が最適だ。',
            difficulty: 4,
            category: 'wind',
            durationDays: 1,
            weakness: 'wind',
            rewardGold: 220,
            rewardProsperity: 290,
            rewardExp: 520,
            successLogs: [
              '渓谷の尾根を電撃的に制圧し、敵鉄騎隊の偵察網を完全に無力化した！',
              '輸送馬車団の迂回路と迎撃陣地の両方を一気に確保し、鉄騎隊長を孤立させた。',
              '敵小隊を逆襲して捕虜を得て、鉄騎隊の布陣と弱点を聞き出した！',
            ],
            failureLogs: [
              '渓谷の突風と敵騎兵の連撃に阻まれ、高地を確保できなかった。',
              '陽動に引っかかり、本隊との合流が遅れて撤退した。',
              '吊り橋付近で手傷を負い、態勢を立て直すことになった。',
            ],
            ongoingLogs: [
              '赤土渓谷の尾根伝いに敵騎兵の動きを追跡しています。',
              '吊り橋周辺の敵斥候を素早く掃討しています。',
              '補給路の安全を確保しつつ迎撃地点を整えています。',
            ],
          },
        ],
        bossQuest: {
          scenarioKey: 'wind_ch3_boss',
          scenarioChapter: 3,
          scenarioStepLabel: '第3章 属性ボス · 討伐目標',
          isBoss: true,
          bossTargetLevel: 4,
          bossTownDamage: 360,
          title: '補給線を狙う鉄騎隊長討伐',
          client: '交易都市ギルド & 守備隊',
          location: '赤土渓谷・街道合流点',
          description:
            '鉄騎隊長が精鋭重騎兵を率いて補給線の最終遮断に乗り出した！ このままでは街が孤立し、経済と発展が大きく損なわれてしまう。全待機部隊で撃破せよ！',
          hint: '重厚な鉄騎兵の突進を止め、陣形の隙へ素早く斬り込むか堅実（土）に受け止めよう。',
          difficulty: 4,
          category: 'fire',
          durationDays: 1,
          weakness: 'earth',
          rewardGold: 320,
          rewardProsperity: 440,
          rewardExp: 680,
          successLogs: [
            '渓谷の陥穽で足止めした鉄騎隊へ一斉攻撃を浴びせ、鉄騎隊長を見事討ち取った！',
            '隣国軍の補給線遮断作戦は完全に頓挫し、交易都市の商路は盤石となった。',
            '鹵獲した軍馬と作戦図から、隣国本隊が攻城兵器を送り込んでいることが判明した！',
          ],
          failureLogs: [
            '重装騎兵の鉄壁の突進に陣地を破られ、やむなく撤退した。',
            '補給線が一時寸断され、街の発展に深刻な損害が出た。',
            '隊長との一騎打ちで傷を負い、取り逃がしてしまった。',
          ],
          ongoingLogs: [
            '赤土渓谷の防衛柵を盾に、鉄騎隊の突撃を食い止めています。',
            '馬の足を奪われた敵隊長へ向け、各隊が包囲網を縮めています。',
            '渓谷合流点の制圧を巡り、激しい白兵戦を続けています。',
          ],
        },
      },
      {
        chapter: 4,
        requiredTownLevel: 3,
        title: '第4章 · 城塞攻囲と攻城巨兵団',
        goalSummary:
          '隣国本隊の大型投石機群を夜間奇襲で破壊し、攻城巨兵団を撃破する。',
        enemyName: '城塞攻囲の攻城巨兵団',
        enemySubtitle: '巨大破城槌と投石機群を擁し、城壁を砕きに来た敵本隊',
        prerequisites: [
          {
            scenarioKey: 'wind_ch4_p1',
            scenarioChapter: 4,
            scenarioStepLabel: '第4章 決戦前提 (★5)',
            isBoss: false,
            title: '敵軍陣地・攻城投石機の夜間奇襲',
            client: '司令官ヘクトル',
            location: '敵攻囲陣地・西丘陵',
            description:
              '街を取り囲んだ隣国軍本隊が大型投石機群を組み立てている。夜陰に乗じて敵陣へ潜入し、砲撃が始まる前に火を放って攻城網を崩せ！',
            hint: '警備網をかいくぐる機敏（風）な斥候や夜間急襲に長けた精鋭が真価を発揮する。',
            difficulty: 5,
            category: 'wind',
            durationDays: 1,
            weakness: 'wind',
            rewardGold: 360,
            rewardProsperity: 460,
            rewardExp: 920,
            successLogs: [
              '敵の夜警を翻弄して大型投石機6基を炎上させ、敵陣を大混乱に陥れた！',
              '攻城兵器の火薬庫を爆破し、敵本隊の攻勢スケジュールを大きく狂わせた。',
              '敵幕舎から本陣の配置図を持ち帰り、攻城巨兵団を迎え撃つ準備が整った！',
            ],
            failureLogs: [
              '敵巡回隊の狼煙に気づかれ、投石機1基を壊すに留まって撤退した。',
              '逆襲を受けて負傷者が出たため、目標を完遂できなかった。',
              '雨に火計を妨げられ、敵陣突破に失敗した。',
            ],
            ongoingLogs: [
              '西丘陵の草むらに身を潜め、敵夜警の交代を待っています。',
              '攻城投石機の足元に油壺と火種を仕掛けています。',
              '敵陣の混乱に乗じて脱出路を切り拓いています。',
            ],
          },
        ],
        bossQuest: {
          scenarioKey: 'wind_ch4_boss',
          scenarioChapter: 4,
          scenarioStepLabel: '第4章 討伐目標',
          isBoss: true,
          bossTargetLevel: 5,
          bossTownDamage: 650,
          title: '城塞攻囲の攻城巨兵団撃破',
          client: '防衛総司令部',
          location: '正門前広野',
          description:
            '敵将が切り札の「攻城巨兵と巨大破城槌」を繰り出し、正門突破を図ってきた！ 食い止めねば街が大きな打撃を受ける。全待機部隊で迎え撃て！',
          hint: '巨兵の重装甲を貫く熾烈な火力（炎）か、城門前から一歩も引かぬ強攻が効く。',
          difficulty: 5,
          category: 'fire',
          durationDays: 1,
          weakness: 'fire',
          rewardGold: 520,
          rewardProsperity: 720,
          rewardExp: 1200,
          successLogs: [
            '正門前で攻城巨兵の脚部を焼き払い、破城槌ごと敵攻囲団を粉砕した！',
            '街の門を守りきり、ついに隣国軍本隊を国境陣地まで押し戻した！',
            '残る敵は総督ヴァルド率いる国境司令塔のみ――最終進撃の時が来た！',
          ],
          failureLogs: [
            '攻城巨兵の猛攻に外郭を破られ、城内へ押し込まれた。',
            '砲撃と破城槌で城壁が大きく損壊し、街の発展に大きな被害が出た。',
            '敵兵団の厚い防御を抜くことができず、立て直しに入った。',
          ],
          ongoingLogs: [
            '正門の上から油と矢を浴びせ、攻城巨兵の進軍を遅らせています。',
            '巨兵の足元へ斬り込み部隊を送り込み、動力部を叩いています。',
            '守備隊と連携し、攻囲部隊を門前から押し返しています。',
          ],
        },
      },
      {
        chapter: 5,
        requiredTownLevel: 3,
        title: '最終章 · 隣国侵攻総督と国境の凱歌',
        goalSummary:
          '進撃の狼煙を上げ、敵総司令官「鉄壁のヴァルド」を撃破して侵略を終結させる。',
        enemyName: '隣国侵攻総督・鉄壁のヴァルド',
        enemySubtitle: '国境線に要塞本陣を築き、再侵攻の号令を下す敵国総司令官',
        prerequisites: [
          {
            scenarioKey: 'wind_ch5_p1',
            scenarioChapter: 5,
            scenarioStepLabel: '最終章 決戦前夜 (★1)',
            isBoss: false,
            title: '国境連合軍・最終進撃の狼煙伝達',
            client: '王国方面軍・総参謀',
            location: '国境大河・見張り連絡網',
            description:
              '敗走した敵総督ヴァルドを国境司令塔で一気に降伏させるため、全街道の駅伝所と各部隊へ同時進撃の狼煙合図を届けよ！',
            hint: '決戦に向けた総進撃の合図伝達。どの部隊でも確実にこなせる。',
            difficulty: 1,
            category: 'wind',
            durationDays: 1,
            weakness: 'wind',
            rewardGold: 120,
            rewardProsperity: 180,
            rewardExp: 260,
            successLogs: [
              '国境沿いのすべての駅伝所に白い狼煙が上がり、全味方部隊の同時進撃が始まった！',
              '銀流大橋の安全を確認し、総督司令塔を包囲する最終布陣が完了した。',
              '街道の民の歓声に送られ、決戦へ向かう精鋭たちが一つになった！',
            ],
            failureLogs: [
              '強風で狼煙の火種が消え、連絡伝達をやり直すことになった。',
              '渡河路の霧で合流時刻がずれ、一日再調整した。',
              '駅伝馬の疲労が重なり、予備馬の手配に時間を要した。',
            ],
            ongoingLogs: [
              '街道の駅伝所を繋いで進撃時刻の密書を届けています。',
              '大河の渡河点に待機部隊を集結させています。',
              '国境司令塔周辺の風向きと布陣を確認しています。',
            ],
          },
        ],
        bossQuest: {
          scenarioKey: 'wind_ch5_final_boss',
          scenarioChapter: 5,
          scenarioStepLabel: '最終決戦 · ラスボス',
          isBoss: true,
          isFinalBoss: true,
          bossTargetLevel: 7,
          bossTownDamage: 950,
          title: '隣国侵攻総督・鉄壁のヴァルド撃破',
          client: '国王陛下 & 国境防衛総司令部',
          location: '国境要塞・総督司令塔',
          description:
            '孤立してもなお圧倒的な武勇と指揮で立ち塞がる「鉄壁のヴァルド」。彼を討ち、あるいは降伏させねば侵略の脅威は永遠に終わらない。街道と街の未来を懸け、決戦に挑め！',
          hint: '全待機部隊による1日総力決戦。契約全組を揃えて風の機動力を噛み合わせよう。',
          difficulty: 5,
          category: 'wind',
          durationDays: 1,
          weakness: 'wind',
          rewardGold: 1200,
          rewardProsperity: 1500,
          rewardExp: 2500,
          successLogs: [
            '凄絶な指揮戦と白兵戦の末、「鉄壁のヴァルド」の重盾を砕き、ついに侵略軍を完全降伏させた！！',
            'すべての街道を守り抜いた街の結束が隣国の野望を打ち砕き、国境に永遠の平和が訪れた！！',
            '国王陛下から全軍へ凱旋の祝辞が贈られ、この街の駅伝と防衛網は大陸の誇りとなった！！',
          ],
          failureLogs: [
            '鉄壁のヴァルドの重装陣形に押し返され、決着をつけられず退いた。',
            '敵軍の逆襲が国境を押し戻し、街の防衛に甚大な損害が出てしまった。',
            '敵総督の剛剣の前に体勢を崩し、再突撃に備えて撤退した。',
          ],
          ongoingLogs: [
            '司令塔の前でヴァルド親衛隊と一進一退の攻防を繰り広げています。',
            '機動力を活かして鉄壁の死角を突き、総督へ迫っています。',
            '長き防衛戦に決着をつけるべく、全戦力で最後の突撃を仕掛けています。',
          ],
        },
      },
    ],
    ending: {
      headline: '「隣国侵攻総督・鉄壁のヴァルド」を撃破しました！',
      summary:
        '街道と駅伝網への先行投資が国境の命綱を守り抜き、あなたの果断な派遣によって隣国の侵略軍は完全に退けられました。街は王国随一の自由交易・防衛拠点として繁栄を極めます。',
      epilogueQuote:
        '「一本の街道を守り続けた小さな窓口は、やがて国境の平和を支える大動脈となった。」',
    },
  },

  earth: {
    route: 'earth',
    routeTitle: '大地巨獣討伐篇',
    routeShortDesc:
      '開墾と鉱山の発展によって呼び覚まされた大地の暴威を鎮め、大地巨獣ベヒモスキングに挑む開拓物語。',
    badgeLabel: '開墾試練',
    chapters: [
      {
        chapter: 3,
        requiredTownLevel: 3,
        title: '第3章 · 鉱脈を喰らう地底暴竜',
        goalSummary:
          '大鉱脈の基盤を支柱で守り抜き、巣食った地底暴竜を討伐する。',
        enemyName: '鉱脈を喰らう地底暴竜',
        enemySubtitle: '豊かな鉱脈を噛み砕き、都市の地下を空洞化させる猛悪な地竜',
        prerequisites: [
          {
            scenarioKey: 'earth_ch3_p1',
            scenarioChapter: 3,
            scenarioStepLabel: '第3章 属性試練前提 (★4 · 地)',
            isBoss: false,
            title: '地下大空洞の崩落防止支柱工事',
            client: '交易都市・鉱山技師長',
            location: '大鉱脈・第三層空洞',
            description:
              '鉱山と開墾が軌道に乗った矢先、地底暴竜が鉱脈を食い荒らして地下基盤に亀裂が走った。大部隊が戦えるよう、鉄柱を組み上げて空洞を支え切れ！',
            hint: '崩落の危険がある暗闇でも着実に構造を支えきれる堅実（地）な部隊が最適だ。',
            difficulty: 4,
            category: 'earth',
            durationDays: 1,
            weakness: 'earth',
            rewardGold: 220,
            rewardProsperity: 290,
            rewardExp: 520,
            successLogs: [
              '重要区画すべてに太い鉄骨支柱を打ち込み、都市基盤の崩落危機を完全に防いだ！',
              '暴竜が通る掘削孔と旧溶鉱炉の弱点位置を記録し、決戦の舞台を整えた。',
              '坑道内の空気循環も回復させ、全待機部隊で挑める足場が完成した！',
            ],
            failureLogs: [
              '暴竜の通過による激しい揺れで組んだ支柱が倒れ、作業が振り出しに戻った。',
              '落盤から職人を庇って負傷し、工事を完了できなかった。',
              '資材の搬入路が塞がれ、時間内に設置が終わらなかった。',
            ],
            ongoingLogs: [
              '大空洞の天井亀裂を見極め、鉄柱の据え付けを進めています。',
              '岩盤の軋みを聞き分けながら補強楔を打ち込んでいます。',
              '鉱夫たちを護衛しつつ作業を完遂させています。',
            ],
          },
        ],
        bossQuest: {
          scenarioKey: 'earth_ch3_boss',
          scenarioChapter: 3,
          scenarioStepLabel: '第3章 属性ボス · 討伐目標',
          isBoss: true,
          bossTargetLevel: 4,
          bossTownDamage: 360,
          title: '鉱脈を喰らう地底暴竜討伐',
          client: '交易都市ギルド本部',
          location: '大鉱脈・旧溶鉱炉跡',
          description:
            '誘い出した地底暴竜が溶鉱炉跡で牙を剥いた！ 放置・失敗すれば再び都市直下の鉱脈を食い破られ、街が大きく沈下・損壊してしまう。水冷と連撃で仕留めよ！',
          hint: 'マグマを纏う地底竜の鱗には、冷静な水属性の攻めか素早い急所攻撃が刺さる。',
          difficulty: 4,
          category: 'earth',
          durationDays: 1,
          weakness: 'water',
          rewardGold: 320,
          rewardProsperity: 440,
          rewardExp: 680,
          successLogs: [
            '地下水路を決壊させて暴竜の鱗を冷やし固め、一気に喉元を貫いて討伐した！',
            '大鉱脈の平和が戻り、暴竜が掘り当てていた未知の黄金鉱脈まで発見された！',
            '都市の地下が盤石となった一方、さらなる深層・北の霊峰に異常震動が伝わり始めた！',
          ],
          failureLogs: [
            '地底暴竜の灼熱の息と尾撃に圧倒され、撤退を余儀なくされた。',
            '暴竜が地下で暴れた余波で、都市の施設に大きな損害が出た。',
            '硬い鱗を貫けず、負傷者を抱えて地上へ戻った。',
          ],
          ongoingLogs: [
            '旧溶鉱炉跡で地底暴竜の突進を岩柱で受け止めています。',
            '水路の栓を抜き、暴竜の熱鱗を冷やす準備を進めています。',
            '狂暴な地竜と地下空間で死闘を繰り広げています。',
          ],
        },
      },
      {
        chapter: 4,
        requiredTownLevel: 3,
        title: '第4章 · 霊峰の暴走山霊獣',
        goalSummary:
          '崩れた霊峰登山路を切り拓き、暴走する山霊獣を鎮める。',
        enemyName: '霊峰の暴走山霊獣',
        enemySubtitle: '山嶺の木石を纏い、土砂崩れと落石で街へ迫る巨大精霊獣',
        prerequisites: [
          {
            scenarioKey: 'earth_ch4_p1',
            scenarioChapter: 4,
            scenarioStepLabel: '第4章 決戦前提 (★5)',
            isBoss: false,
            title: '霊峰登山路の巨岩砕破と山頂道開通',
            client: '山林開墾庁',
            location: '北の霊峰・七合目崖道',
            description:
              '山霊獣の怒りで霊峰が崩れ、採石場が孤立した。巨岩と土砂を砕いて住民の避難路を確保し、山頂古社への進軍道を力強く押し開け！',
            hint: '急斜面の踏破と巨岩砕破を両立できる堅実（地）な精鋭が頼りになる。',
            difficulty: 5,
            category: 'earth',
            durationDays: 1,
            weakness: 'earth',
            rewardGold: 360,
            rewardProsperity: 460,
            rewardExp: 920,
            successLogs: [
              '巨大な崩落岩を割り除き、孤立していた採石場の住民全員を安全に避難させた！',
              '山頂の祠へ鎮め石を届け切り、山霊獣の纏う岩鎧に亀裂を入れた。',
              '山頂決戦場までの登山路が開通し、あとは暴走山霊獣を鎮めるのみ！',
            ],
            failureLogs: [
              '二次崩落に見舞われ、作業が進まぬまま引き返すことになった。',
              '濃い山霧と落石で道を見失い、救出に間に合わなかった。',
              '山霊獣の眷属に妨害され、負傷して下山した。',
            ],
            ongoingLogs: [
              '七合目の急斜面で巨石を砕きながら道を開いています。',
              '孤立した集落の住民へ縄を渡し、安全圏へ導いています。',
              '山頂方面からの土砂の流れを見極めて足場を固めています。',
            ],
          },
        ],
        bossQuest: {
          scenarioKey: 'earth_ch4_boss',
          scenarioChapter: 4,
          scenarioStepLabel: '第4章 討伐目標',
          isBoss: true,
          bossTargetLevel: 5,
          bossTownDamage: 650,
          title: '霊峰の暴走山霊獣鎮定',
          client: '評議会 & 開墾庁',
          location: '霊峰大噴火口跡・広原',
          description:
            '巨大な角と岩木を纏った山霊獣が麓へ向けて進撃を始めた！ このままでは大規模な土石流で街が埋もれてしまう。疾風の機動で角を砕き、暴走を止めよ！',
          hint: '巨体の懐へ素早く飛び込む風（機敏）の機動力か、山をも揺るがす勇猛さが突破口になる。',
          difficulty: 5,
          category: 'earth',
          durationDays: 1,
          weakness: 'wind',
          rewardGold: 520,
          rewardProsperity: 720,
          rewardExp: 1200,
          successLogs: [
            '山霊獣の巨大な角を風を切る連撃で打ち砕き、暴走していた精霊獣を鎮めた！',
            '穏やかさを取り戻した山霊獣は山の奥へ還り、麓に豊かな湧水と肥沃な土が残った。',
            'しかしその激闘の震動により、大陸最深部の眠れる「大地の巨獣」が目を覚ましつつあった……！',
          ],
          failureLogs: [
            '山霊獣が操る大地の隆起に足場を奪われ、撃破に至らず撤退した。',
            '街外縁へ土石流が押し寄せ、街の発展と施設に大きな被害が出た。',
            '巨大な拳岩を受け止めきれず、負傷して下山した。',
          ],
          ongoingLogs: [
            '噴火口跡の広原で山霊獣の岩石弾をかわしながら接近しています。',
            '露出した胸の核を狙い、攻勢を強めています。',
            '巨大な山神獣と麓の命運を懸けた激闘を繰り広げています。',
          ],
        },
      },
      {
        chapter: 5,
        requiredTownLevel: 3,
        title: '最終章 · 大地の巨獣と開拓者の誇り',
        goalSummary:
          '開拓者たちの要塞杭を打ち込み、目覚めた「大地の巨獣・ベヒモスキング」を討伐する。',
        enemyName: '大地の巨獣・ベヒモスキング',
        enemySubtitle: '歩くたびに山野を割り、都市さえ呑み込もうとする太古の巨獣王',
        prerequisites: [
          {
            scenarioKey: 'earth_ch5_p1',
            scenarioChapter: 5,
            scenarioStepLabel: '最終章 決戦前夜 (★1)',
            isBoss: false,
            title: '開拓地総力戦・巨獣迎撃陣の最終点呼',
            client: '開墾鉱山総連合',
            location: '荒野の鉄杭平原・前線基地',
            description:
              'ついに浮上を始めた巨獣王ベヒモスキングを迎え撃つため、開拓者たちが築いた鉄杭平原の縄と要石を点検し、全パーティーを決戦地へ集結させよ。',
            hint: '決戦に向けた陣地最終確認。どの部隊でも確実に達成できる。',
            difficulty: 1,
            category: 'earth',
            durationDays: 1,
            weakness: 'earth',
            rewardGold: 120,
            rewardProsperity: 180,
            rewardExp: 260,
            successLogs: [
              '鉄杭平原の迎撃網と鎖の結束がすべて完了し、巨獣王を迎え撃つ準備が整った！',
              '開拓者たちのエールを受け、全冒険者部隊が同じ平原に並び立った。',
              '震源座標の計測を終え、大地の巨獣との決戦の時が迫る！',
            ],
            failureLogs: [
              '地割れで鉄杭の一本が緩み、打ち直しに一日かかった。',
              '補給荷車の車軸が折れ、整備し直すことになった。',
              '悪天候により点呼確認が翌日に持ち越された。',
            ],
            ongoingLogs: [
              '鉄杭平原の鎖と要石の張り具合を確かめています。',
              '決戦地周辺の配下魔獣を追い払っています。',
              '全待機パーティーの合流点呼を行っています。',
            ],
          },
        ],
        bossQuest: {
          scenarioKey: 'earth_ch5_final_boss',
          scenarioChapter: 5,
          scenarioStepLabel: '最終決戦 · ラスボス',
          isBoss: true,
          isFinalBoss: true,
          bossTargetLevel: 7,
          bossTownDamage: 950,
          title: '大地の巨獣・ベヒモスキング討伐',
          client: '開墾鉱山総連合 & 国王陛下',
          location: '荒野の鉄杭平原・決戦地',
          description:
            '動く山脈そのもののような伝説の巨獣王・ベヒモスキングが遂に地上へ現れた！ 放置・敗北すれば街ごと大地に沈む。開拓者たちの魂を乗せ、巨獣の王を討ち倒せ！',
          hint: '全待機部隊による1日総力決戦。契約全組を揃えて開墾・防衛力（土）を噛み合わせよう。',
          difficulty: 5,
          category: 'earth',
          durationDays: 1,
          weakness: 'earth',
          rewardGold: 1200,
          rewardProsperity: 1500,
          rewardExp: 2500,
          successLogs: [
            '鉄杭陣に足を封じた瞬間を逃さず、全戦力の一撃でベヒモスキングの巨体を打ち倒した！！',
            '大地を揺るがせた巨獣王の咆哮は止み、街の人々と開拓者たちの歓声が平原に轟いた！！',
            '巨獣の眠った大地からは清らかな泉と黄金の鉱脈が湧き出し、街の繁栄は永遠となった！！',
          ],
          failureLogs: [
            'ベヒモスキングの圧倒的な質量に鉄杭をへし折られ、決着をつけられず退いた。',
            '巨獣が踏み鳴らした地響きで、都市の区画に甚大な被害が出てしまった。',
            '厚い甲殻を貫ききれず、傷を負って再編を余儀なくされた。',
          ],
          ongoingLogs: [
            '鉄杭平原に響く咆哮の中、巨獣王の巨脚を狙って攻撃を重ねています。',
            '鎖と要石で動きを縛り、背中の中枢角へ駆け登ろうとしています。',
            '大地そのものを相手取るような壮絶な総力戦が続いています。',
          ],
        },
      },
    ],
    ending: {
      headline: '「大地の巨獣・ベヒモスキング」を討伐しました！',
      summary:
        '開墾と採掘を尊ぶ街づくりが人々の団結を生み、あなたの采配のもと伝説の巨獣王・ベヒモスキングは見事討伐されました。豊かな鉱脈と沃野を抱くこの街は、揺るぎない繁栄を築き上げます。',
      epilogueQuote:
        '「鍬と鶴嘴から始まった物語は、大地を鎮める開拓の叙事詩として語り継がれた。」',
    },
  },

  light: {
    route: 'light',
    routeTitle: '邪神封印・討伐篇',
    routeShortDesc:
      '神殿と救護の力で街を守り、甦りつつある闇の邪神・マルドゥークの復活を阻止する聖戦記。',
    badgeLabel: '信仰試練',
    chapters: [
      {
        chapter: 3,
        requiredTownLevel: 3,
        title: '第3章 · 穢れの祭壇と堕ちた大神官',
        goalSummary:
          '大聖堂の聖水盤を浄化し、聖堂を穢そうとする大神官を討伐する。',
        enemyName: '穢れの祭壇の大神官',
        enemySubtitle: '邪神の器を造るため、都市の聖堂を反転させて穢す堕落の神官',
        prerequisites: [
          {
            scenarioKey: 'light_ch3_p1',
            scenarioChapter: 3,
            scenarioStepLabel: '第3章 属性試練前提 (★4 · 光)',
            isBoss: false,
            title: '穢された聖水の浄化と聖堂防衛',
            client: '交易都市・大聖堂司祭長',
            location: '交易都市・中央聖水盤',
            description:
              '信仰の要である大聖堂の聖水盤に、何者かが邪神の血を混ぜ込んだ！ 聖水が腐敗する前に浄化儀式を執り行い、襲撃者から聖堂を守り抜け。',
            hint: '聖なる加護を扱い、負傷した市民や聖職者を献身的に守れる正義（光）の部隊が最適。',
            difficulty: 4,
            category: 'light',
            durationDays: 1,
            weakness: 'light',
            rewardGold: 220,
            rewardProsperity: 290,
            rewardExp: 520,
            successLogs: [
              '闇の刺客を退けながら浄化の祈りを完遂し、聖水盤に澄んだ輝きが戻った！',
              '郊外の光の聖杯も安全に運び込み、地下の逆さ祭壇を討つ準備が整った。',
              '穢れの元凶である堕落大神官の潜伏先を完全に突き止めた！',
            ],
            failureLogs: [
              '刺客の妨害で浄化儀式が中断し、聖水の回復に手間取った。',
              '聖堂前で激突して負傷者が出て、防衛線を下げざるを得なかった。',
              '浄化触媒が不足し、準備からやり直すことになった。',
            ],
            ongoingLogs: [
              '聖水盤の周囲に護衛陣を敷き、司祭たちの浄化を守っています。',
              '汚染された水の流出先を辿り、逆さ祭壇の位置を探っています。',
              '大聖堂の扉を窺う怪しい影を警戒しています。',
            ],
          },
        ],
        bossQuest: {
          scenarioKey: 'light_ch3_boss',
          scenarioChapter: 3,
          scenarioStepLabel: '第3章 属性ボス · 討伐目標',
          isBoss: true,
          bossTargetLevel: 4,
          bossTownDamage: 360,
          title: '穢れの祭壇の大神官討伐',
          client: '交易都市評議会 & 大聖堂',
          location: '聖堂地下・逆さの祭壇',
          description:
            '光の聖杯を恐れ焦った堕落の大神官が、地下祭壇の封印を無理やり破り始めた！ 放置すれば街全体が闇の呪いに呑み込まれる。聖杯の光を掲げ、邪悪を祓え！',
          hint: '偽らざる清浄な光（光）を持つ部隊が戦力を大きく引き上げる。',
          difficulty: 4,
          category: 'light',
          durationDays: 1,
          weakness: 'light',
          rewardGold: 320,
          rewardProsperity: 440,
          rewardExp: 680,
          successLogs: [
            '光の聖杯を掲げた一閃が邪悪な祭壇を浄化し、堕落の大神官を討ち滅ぼした！',
            '都市を侵していた疫病と呪いが晴れ、大聖堂の鐘が清らかに鳴り響いた。',
            '大神官が遺した予言書により、次なる災厄「背教の聖騎士」の影が浮かび上がった！',
          ],
          failureLogs: [
            '大神官が放つ深淵の呪いに押し負け、地下祭壇から退却した。',
            '邪悪な魔力が地上に溢れ、都市の発展と治安に大打撃を受けた。',
            '闇の守護獣に阻まれ、負傷して聖堂へ引き揚げた。',
          ],
          ongoingLogs: [
            '逆さの祭壇から噴き上がる闇の炎を、聖杯の光で押し返しています。',
            '堕落した神官の結界を削り、祭壇中央へ迫っています。',
            '都市の祈りを背に、邪悪な儀式の破壊を進めています。',
          ],
        },
      },
      {
        chapter: 4,
        requiredTownLevel: 3,
        title: '第4章 · 災厄を喚ぶ背教の聖騎士',
        goalSummary:
          '古代封印神殿の結界を修復し、闇に堕ちた聖騎士を討ち果たす。',
        enemyName: '災厄を喚ぶ背教の聖騎士',
        enemySubtitle: '邪神の降臨を企て、封印神殿へ攻め寄せる黒鎧の騎士',
        prerequisites: [
          {
            scenarioKey: 'light_ch4_p1',
            scenarioChapter: 4,
            scenarioStepLabel: '第4章 決戦前提 (★5)',
            isBoss: false,
            title: '古代封印神殿・聖域結界の最終修復',
            client: '封印守護司祭',
            location: '北の聖山・古代封印神殿',
            description:
              '邪神マルドゥークを封じる古代封印神殿の結界石が傷つけられ、堕落騎士団の前衛が迫っている。前衛隊を退けつつ結界を再起動させよ！',
            hint: '神聖な祈りと激しい戦闘を同時にこなせる高潔（光）な精鋭が要となる。',
            difficulty: 5,
            category: 'light',
            durationDays: 1,
            weakness: 'light',
            rewardGold: 360,
            rewardProsperity: 460,
            rewardExp: 920,
            successLogs: [
              '壊された7つの結界石を修復し、さらに堕落騎士団の前衛隊を完全に撃破した！',
              '神殿に潜伏していた裏切り者を排除し、聖山の防衛態勢を立て直した。',
              '神殿前庭へ進み、背教の聖騎士と決着をつける舞台が整った！',
            ],
            failureLogs: [
              '闇の魔獣の猛攻で修復作業が妨害され、結界が戻りきらなかった。',
              '神殿の瘴気にあてられて負傷し、下山を余儀なくされた。',
              '黒鎧騎士団の突撃に阻まれ、前庭へ到達できなかった。',
            ],
            ongoingLogs: [
              '古代封印神殿の柱に新しい結界石をはめ込んでいます。',
              '迫りくる闇の眷属と堕落騎士を門前で食い止めています。',
              '司祭と共に封印文様の再起動を進めています。',
            ],
          },
        ],
        bossQuest: {
          scenarioKey: 'light_ch4_boss',
          scenarioChapter: 4,
          scenarioStepLabel: '第4章 討伐目標',
          isBoss: true,
          bossTargetLevel: 5,
          bossTownDamage: 650,
          title: '災厄を喚ぶ背教の聖騎士討伐',
          client: '防衛総司令部 & 大神殿',
          location: '古代封印神殿・前庭',
          description:
            '闇の剣を携えた背教の聖騎士が、封印神殿の扉を断ち割ろうとしている！ 敗れれば邪神の呪いが都市へ溢れ出し、街は壊滅的な打撃を受ける。光の刃で救済と決着を！',
          hint: 'かつての聖騎士を打ち倒すには、曇りなき正義（光）と揺るがぬ闘志が勝る。',
          difficulty: 5,
          category: 'light',
          durationDays: 1,
          weakness: 'light',
          rewardGold: 520,
          rewardProsperity: 720,
          rewardExp: 1200,
          successLogs: [
            '凄絶な剣戟の果てに背教の聖騎士を打ち倒し、その呪われた黒鎧を光で砕いた！',
            '聖騎士は最期に正気を取り戻し、「地下深部の邪神を頼む」と言い残して逝った。',
            'しかし壊れかけていた最後の封印が解け、邪神マルドゥークの影が地上へ這い出し始めた……！',
          ],
          failureLogs: [
            '背教騎士の闇の剣技に圧倒され、神殿前庭から退けられた。',
            '封印の一部が砕かれた余波が街を襲い、深刻な損害が出た。',
            '呪いの波動を受けて負傷し、再起を期して後退した。',
          ],
          ongoingLogs: [
            '古代封印神殿の石段で背教の聖騎士と激しい剣戟を交えています。',
            '闇の波動を光の盾で弾き、致命の一撃を叩き込む隙を探っています。',
            '街の平和と仲間の誇りを懸け、堕ちた英雄と対峙しています。',
          ],
        },
      },
      {
        chapter: 5,
        requiredTownLevel: 3,
        title: '最終章 · 蘇りし邪神と聖域の祈り',
        goalSummary:
          '聖灯を灯して街の祈りを束ね、「闇の邪神・マルドゥーク」を討滅する。',
        enemyName: '蘇りし闇の邪神・マルドゥーク',
        enemySubtitle: '永き封印から目覚め、世界に終焉の闇をもたらさんとする太古の邪神',
        prerequisites: [
          {
            scenarioKey: 'light_ch5_p1',
            scenarioChapter: 5,
            scenarioStepLabel: '最終章 決戦前夜 (★1)',
            isBoss: false,
            title: '大聖堂の祈り・邪神討伐の聖灯点火',
            client: '大聖堂教皇 & 救護院連合',
            location: '封印神殿前・光の聖陣',
            description:
              '太古の邪神マルドゥークとの決戦を前に、街を取り巻く聖火台へ黄金の聖火を灯し、すべての救護・防衛隊と冒険者を神殿前に結集させよ。',
            hint: '決戦に向けた光の結界展開。どの部隊でも確実に達成できる。',
            difficulty: 1,
            category: 'light',
            durationDays: 1,
            weakness: 'light',
            rewardGold: 120,
            rewardProsperity: 180,
            rewardExp: 260,
            successLogs: [
              '7つの聖火台すべてに黄金の聖火が灯り、邪神の本殿を照らし出す光の柱が立ち昇った！',
              '救護隊と騎士団の祈りがひとつになり、決戦へ向かう全パーティーに光の加護が宿った。',
              'すべての準備は整った――いざ、蘇りし闇の邪神・マルドゥークとの最終決戦へ！',
            ],
            failureLogs: [
              '強風で最後の聖火が消え、再点火に一日を要した。',
              '救護陣の機材運搬が遅れ、準備を翌日に繰り越した。',
              '闇の霧が濃く、視界確保をやり直すことになった。',
            ],
            ongoingLogs: [
              '聖山を囲む聖火台に黄金の聖火を灯しています。',
              '大聖堂前庭で最終防衛結界の陣形を整えています。',
              '全部隊の合流と加護の祈りを完了させています。',
            ],
          },
        ],
        bossQuest: {
          scenarioKey: 'light_ch5_final_boss',
          scenarioChapter: 5,
          scenarioStepLabel: '最終決戦 · ラスボス',
          isBoss: true,
          isFinalBoss: true,
          bossTargetLevel: 7,
          bossTownDamage: 950,
          title: '蘇りし闇の邪神・マルドゥーク討伐',
          client: '大聖堂教皇 & 王国総本山',
          location: '封印神殿最奥・奈落の神座',
          description:
            '幾重もの闇の翼を広げ、奈落の神座に姿を現した太古の邪神・マルドゥーク！ 放置・敗北すれば街は永劫の闇に沈む。人々の祈りと光のすべてを剣に乗せ、邪神を滅ぼせ！',
          hint: '全待機部隊による1日総力決戦。契約全組を揃えて聖なる守護の力（光）を噛み合わせよう。',
          difficulty: 5,
          category: 'light',
          durationDays: 1,
          weakness: 'light',
          rewardGold: 1200,
          rewardProsperity: 1500,
          rewardExp: 2500,
          successLogs: [
            '街中の祈りがひとつの光となって邪神を貫き、蘇りし闇の邪神・マルドゥークを完全に討滅した！！',
            '奈落の神座は清らかな光に満たされ、二度と闇の災厄が蘇らぬよう永遠の封印が施された！！',
            '暁の陽光が大聖堂を照らし、救済と希望の時代が幕を開けた！！',
          ],
          failureLogs: [
            '邪神の放つ深淵の滅びの波動に押し戻され、決死の突撃も一歩及ばず撤退した。',
            '邪神の呪力が地上へ溢れ、都市の施設に甚大な被害が出てしまった。',
            '強大な闇の威圧の前に膝をつき、態勢を立て直すことになった。',
          ],
          ongoingLogs: [
            '奈落の神座で邪神の闇の翼を切り裂き、核へと迫っています。',
            '七聖火の加護を受けながら、絶え間ない闇の波動を耐え抜いています。',
            '街と世界の光を守るべく、邪神マルドゥークと最後の死闘を繰り広げています。',
          ],
        },
      },
    ],
    ending: {
      headline: '「蘇りし闇の邪神・マルドゥーク」を討滅しました！',
      summary:
        '神殿と救護院への篤い投資が人々の心と絆を照らし、あなたの導きのもと集った冒険者たちがついに闇の邪神・マルドゥークを滅ぼしました。街は大陸の希望を象徴する聖都として輝き続けます。',
      epilogueQuote:
        '「誰かの痛みに寄り添い続けた窓口の灯は、やがて世界から闇を祓う黎明となった。」',
    },
  },

  dark: {
    route: 'dark',
    routeTitle: '叛逆貴族追及篇',
    routeShortDesc:
      '諜報・治安局の網を駆使して王国の裏に蠢く陰謀を暴き、叛逆貴族の屋敷へ突入して逮捕するサスペンス劇。',
    badgeLabel: '諜報試練',
    chapters: [
      {
        chapter: 3,
        requiredTownLevel: 3,
        title: '第3章 · 偽造貨幣団と経済の闇',
        goalSummary:
          '街の裏経済を侵す偽金貨の流通網を辿り、偽造貨幣団の元締めを検挙する。',
        enemyName: '偽造貨幣団の元締め',
        enemySubtitle: '大量の偽金貨を流通させ、交易都市の経済と治安を崩壊させる黒幕',
        prerequisites: [
          {
            scenarioKey: 'dark_ch3_p1',
            scenarioChapter: 3,
            scenarioStepLabel: '第3章 属性試練前提 (★4 · 闇)',
            isBoss: false,
            title: '偽金貨流通ルートの徹底追跡',
            client: '交易都市・造幣監査官',
            location: '交易都市・両替商通り',
            description:
              '諜報網が察知した裏社会の異変――市場に精巧な偽金貨が大量に出回り始めた。運び屋と裏賭場を辿り、下水道奥の製造工場を突き止めよ。',
            hint: '金銭と街の裏事情に明るく、人脈を使って真実を辿れる現実主義（闇）の部隊が強い。',
            difficulty: 4,
            category: 'dark',
            durationDays: 1,
            weakness: 'dark',
            rewardGold: 220,
            rewardProsperity: 290,
            rewardExp: 520,
            successLogs: [
              '偽金貨の微細な鋳造傷から、下水道奥の旧鋳造場がアジトだと特定した！',
              '監禁されていた職人を保護し、背後で糸を引く「叛逆貴族」の存在を裏付けた。',
              '運び屋の証言を引き出し、元締めが雇う私兵の規模と配置を把握した！',
            ],
            failureLogs: [
              '賭場の用心棒に阻まれ、運び屋の身柄を取り逃がした。',
              '偽の手がかりに振り回され、偽造工場へ辿り着けなかった。',
              '尾行が露見して乱闘になり、負傷して退いた。',
            ],
            ongoingLogs: [
              '両替商通りの帳簿から偽金貨の流入元を逆算しています。',
              '夜間の賭場に出入りする運び屋を尾行しています。',
              '下水道へ続く怪しい資材搬入口を調べています。',
            ],
          },
        ],
        bossQuest: {
          scenarioKey: 'dark_ch3_boss',
          scenarioChapter: 3,
          scenarioStepLabel: '第3章 属性ボス · 討伐目標',
          isBoss: true,
          bossTargetLevel: 4,
          bossTownDamage: 360,
          title: '偽造貨幣団の元締め検挙戦',
          client: '交易都市治安評議会',
          location: '下水道最奥・旧地下鋳造所',
          description:
            '追い詰められた偽造貨幣団の元締めが、大量の偽金貨と雇兵を抱えて都市の商業組合を乗っ取ろうとしている！ 地下鋳造所を急襲し、極印ごと検挙せよ！',
          hint: '狭い地下通路で火薬や鋳造炉を使いこなす元締めには、機動力（風）と的確な制圧が刺さる。',
          difficulty: 4,
          category: 'dark',
          durationDays: 1,
          weakness: 'wind',
          rewardGold: 320,
          rewardProsperity: 440,
          rewardExp: 680,
          successLogs: [
            '地下鋳造所を完全包囲して元締めを捕縛し、すべての偽造極印と金塊を押収した！',
            '交易都市の通貨信用は完全に回復し、街の経済がかつてない勢いで回り始めた。',
            '押収した機密書簡には、レオンハルト伯爵と繋がる「近衛軍の内通者・ゼノ」の名が記されていた！',
          ],
          failureLogs: [
            '元締めが仕掛けた爆薬で通路が崩れ、検挙に失敗して撤退した。',
            '偽金貨の混乱が広がり、都市の経済と発展に痛手を受けた。',
            '私兵団の猛攻を突破できず、負傷して引き返した。',
          ],
          ongoingLogs: [
            '下水道の鉄格子を破り、鋳造所の広間へなだれ込んでいます。',
            '溶鉱炉を盾にする元締めの護衛兵を各個制圧しています。',
            '偽造極印が焼却される前に、元締めの身柄を確保しようとしています。',
          ],
        },
      },
      {
        chapter: 4,
        requiredTownLevel: 3,
        title: '第4章 · 近衛裏切り部隊と要塞の夜',
        goalSummary:
          '秘密記録庫から叛逆の決定的証拠を奪取し、裏切り隊長ゼノを討ち倒す。',
        enemyName: '近衛裏切り部隊長・ゼノ',
        enemySubtitle: 'レオンハルト伯爵に買収され、武器庫を狙う精鋭隊長',
        prerequisites: [
          {
            scenarioKey: 'dark_ch4_p1',
            scenarioChapter: 4,
            scenarioStepLabel: '第4章 決戦前提 (★5)',
            isBoss: false,
            title: '貴族迎賓館・叛逆密書と武器庫の確保',
            client: '特務査察官',
            location: '行政区・貴族迎賓館＆武器庫',
            description:
              '防衛系統に紛れ込んだ内通者たちの会合に踏み込み、叛逆者リストと武器庫強奪計画書を奪取せよ。一発勝負の極秘潜入作戦だ！',
            hint: '嘘や偽装を見抜き、一瞬で核心を突く緻密な探索（水）と連携が決め手になる。',
            difficulty: 5,
            category: 'water',
            durationDays: 1,
            weakness: 'water',
            rewardGold: 360,
            rewardProsperity: 460,
            rewardExp: 920,
            successLogs: [
              '秘密会合に踏み込んで血判状を奪取し、さらに武器庫の暗殺者も一掃した！',
              '司令部の粛清が一気に行われ、裏切り部隊長ゼノは完全に孤立した。',
              'ゼノが捨て身の夜襲を仕掛けてくる前に、鐘楼橋で迎え撃つ準備が整った！',
            ],
            failureLogs: [
              '護衛の剣士に気づかれ、会合の参加者が散り散りに逃げてしまった。',
              '金庫の防御機構に阻まれ、タイムリミットで撤退した。',
              '乱闘の中で負傷者が出て、密書を取り逃がした。',
            ],
            ongoingLogs: [
              '貴族迎賓館の回廊に潜み、会合室の警備を調べています。',
              '秘密の合言葉を解析して扉の解錠を進めています。',
              '武器庫の暗殺者を排除し、証拠の原本を確保しています。',
            ],
          },
        ],
        bossQuest: {
          scenarioKey: 'dark_ch4_boss',
          scenarioChapter: 4,
          scenarioStepLabel: '第4章 討伐目標',
          isBoss: true,
          bossTargetLevel: 5,
          bossTownDamage: 650,
          title: '近衛裏切り部隊長・ゼノ討伐戦',
          client: '防衛総司令部',
          location: '北の鐘楼橋',
          description:
            '正体が暴かれた裏切り隊長ゼノが、私兵を率いて防衛指揮所へ決死の夜襲を仕掛けてきた！ 止めねば街が内側から崩壊する。ゼノを打ち破り、真の黒幕への道を拓け！',
          hint: '熟練の騎士隊を相手取るには、苛烈な突破力（火）と組織立った包囲戦術が効く。',
          difficulty: 5,
          category: 'dark',
          durationDays: 1,
          weakness: 'fire',
          rewardGold: 520,
          rewardProsperity: 720,
          rewardExp: 1200,
          successLogs: [
            '鐘楼橋の夜戦でゼノの私兵団を打ち破り、裏切り隊長ゼノを完全捕縛した！',
            'ゼノの自白と証拠品がすべて揃い、王室から「叛逆伯爵・レオンハルトの逮捕令」が下った！',
            'ついに最終決戦「叛逆伯爵邸突入」の幕が上がる！',
          ],
          failureLogs: [
            'ゼノの精鋭部隊の連携に押され、指揮所前から後退を余儀なくされた。',
            '内部の戦闘で重要施設が焼き払われ、街の発展に大きな傷がついた。',
            '夜の闇に紛れた逆襲を受け、負傷して撤退した。',
          ],
          ongoingLogs: [
            '鐘楼橋の上でゼノ率いる裏切り精鋭隊と激突しています。',
            '松明を掲げ、逃走を図るゼノの退路を塞いでいます。',
            '反逆の要を断つべく、最後の白兵戦を繰り広げています。',
          ],
        },
      },
      {
        chapter: 5,
        requiredTownLevel: 3,
        title: '最終章 · 叛逆伯爵の陰謀と屋敷突入逮捕',
        goalSummary:
          '王室逮捕状と包囲網を整え、私兵要塞と化したレオンハルト伯爵邸へ突入して叛逆貴族を逮捕する。',
        enemyName: '叛逆伯爵・レオンハルト逮捕戦',
        enemySubtitle: '王位転覆を企て、重武装の私兵団と魔導兵器で屋敷を固める叛逆貴族',
        prerequisites: [
          {
            scenarioKey: 'dark_ch5_p1',
            scenarioChapter: 5,
            scenarioStepLabel: '最終章 決戦前夜 (★1)',
            isBoss: false,
            title: '王都密使との合流・叛逆伯爵包囲布告',
            client: '王室秘密監察総監',
            location: '伯爵領境界・密使連絡点',
            description:
              'レオンハルト伯爵を逃走させず現行犯で逮捕するため、王室司法官から正式な逮捕状を受け取り、屋敷周辺の海路・陸路を封鎖する最終配置に着け！',
            hint: '決戦突入前の逮捕状受領と封鎖手配。どの部隊でも確実に達成できる。',
            difficulty: 1,
            category: 'dark',
            durationDays: 1,
            weakness: 'dark',
            rewardGold: 120,
            rewardProsperity: 180,
            rewardExp: 260,
            successLogs: [
              '王室逮捕状を受領し、伯爵邸の裏崖船着き場と外郭の監視哨を静かに押さえ切った！',
              'これでレオンハルト伯爵の逃走経路は完全に断たれ、突入の合図を待つばかりとなった。',
              '全待機パーティーに屋敷見取り図が配られ、叛逆伯爵逮捕戦が始まる！',
            ],
            failureLogs: [
              '濃霧で王室密使との合流時刻がずれ、受領を翌日に繰り越した。',
              '領境界の検問が厳しく、迂回に一日を要した。',
              '連絡暗号の確認に手間取り、再配置を行った。',
            ],
            ongoingLogs: [
              '伯爵領境界で王室密使と落ち合い、逮捕状の写しを受け取っています。',
              '外郭の森と船着き場の見張りを静かに無力化しています。',
              '伯爵邸突入に向けた全隊の配置を確認しています。',
            ],
          },
        ],
        bossQuest: {
          scenarioKey: 'dark_ch5_final_boss',
          scenarioChapter: 5,
          scenarioStepLabel: '最終決戦 · ラスボス',
          isBoss: true,
          isFinalBoss: true,
          bossTargetLevel: 7,
          bossTownDamage: 950,
          title: '叛逆伯爵・レオンハルト逮捕戦',
          client: '国王陛下 & 王室司法総監',
          location: '伯爵邸・大広間＆隠し玉座の間',
          description:
            '逃亡も証拠隠滅も絶たれた叛逆伯爵・レオンハルトが、私財で買い集めた禁忌の魔導甲冑と最精鋭親衛隊を繰り出し最後の悪あがきに出た！ 屋敷へ突入し、伯爵を逮捕せよ！',
          hint: '全待機部隊による1日総力決戦。契約全組を揃えて治安・諜報力（闇）を噛み合わせよう。',
          difficulty: 5,
          category: 'dark',
          durationDays: 1,
          weakness: 'dark',
          rewardGold: 1200,
          rewardProsperity: 1500,
          rewardExp: 2500,
          successLogs: [
            '魔導甲冑を打ち砕き、隠し玉座の間に追い詰めた叛逆伯爵レオンハルトを現行犯で逮捕した！！',
            '押収された密約書と共に伯爵は王都へ連行され、王国を揺るがせた巨大陰謀は完全に粉砕された！！',
            '影から街と王国を守り抜いたギルドの功績に国王から特別褒賞が下され、平和な日常が守られた！！',
          ],
          failureLogs: [
            '魔導甲冑と親衛隊の死兵じみた反撃を受け、逮捕目前で退却を余儀なくされた。',
            '伯爵側の工作員が街で暴動を起こし、都市の治安と発展に甚大な被害が出てしまった。',
            '大広間の仕掛け罠に足を取られ、体制を立て直すことになった。',
          ],
          ongoingLogs: [
            '伯爵邸の大広間で親衛隊の包囲を切り崩し、奥の玉座の間へ迫っています。',
            '魔導甲冑の弱点となる接合部を狙い、連携攻撃を叩き込んでいます。',
            '王国の正義と真実を懸け、叛逆伯爵の身柄を追い詰め続けています。',
          ],
        },
      },
    ],
    ending: {
      headline: '「叛逆伯爵・レオンハルト」を逮捕し陰謀を粉砕しました！',
      summary:
        '諜報と治安への地道な投資が幾重もの闇の繋がりを解き明かし、あなたの冷静な采配のもと屋敷突入作戦は成功を収めました。叛逆貴族は法の裁きを受け、街と王国は内憂から完全に解き放たれます。',
      epilogueQuote:
        '「誰にも気づかれぬ小さな違和感を見逃さなかった受付日誌が、王国最大の陰謀を止めた。」',
    },
  },
};

export function getScenarioRouteScore(
  route: ScenarioRoute,
  development: TownDevelopment
): number {
  switch (route) {
    case 'light':
      return (development.wind + development.fire) / 2;
    case 'dark':
      return (development.earth + development.water) / 2;
    default:
      return development[route];
  }
}

export function getRecommendedRouteFromDevelopment(
  development: TownDevelopment,
  tieBreakSector?: ScenarioRoute | null
): ScenarioRoute {
  let maxVal = -1;
  for (const sector of ROUTE_ORDER) {
    const value = getScenarioRouteScore(sector, development);
    if (value > maxVal) {
      maxVal = value;
    }
  }
  if (
    tieBreakSector &&
    getScenarioRouteScore(tieBreakSector, development) === maxVal
  ) {
    return tieBreakSector;
  }
  for (const sector of ROUTE_ORDER) {
    if (getScenarioRouteScore(sector, development) === maxVal) {
      return sector;
    }
  }
  return 'fire';
}

export function isChapterTwoCleared(completedKeys: string[]): boolean {
  return completedKeys.some((key) => LEGACY_CHAPTER_TWO_BOSS_KEYS.has(key));
}

export function getDefeatedAttributeRoutes(completedKeys: string[]): ScenarioRoute[] {
  const completedSet = new Set(completedKeys);
  return ROUTE_ORDER.filter((route) =>
    completedSet.has(ATTRIBUTE_CH3_BOSS_KEYS[route])
  );
}

export function isRouteFinalBossCleared(
  completedKeys: string[],
  scenarioRoute: ScenarioRoute
): boolean {
  const routeDef = SCENARIO_ROUTES[scenarioRoute];
  const finalChapter = routeDef.chapters[routeDef.chapters.length - 1];
  return Boolean(
    finalChapter && completedKeys.includes(finalChapter.bossQuest.scenarioKey)
  );
}

export function isMainScenarioKey(key?: string | null): boolean {
  return Boolean(key && key.startsWith('main_'));
}

export function getScenarioRouteFinalKey(route: ScenarioRoute): string {
  const routeDef = SCENARIO_ROUTES[route];
  const finalChapter = routeDef.chapters[routeDef.chapters.length - 1];
  return finalChapter.bossQuest.scenarioKey;
}

export function isAttributeTrialCompleted(
  completedKeys: string[],
  route: ScenarioRoute
): boolean {
  return completedKeys.includes(getScenarioRouteFinalKey(route));
}

export function getUndefeatedTrialRoutes(
  completedKeys: string[]
): ScenarioRoute[] {
  const completedSet = new Set(completedKeys);
  return ROUTE_ORDER.filter((route) => {
    const routeDef = SCENARIO_ROUTES[route];
    const finalChapter = routeDef.chapters[routeDef.chapters.length - 1];
    return !completedSet.has(finalChapter.bossQuest.scenarioKey);
  });
}

export function getInProgressTrialRoute(
  completedKeys: string[]
): ScenarioRoute | null {
  const completedSet = new Set(completedKeys);
  return (
    ROUTE_ORDER.find(
      (route) =>
        completedSet.has(ATTRIBUTE_CH3_PREREQ_KEYS[route]) &&
        !completedSet.has(ATTRIBUTE_CH3_BOSS_KEYS[route])
    ) ??
    ROUTE_ORDER.find(
      (route) =>
        completedSet.has(ATTRIBUTE_CH3_BOSS_KEYS[route]) &&
        !isAttributeTrialCompleted(completedKeys, route)
    ) ??
    null
  );
}

export function getNextTrialPrereqTemplate(
  completedKeys: string[],
  route: ScenarioRoute
): ScenarioQuestTemplate | null {
  const completedSet = new Set(completedKeys);
  for (const chapter of SCENARIO_ROUTES[route].chapters) {
    if (completedSet.has(chapter.bossQuest.scenarioKey)) continue;
    return (
      chapter.prerequisites.find((p) => !completedSet.has(p.scenarioKey)) ??
      null
    );
  }
  return null;
}

export interface ScenarioWeeklyDraw {
  template: ScenarioQuestTemplate;
  trialRoute: ScenarioRoute | null;
}

export function drawScenarioWeeklyQuest(
  completedKeys: string[],
  townLevel: number,
  mainTemplate: ScenarioQuestTemplate | null,
  rng: () => number = Math.random
): ScenarioWeeklyDraw | null {
  if (townLevel < ATTRIBUTE_TRIAL_UNLOCK_TOWN_LEVEL) return null;
  const mainCandidate =
    mainTemplate && !mainTemplate.isBoss ? mainTemplate : null;
  const undefeatedRoutes = getUndefeatedTrialRoutes(completedKeys);
  const inProgressRoute = getInProgressTrialRoute(completedKeys);

  let trialCandidate: {
    route: ScenarioRoute;
    template: ScenarioQuestTemplate;
  } | null = null;
  if (inProgressRoute && undefeatedRoutes.includes(inProgressRoute)) {
    const template = getNextTrialPrereqTemplate(completedKeys, inProgressRoute);
    if (template) {
      trialCandidate = { route: inProgressRoute, template };
    }
  }
  if (!trialCandidate) {
    const candidates = undefeatedRoutes
      .filter((route) => route !== inProgressRoute)
      .map((route) => ({
        route,
        template: getNextTrialPrereqTemplate(completedKeys, route),
      }))
      .filter(
        (
          candidate
        ): candidate is {
          route: ScenarioRoute;
          template: ScenarioQuestTemplate;
        } => Boolean(candidate.template)
      );
    if (candidates.length > 0) {
      const index = Math.min(
        candidates.length - 1,
        Math.floor(rng() * candidates.length)
      );
      trialCandidate = candidates[Math.max(0, index)];
    }
  }

  if (!mainCandidate && !trialCandidate) return null;
  if (!mainCandidate) {
    return {
      template: trialCandidate!.template,
      trialRoute: trialCandidate!.route,
    };
  }
  if (!trialCandidate) {
    return { template: mainCandidate, trialRoute: null };
  }
  return rng() < 0.5
    ? { template: mainCandidate, trialRoute: null }
    : { template: trialCandidate.template, trialRoute: trialCandidate.route };
}

export function normalizeScenarioTrack(
  track: 'main' | ScenarioRoute,
  completedKeys: string[]
): 'main' | ScenarioRoute {
  if (track === 'main') return 'main';
  const completedSet = new Set(completedKeys);
  if (!completedSet.has(ATTRIBUTE_CH3_PREREQ_KEYS[track])) return 'main';
  if (isAttributeTrialCompleted(completedKeys, track)) return 'main';
  return track;
}

export function isFinalBossCleared(
  completedKeys: string[],
  _scenarioRoute: ScenarioRoute | null = null
): boolean {
  return completedKeys.includes(MAIN_FINAL_BOSS_KEY);
}

export interface MainStorySummary {
  currentChapterDef: ScenarioChapterDef;
  isCompleted: boolean;
  clearedCount: number;
  totalCount: number;
}

export function getMainStorySummary(completedKeys: string[]): MainStorySummary {
  let clearedCount = 0;
  for (const chapter of MAIN_CHAPTERS) {
    const cleared =
      chapter.chapter === 2
        ? isChapterTwoCleared(completedKeys)
        : completedKeys.includes(chapter.bossQuest.scenarioKey);
    if (!cleared) {
      return {
        currentChapterDef: chapter,
        isCompleted: false,
        clearedCount,
        totalCount: MAIN_CHAPTERS.length,
      };
    }
    clearedCount += 1;
  }
  return {
    currentChapterDef: MAIN_CHAPTERS[MAIN_CHAPTERS.length - 1],
    isCompleted: true,
    clearedCount,
    totalCount: MAIN_CHAPTERS.length,
  };
}

export function buildScenarioQuest(
  tpl: ScenarioQuestTemplate,
  day: number,
  options?: { isPersistent?: boolean }
): Quest {
  return {
    title: tpl.title,
    client: tpl.client,
    location: tpl.location,
    description: tpl.description,
    hint: tpl.hint,
    difficulty: tpl.difficulty,
    category: tpl.category,
    durationDays: tpl.isBoss ? 1 : tpl.durationDays,
    weakness: tpl.weakness,
    rewardGold: tpl.rewardGold,
    rewardProsperity: tpl.rewardProsperity,
    rewardExp: tpl.rewardExp,
    isPersistent: options?.isPersistent ?? true,
    boardDaysStayed: 1,
    isTrouble: false,
    isScenario: true,
    scenarioChapter: tpl.scenarioChapter,
    scenarioKey: tpl.scenarioKey,
    scenarioStepLabel: tpl.scenarioStepLabel,
    isBoss: tpl.isBoss,
    isFinalBoss: tpl.isFinalBoss,
    bossTargetLevel: tpl.bossTargetLevel,
    bossTownDamage: tpl.bossTownDamage,
    successLogs: tpl.successLogs,
    failureLogs: tpl.failureLogs,
    ongoingLogs: tpl.ongoingLogs,
    id: `scenario-${tpl.scenarioKey}-d${day}-${Math.random().toString(36).slice(2, 6)}`,
  };
}

export interface AttributeTrialOffer {
  route: ScenarioRoute;
  routeDef: ScenarioRouteDef;
  currentValue: number;
  requiredValue: number;
  prerequisiteTemplate: ScenarioQuestTemplate;
  bossTemplate: ScenarioQuestTemplate;
  isPrereqCompleted: boolean;
}

export interface ChapterProgressState {
  route: ScenarioRoute | null;
  routeDef: ScenarioRouteDef | null;
  activeDisplayRoute: ScenarioRoute | null;
  currentChapterDef: ScenarioChapterDef;
  isCampaignCompleted: boolean;
  waitingForTownLevel: number | null;
  waitingForFactionDominance: NpcId | null;
  waitingForAttributeThreshold: {
    topSector: ScenarioRoute;
    currentValue: number;
    requiredValue: number;
  } | null;
  waitingForPrereqPower: {
    current: number;
    required: number;
    countedLevelSum: number;
    maxCountedLevelSum: number;
    totalAvgGearPower: number;
  } | null;
  waitingForPrereqInterval: {
    eligibleWeek: number;
    weeksRemaining: number;
  } | null;
  waitingForBossInterval: {
    eligibleWeek: number;
    weeksRemaining: number;
  } | null;
  waitingForAttributeCompletion: {
    clearedCount: number;
    totalCount: number;
  } | null;
  activeQuestTemplate: ScenarioQuestTemplate | null;
  completedPrereqCount: number;
  totalPrereqCount: number;
  isBossUnlocked: boolean;
  isBossDefeated: boolean;
  defeatedAttributeRoutes: ScenarioRoute[];
  highestUndefeatedAttributeOffer: AttributeTrialOffer | null;
  isShowingAttributeChallenge: boolean;
  canSwitchToAttributeChallenge: boolean;
  canSwitchToMainStory: boolean;
}

const EMPTY_DEV: TownDevelopment = {
  fire: 0,
  water: 0,
  wind: 0,
  earth: 0,
};

export function getScenarioProgress(
  completedKeys: string[],
  townLevel: number,
  _scenarioRoute: ScenarioRoute | null = null,
  development: TownDevelopment = EMPTY_DEV,
  activeScenarioTrack: 'main' | ScenarioRoute = 'main',
  parties?: AdventurerParty[],
  currentWeek?: number,
  nextPrereqEligibleWeek?: number,
  nextBossEligibleWeek?: number,
  preferredTrialRoute?: ScenarioRoute | null,
  dominanceNpcId: NpcId | null = null
): ChapterProgressState {
  const completedSet = new Set(completedKeys);
  const defeatedAttributeRoutes = getDefeatedAttributeRoutes(completedKeys);

  const prereqPower = parties ? computeGuildPrereqPower(parties) : null;
  const checkPrereqGate = (
    chapter: number,
    isBossUnlocked: boolean
  ): {
    waitingForPrereqPower: ChapterProgressState['waitingForPrereqPower'];
    waitingForPrereqInterval: ChapterProgressState['waitingForPrereqInterval'];
  } => {
    if (isBossUnlocked) {
      return { waitingForPrereqPower: null, waitingForPrereqInterval: null };
    }
    const requiredPower = getRequiredPrereqPowerForChapter(chapter);
    if (prereqPower && requiredPower > 0 && prereqPower.total < requiredPower) {
      return {
        waitingForPrereqPower: {
          current: prereqPower.total,
          required: requiredPower,
          countedLevelSum: prereqPower.countedLevelSum,
          maxCountedLevelSum: prereqPower.maxCountedLevelSum,
          totalAvgGearPower: prereqPower.totalAvgGearPower,
        },
        waitingForPrereqInterval: null,
      };
    }
    if (
      typeof currentWeek === 'number' &&
      typeof nextPrereqEligibleWeek === 'number' &&
      currentWeek < nextPrereqEligibleWeek
    ) {
      return {
        waitingForPrereqPower: null,
        waitingForPrereqInterval: {
          eligibleWeek: nextPrereqEligibleWeek,
          weeksRemaining: nextPrereqEligibleWeek - currentWeek,
        },
      };
    }
    return { waitingForPrereqPower: null, waitingForPrereqInterval: null };
  };

  const checkBossGate = (
    isBossUnlocked: boolean
  ): ChapterProgressState['waitingForBossInterval'] => {
    if (
      !isBossUnlocked ||
      typeof currentWeek !== 'number' ||
      typeof nextBossEligibleWeek !== 'number' ||
      currentWeek >= nextBossEligibleWeek
    ) {
      return null;
    }
    return {
      eligibleWeek: nextBossEligibleWeek,
      weeksRemaining: nextBossEligibleWeek - currentWeek,
    };
  };

  // Chapter 1 (Town Lv.1, unified)
  if (!completedSet.has(CHAPTER_ONE.bossQuest.scenarioKey)) {
    const prereqDoneCount = CHAPTER_ONE.prerequisites.filter((p) =>
      completedSet.has(p.scenarioKey)
    ).length;
    const nextPrereq =
      CHAPTER_ONE.prerequisites.find((p) => !completedSet.has(p.scenarioKey)) ??
      null;
    const isBossUnlocked = nextPrereq === null;
    const gate = checkPrereqGate(1, isBossUnlocked);
    const waitingForBossInterval = checkBossGate(isBossUnlocked);
    const blocked = Boolean(
      gate.waitingForPrereqPower ||
        gate.waitingForPrereqInterval ||
        waitingForBossInterval
    );
    return {
      route: null,
      routeDef: null,
      activeDisplayRoute: null,
      currentChapterDef: CHAPTER_ONE,
      isCampaignCompleted: false,
      waitingForTownLevel: null,
      waitingForFactionDominance: dominanceNpcId ?? null,
      waitingForAttributeThreshold: null,
      ...gate,
      waitingForBossInterval,
      waitingForAttributeCompletion: null,
      activeQuestTemplate: blocked
        ? null
        : isBossUnlocked
          ? CHAPTER_ONE.bossQuest
          : nextPrereq,
      completedPrereqCount: prereqDoneCount,
      totalPrereqCount: CHAPTER_ONE.prerequisites.length,
      isBossUnlocked,
      isBossDefeated: false,
      defeatedAttributeRoutes,
      highestUndefeatedAttributeOffer: null,
      isShowingAttributeChallenge: false,
      canSwitchToAttributeChallenge: false,
      canSwitchToMainStory: false,
    };
  }

  // Chapter 2 (Town Lv.2, unified)
  if (!isChapterTwoCleared(completedKeys)) {
    const prereqDoneCount = CHAPTER_TWO.prerequisites.filter((p) =>
      completedSet.has(p.scenarioKey)
    ).length;
    const nextPrereq =
      CHAPTER_TWO.prerequisites.find((p) => !completedSet.has(p.scenarioKey)) ??
      null;
    const isBossUnlocked = nextPrereq === null;
    const waitingLv = townLevel < 2 ? 2 : null;
    const gate = waitingLv
      ? { waitingForPrereqPower: null, waitingForPrereqInterval: null }
      : checkPrereqGate(2, isBossUnlocked);
    const waitingForBossInterval = waitingLv
      ? null
      : checkBossGate(isBossUnlocked);
    const blocked = Boolean(
      waitingLv ||
        gate.waitingForPrereqPower ||
        gate.waitingForPrereqInterval ||
        waitingForBossInterval
    );
    return {
      route: null,
      routeDef: null,
      activeDisplayRoute: null,
      currentChapterDef: CHAPTER_TWO,
      isCampaignCompleted: false,
      waitingForTownLevel: waitingLv,
      waitingForFactionDominance: dominanceNpcId ?? null,
      waitingForAttributeThreshold: null,
      ...gate,
      waitingForBossInterval,
      waitingForAttributeCompletion: null,
      activeQuestTemplate: blocked
        ? null
        : isBossUnlocked
          ? CHAPTER_TWO.bossQuest
          : nextPrereq,
      completedPrereqCount: prereqDoneCount,
      totalPrereqCount: CHAPTER_TWO.prerequisites.length,
      isBossUnlocked,
      isBossDefeated: false,
      defeatedAttributeRoutes,
      highestUndefeatedAttributeOffer: null,
      isShowingAttributeChallenge: false,
      canSwitchToAttributeChallenge: false,
      canSwitchToMainStory: false,
    };
  }

  // Gate before Chapter 3: Town Lv.3 required (all six attribute trials unlock here)
  if (townLevel < ATTRIBUTE_TRIAL_UNLOCK_TOWN_LEVEL) {
    return {
      route: null,
      routeDef: null,
      activeDisplayRoute: null,
      currentChapterDef: CHAPTER_TWO,
      isCampaignCompleted: false,
      waitingForTownLevel: ATTRIBUTE_TRIAL_UNLOCK_TOWN_LEVEL,
      waitingForFactionDominance: dominanceNpcId ?? null,
      waitingForAttributeThreshold: null,
      waitingForPrereqPower: null,
      waitingForPrereqInterval: null,
      waitingForBossInterval: null,
      waitingForAttributeCompletion: null,
      activeQuestTemplate: null,
      completedPrereqCount: CHAPTER_TWO.prerequisites.length,
      totalPrereqCount: CHAPTER_TWO.prerequisites.length,
      isBossUnlocked: true,
      isBossDefeated: true,
      defeatedAttributeRoutes,
      highestUndefeatedAttributeOffer: null,
      isShowingAttributeChallenge: false,
      canSwitchToAttributeChallenge: false,
      canSwitchToMainStory: false,
    };
  }

  const mainFinalCleared = completedSet.has(MAIN_FINAL_BOSS_KEY);

  const getRouteChapterState = (
    route: ScenarioRoute
  ): { chapter: ScenarioChapterDef; completed: boolean } => {
    const chapters = SCENARIO_ROUTES[route].chapters;
    for (const ch of chapters) {
      if (!completedSet.has(ch.bossQuest.scenarioKey)) {
        return { chapter: ch, completed: false };
      }
    }
    return { chapter: chapters[chapters.length - 1], completed: true };
  };

  const getMainChapterState = (): {
    chapter: ScenarioChapterDef;
    completed: boolean;
  } => {
    if (!completedSet.has(CHAPTER_THREE.bossQuest.scenarioKey)) {
      return { chapter: CHAPTER_THREE, completed: false };
    }
    if (!completedSet.has(CHAPTER_FOUR.bossQuest.scenarioKey)) {
      return { chapter: CHAPTER_FOUR, completed: false };
    }
    if (!completedSet.has(MAIN_FINAL_BOSS_KEY)) {
      return { chapter: CHAPTER_FIVE, completed: false };
    }
    return { chapter: CHAPTER_FIVE, completed: true };
  };

  const mainChapterState = getMainChapterState();
  const undefeatedTrialRoutes = getUndefeatedTrialRoutes(completedKeys);
  const inProgressTrialRoute = getInProgressTrialRoute(completedKeys);
  const waitingForAttributeCompletion =
    !mainFinalCleared &&
    mainChapterState.chapter.chapter === 5 &&
    !mainChapterState.completed &&
    !completedSet.has('main_ch5_p1') &&
    undefeatedTrialRoutes.length > 0
      ? {
          clearedCount: ROUTE_ORDER.length - undefeatedTrialRoutes.length,
          totalCount: ROUTE_ORDER.length,
        }
      : null;

  const normalizedTrack =
    activeScenarioTrack !== 'main'
      ? normalizeScenarioTrack(activeScenarioTrack, completedKeys)
      : 'main';
  const preferredRouteUsable = Boolean(
    preferredTrialRoute &&
      !isAttributeTrialCompleted(completedKeys, preferredTrialRoute) &&
      !completedSet.has(ATTRIBUTE_CH3_PREREQ_KEYS[preferredTrialRoute])
  );
  const trialRoute: ScenarioRoute | null =
    normalizedTrack !== 'main'
      ? normalizedTrack
      : preferredRouteUsable
        ? preferredTrialRoute ?? null
        : null;
  const topSector = getRecommendedRouteFromDevelopment(development);
  const offerRoute =
    inProgressTrialRoute ??
    (preferredTrialRoute && undefeatedTrialRoutes.includes(preferredTrialRoute)
      ? preferredTrialRoute
      : null) ??
    (undefeatedTrialRoutes.includes(topSector)
      ? topSector
      : (undefeatedTrialRoutes[0] ?? null));

  let highestUndefeatedAttributeOffer: AttributeTrialOffer | null = null;
  if (offerRoute) {
    const routeDef = SCENARIO_ROUTES[offerRoute];
    const { chapter } = getRouteChapterState(offerRoute);
    const prereq = chapter.prerequisites[0];
    highestUndefeatedAttributeOffer = {
      route: offerRoute,
      routeDef,
      currentValue: getScenarioRouteScore(offerRoute, development),
      requiredValue: 0,
      prerequisiteTemplate: prereq,
      bossTemplate: chapter.bossQuest,
      isPrereqCompleted: completedSet.has(prereq.scenarioKey),
    };
  }

  // Trial track: attribute trial route selected by the player
  if (trialRoute) {
    const routeDef = SCENARIO_ROUTES[trialRoute];
    const { chapter, completed } = getRouteChapterState(trialRoute);
    const prereqDoneCount = chapter.prerequisites.filter((p) =>
      completedSet.has(p.scenarioKey)
    ).length;
    const nextPrereq =
      chapter.prerequisites.find((p) => !completedSet.has(p.scenarioKey)) ?? null;
    const isBossUnlocked = nextPrereq === null;
    const gate = completed
      ? { waitingForPrereqPower: null, waitingForPrereqInterval: null }
      : checkPrereqGate(chapter.chapter, isBossUnlocked);
    const waitingForBossInterval = completed
      ? null
      : checkBossGate(isBossUnlocked);
    const blocked = Boolean(
      gate.waitingForPrereqPower ||
        gate.waitingForPrereqInterval ||
        waitingForBossInterval
    );
    const dominanceBlocked = Boolean(dominanceNpcId);
    return {
      route: trialRoute,
      routeDef,
      activeDisplayRoute: trialRoute,
      currentChapterDef: chapter,
      isCampaignCompleted: false,
      waitingForTownLevel: null,
      waitingForFactionDominance: dominanceNpcId ?? null,
      waitingForAttributeThreshold: null,
      ...gate,
      waitingForBossInterval,
      waitingForAttributeCompletion,
      activeQuestTemplate:
        completed || blocked || dominanceBlocked
          ? null
          : isBossUnlocked
            ? chapter.bossQuest
            : nextPrereq,
      completedPrereqCount: completed
        ? chapter.prerequisites.length
        : prereqDoneCount,
      totalPrereqCount: chapter.prerequisites.length,
      isBossUnlocked: completed ? true : isBossUnlocked,
      isBossDefeated: completed,
      defeatedAttributeRoutes,
      highestUndefeatedAttributeOffer,
      isShowingAttributeChallenge: true,
      canSwitchToAttributeChallenge: false,
      canSwitchToMainStory: false,
    };
  }

  // Main campaign completed (endless continuation; attribute trials stay available)
  if (mainFinalCleared) {
    return {
      route: null,
      routeDef: null,
      activeDisplayRoute: null,
      currentChapterDef: CHAPTER_FIVE,
      isCampaignCompleted: true,
      waitingForTownLevel: null,
      waitingForFactionDominance: null,
      waitingForAttributeThreshold: null,
      waitingForPrereqPower: null,
      waitingForPrereqInterval: null,
      waitingForBossInterval: null,
      waitingForAttributeCompletion: null,
      activeQuestTemplate: null,
      completedPrereqCount: CHAPTER_FIVE.prerequisites.length,
      totalPrereqCount: CHAPTER_FIVE.prerequisites.length,
      isBossUnlocked: true,
      isBossDefeated: true,
      defeatedAttributeRoutes,
      highestUndefeatedAttributeOffer,
      isShowingAttributeChallenge: false,
      canSwitchToAttributeChallenge:
        Boolean(highestUndefeatedAttributeOffer) && !dominanceNpcId,
      canSwitchToMainStory: false,
    };
  }

  // Main campaign chapters 3-5
  const { chapter: mainChapter } = getMainChapterState();
  const mainPrereqDoneCount = mainChapter.prerequisites.filter((p) =>
    completedSet.has(p.scenarioKey)
  ).length;
  const mainNextPrereq =
    mainChapter.prerequisites.find((p) => !completedSet.has(p.scenarioKey)) ??
    null;
  const mainBossUnlocked = mainNextPrereq === null;
  const mainGate = checkPrereqGate(mainChapter.chapter, mainBossUnlocked);
  const mainWaitingForBossInterval = checkBossGate(mainBossUnlocked);
  const mainBlocked = Boolean(
    mainGate.waitingForPrereqPower ||
      mainGate.waitingForPrereqInterval ||
      mainWaitingForBossInterval
  );
  return {
    route: null,
    routeDef: null,
    activeDisplayRoute: null,
    currentChapterDef: mainChapter,
    isCampaignCompleted: false,
    waitingForTownLevel: null,
    waitingForFactionDominance: dominanceNpcId ?? null,
    waitingForAttributeThreshold: null,
    ...mainGate,
    waitingForBossInterval: mainWaitingForBossInterval,
    waitingForAttributeCompletion,
    activeQuestTemplate:
      mainBlocked || dominanceNpcId || waitingForAttributeCompletion
        ? null
        : mainBossUnlocked
          ? mainChapter.bossQuest
          : mainNextPrereq,
    completedPrereqCount: mainPrereqDoneCount,
    totalPrereqCount: mainChapter.prerequisites.length,
    isBossUnlocked: mainBossUnlocked,
    isBossDefeated: false,
    defeatedAttributeRoutes,
    highestUndefeatedAttributeOffer,
    isShowingAttributeChallenge: false,
    canSwitchToAttributeChallenge:
      Boolean(highestUndefeatedAttributeOffer) &&
      !mainBossUnlocked &&
      !dominanceNpcId,
    canSwitchToMainStory: false,
  };
}

export function getTutorialTip(
  day: number,
  parties: AdventurerParty[],
  hasAnyLv2Plus: boolean,
  hasTroubleInHand: boolean,
  isBossActive: boolean,
  dominantFactionName?: string | null
): { title: string; body: string } | null {
  if (dominantFactionName) {
    return {
      title: '勢力の専横が発生中',
      body: `${dominantFactionName}が主導権を握り、メインストーリーは中断しています。対立勢力の依頼を1本クリアすると専横が解除され、メインが再開します。放置すると毎週ペナルティが続きます。`,
    };
  }
  if (isBossActive) {
    return {
      title: '討伐目標が出現中（全待機PT総力戦）',
      body: '出現した週は接近警告です。翌週以降に放置すると街が損なわれるため、待機中の部隊を揃えて討伐に当たりましょう。',
    };
  }
  if (day === 1) {
    return {
      title: '1週目 · 相性を見て依頼を渡そう',
      body: '手元のカードから依頼を選び、得意気質が合う部隊へ割り振りましょう。',
    };
  }
  if (day === 2 && hasTroubleInHand) {
    return {
      title: '2週目 · 町の厄介ごとに注意',
      body: '「町の厄介ごと」は放置すると翌週から悪化します。部隊に任せるか、報酬を上乗せして他へまわしましょう。',
    };
  }
  if (day === 3 || day === 4) {
    const anyOnMission = parties.some((p) => p.condition === 'on_mission');
    if (anyOnMission) {
      return {
        title: `${day}週目 · 遠征と週送り`,
        body: '複数週かかる依頼では部隊が遠征中になります。待機中の部隊がいなければ「次の週へ」で進めましょう。',
      };
    }
    return {
      title: `${day}週目 · 満足度と離脱リスク`,
      body: '格下の依頼ばかり任せると部隊の満足度が下がります。適正以上の依頼や装備支給で満足度を保ちましょう。',
    };
  }
  if (day <= 6 || hasAnyLv2Plus) {
    if (day <= 6) {
      return {
        title: '依頼の合成',
        body: '1部隊に複数の依頼をまとめられます。所要週数はそのままで、報酬が増えます。',
      };
    }
  }
  return null;
}
