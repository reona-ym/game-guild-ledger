import {
  AdventurerParty,
  DevelopmentSector,
  ElementType,
  Quest,
  QuestCategory,
  ScenarioRoute,
  TownDevelopment,
} from '../types/game';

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
  goalSummary: '街道を荒らす大猪を退け、開拓村を宿場町へ発展させる。',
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

export const SCENARIO_ROUTES: Record<ScenarioRoute, ScenarioRouteDef> = {
  fire: {
    route: 'fire',
    routeTitle: '討伐・竜殺し篇',
    routeShortDesc:
      '武備の力で魔物と強竜の脅威を正面から打ち砕き、王国を守る王道の討伐物語。',
    badgeLabel: '武備ルート',
    chapters: [
      {
        chapter: 2,
        requiredTownLevel: 2,
        title: '第2章 · 宿場町を脅かす赤爪盗賊団',
        goalSummary:
          '街道を荒らす盗賊団の拠点と連絡網を絶ち、頭目バルドを討つ。',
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
          durationDays: 2,
          weakness: 'fire',
          rewardGold: 190,
          rewardProsperity: 260,
          rewardExp: 380,
          successLogs: [
            '赤岩砦の門を破り、頭目バルドを捕縛して奪われた財宝をすべて取り戻した！',
            '炎を恐れぬ突撃で盗賊団を一掃し、宿場町の街道に完全な安全を取り戻した。',
            'バルドの双斧を叩き折り、盗賊団の脅威を根絶して堂々凱旋した！',
          ],
          failureLogs: [
            '砦の守りが固く、バルドの反撃を受けて撤退を余儀なくされた。',
            'その隙に盗賊の別働隊が宿場町の倉庫を荒らし、街に損害が出た。',
            '罠にかかり負傷、頭目を取り逃がしてしまった。',
          ],
          ongoingLogs: [
            '赤岩砦の外周を包囲し、見張り塔を制圧しています。',
            'バルド率いる精鋭と砦の中庭で激突しています。',
            '退路を断ち、最奥の間への突入態勢を整えています。',
          ],
        },
      },
      {
        chapter: 3,
        requiredTownLevel: 3,
        title: '第3章 · 古坑道から目覚めた石巨人',
        goalSummary:
          '旧坑道の異変を突き止め、暴走する古代石巨人ガレオンを鎮める。',
        enemyName: '深淵の古代石巨人・ガレオン',
        enemySubtitle:
          '地鳴りと共に街の基盤を揺るがし、建造物を損壊させる巨像',
        prerequisites: [
          {
            scenarioKey: 'ch3_p1',
            scenarioChapter: 3,
            scenarioStepLabel: '第3章 連続任務 1/2',
            isBoss: false,
            title: '旧坑道の異常震動と魔力調査',
            client: '交易都市の鉱山技師長',
            location: '旧銀山・第三坑道',
            description:
              '交易都市の地下にある旧坑道から不気味な地鳴りが響いている。崩落の危険もある中で、魔力反応の発生源と構造を調べてほしい。',
            hint: '暗く複雑な坑道でも冷静に魔脈を読み解ける探索の熟練者が頼りになる。',
            difficulty: 3,
            category: 'water',
            durationDays: 1,
            weakness: 'water',
            rewardGold: 145,
            rewardProsperity: 190,
            rewardExp: 340,
            successLogs: [
              '地下奥底の古代魔力炉が再稼働し、石巨人ガレオンが目を覚ましつつあると判明した。',
              '坑道図を完全に復元し、巨像の核へ最短で辿り着くルートを確保した。',
              '地脈の異常を計測し、決戦に備えた弱点解析を完了した。',
            ],
            failureLogs: [
              '落盤に阻まれ、魔力源のある最深部へ到達できなかった。',
              '地下ガスと魔力波に煽られ、負傷して引き揚げた。',
              '調査記録が震動で失われ、再度潜り直す必要が生じた。',
            ],
            ongoingLogs: [
              '第三坑道の落盤を避けつつ深部へ降りています。',
              '魔力検知器を頼りに異常震動の中心を探っています。',
              '古代の壁画と魔力炉の痕跡を調査しています。',
            ],
          },
          {
            scenarioKey: 'ch3_p2',
            scenarioChapter: 3,
            scenarioStepLabel: '第3章 連続任務 2/2',
            isBoss: false,
            title: '坑道入口の防衛柵と住民避難',
            client: '交易都市の執政官',
            location: '坑道入口・石畳広場',
            description:
              '古代石巨人が地上へ這い出してくる前に、坑道口に強固な防衛柵と誘導路を築き、付近の商店や住民を安全圏へ退避させたい。',
            hint: '重労働と防衛線構築をきっちりやり遂げる堅実な部隊が最適だ。',
            difficulty: 3,
            category: 'earth',
            durationDays: 1,
            weakness: 'earth',
            rewardGold: 160,
            rewardProsperity: 210,
            rewardExp: 360,
            successLogs: [
              '巨岩と鉄鎖で頑強な迎撃陣地を築き上げ、住民の避難も一人の怪我人なく完了した！',
              '石巨人の進路を広場の一角へ限定する誘導路を整え、討伐部隊の舞台を整えた。',
              '崩落しかけた坑道壁を補強し、都市への被害拡大を最小限に食い止める準備を終えた。',
            ],
            failureLogs: [
              '予期せぬ余震で防衛柵が半壊し、作業がやり直しになった。',
              '落石から住民を庇って負傷し、陣地完成に届かなかった。',
              '資材輸送が混乱し、予定していた防衛ラインを築けなかった。',
            ],
            ongoingLogs: [
              '坑道口の周囲に重石と鉄柵を据え付けています。',
              '住民の誘導と防壁の補強を同時に進めています。',
              '迎撃陣地の足場固めを行っています。',
            ],
          },
        ],
        bossQuest: {
          scenarioKey: 'ch3_boss',
          scenarioChapter: 3,
          scenarioStepLabel: '第3章 討伐目標',
          isBoss: true,
          bossTargetLevel: 4,
          bossTownDamage: 360,
          title: '深淵の古代石巨人・ガレオン討伐',
          client: '交易都市ギルド本部',
          location: '旧坑道・大空洞',
          description:
            'ついに目覚めた古代石巨人ガレオンが坑道から街の基盤を揺さぶり始めた。放置すれば石畳や施設が崩れて街Lvが下がる危険がある。機動力を活かして核を砕け！',
          hint: '重厚な石巨人の隙を突き、高所や死角から急襲できる機敏な部隊が輝く。',
          difficulty: 4,
          category: 'earth',
          durationDays: 2,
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
        requiredTownLevel: 4,
        title: '第4章 · 要塞都市を襲う黒翼の飛竜',
        goalSummary:
          '北嶺に巣食う黒翼の飛竜の巣を突き止め、城壁の総力で迎え撃つ。',
        enemyName: '黒翼の災竜・ヴァルガ',
        enemySubtitle:
          '要塞都市の上空を旋回し、城壁と防衛拠点を焼き払う暴虐の飛竜',
        prerequisites: [
          {
            scenarioKey: 'ch4_p1',
            scenarioChapter: 4,
            scenarioStepLabel: '第4章 連続任務 1/2',
            isBoss: false,
            title: '北嶺の飛竜巣穴・高空索敵',
            client: '要塞都市の空挺監視隊',
            location: '北嶺・断崖の竜巣',
            description:
              '要塞都市周辺に飛来した黒翼の飛竜・ヴァルガの営巣地が北嶺の断崖にあるらしい。風の気流を読み、飛行経路と帰巣時刻を割り出せ。',
            hint: '高所や急峻な崖でも怯まず駆け抜ける自由で機敏な索敵隊に向く。',
            difficulty: 4,
            category: 'wind',
            durationDays: 1,
            weakness: 'wind',
            rewardGold: 230,
            rewardProsperity: 300,
            rewardExp: 540,
            successLogs: [
              '断崖の風上を制し、ヴァルガが必ず降下してくる狩りの時刻と死角を突き止めた！',
              '巣穴の規模と飛竜の翼の損傷箇所まで見抜き、迎撃計画の要を掴んだ。',
              '山頂の狼煙台を再建し、飛竜の接近を即座に伝える連絡態勢を完成させた。',
            ],
            failureLogs: [
              '猛烈な下降気流に阻まれ、断崖の巣穴へ近づけなかった。',
              '飛竜の哨戒に見つかり、滑空して命からがら逃げ帰った。',
              '吹雪で視界を奪われ、正確な飛行経路を掴めなかった。',
            ],
            ongoingLogs: [
              '北嶺の尾根伝いに飛竜の巣穴へ接近しています。',
              '強風の中で羽ばたきの音と気流を観測しています。',
              '断崖の影から飛竜の帰巣を待ち伏せています。',
            ],
          },
          {
            scenarioKey: 'ch4_p2',
            scenarioChapter: 4,
            scenarioStepLabel: '第4章 連続任務 2/2',
            isBoss: false,
            title: '城壁砲台への聖銀弾薬輸送',
            client: '要塞司令官ヘクトル',
            location: '要塞城壁・中央砲座',
            description:
              '飛竜の鱗を貫くため、神殿で祝福された聖銀の対空矢弾を中央砲座まで運び込みたい。狙われやすい輸送隊を護衛しつつ配備を完了させよう。',
            hint: '使命感が強く、仲間と市民を守り抜く正義感あふれる部隊が真価を発揮する。',
            difficulty: 4,
            category: 'light',
            durationDays: 1,
            weakness: 'light',
            rewardGold: 250,
            rewardProsperity: 330,
            rewardExp: 580,
            successLogs: [
              '魔物の妨害を退け、全聖銀弾薬を城壁砲台へ無傷で配備完了した！',
              '神官たちの祝福を途切れさせぬよう守り抜き、万全の迎撃陣が整った。',
              '砲座の兵士たちを鼓舞して弾薬を装填し、決戦の準備は完璧だ。',
            ],
            failureLogs: [
              '輸送途中で眷属の襲撃を受け、弾薬の半分が破損してしまった。',
              '砲座への登攀路が塞がれ、時間内に配備を終えられなかった。',
              '負傷者が出て輸送隊が足止めを食らった。',
            ],
            ongoingLogs: [
              '城壁の連絡通路を聖銀の荷車と共に進んでいます。',
              '上空を警戒しながら中央砲座への搬入を行っています。',
              '神殿の加護を受けつつ対空矢弾を据え付けています。',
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
          client: '要塞都市防衛総司令部',
          location: '要塞都市上空・北嶺城壁',
          description:
            'ついに黒翼の災竜ヴァルガが要塞都市へ急降下を始めた！ 放置・失敗すれば城壁が焼かれ、街の発展とランクが大きく損なわれる。聖銀砲座と連携し討ち落とせ！',
          hint: '光と正義の意志で仲間を繋ぎ、竜のブレスから城壁を守り抜く部隊が有効。',
          difficulty: 5,
          category: 'fire',
          durationDays: 2,
          weakness: 'light',
          rewardGold: 520,
          rewardProsperity: 720,
          rewardExp: 1200,
          successLogs: [
            '聖銀の矢が左翼を貫いた瞬間を逃さず、光の連撃で災竜ヴァルガを撃墜した！',
            '城壁を守り抜き、燃え盛る空を切り裂いて黒翼の飛竜を討ち果たした！',
            '要塞都市全土に勝利の鐘が鳴り響き、王都からも称賛の使者が駆けつけた！',
          ],
          failureLogs: [
            '黒翼の炎ブレスに防壁を焼かれ、決着をつけられず退いた。',
            '城壁の一角が崩れ、要塞都市の発展に大きな爪痕が残った。',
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
        requiredTownLevel: 5,
        title: '第5章 · 終焉の古龍と王都級ギルドの証明',
        goalSummary:
          '3つの前哨任務を制覇し、大陸を脅かす最終ボス「災厄の古龍・イグニヴァル」を討伐する。',
        enemyName: '災厄の古龍・イグニヴァル',
        enemySubtitle: '王都級都市さえ灰燼に帰す伝説の古龍',
        prerequisites: [
          {
            scenarioKey: 'ch5_p1',
            scenarioChapter: 5,
            scenarioStepLabel: '最終章 連続任務 1/3',
            isBoss: false,
            title: '古代竜碑文の解読と弱点特定',
            client: '王立学術院・首席賢者',
            location: '王都級都市地下・封印書庫',
            description:
              '太古の災厄「古龍イグニヴァル」の封印が揺らいでいる。封印書庫に眠る古代竜碑文を解読し、現代の冒険者が古龍へ傷を負わせるための弱点術式を解明せよ。',
            hint: '古代語と魔導書を焦らず解き明かす冷静な知性が不可欠だ。',
            difficulty: 4,
            category: 'water',
            durationDays: 2,
            weakness: 'water',
            rewardGold: 320,
            rewardProsperity: 420,
            rewardExp: 900,
            successLogs: [
              '古龍イグニヴァルの逆鱗と胸郭の弱点を完全に解明し、討伐術式を書き起こした！',
              '封印書庫の深奥から対竜の秘伝を回収し、古龍討伐への勝機を切り開いた。',
              '王立学術院から満点の評価を受け、前線部隊へ弱点図面が配布された。',
            ],
            failureLogs: [
              '古書の防衛術式が発動し、解読途中で退避する羽目になった。',
              '碑文の核心部分が読み解けず、再調査が必要になった。',
              '書庫の魔力暴走を受け、負傷して帰還した。',
            ],
            ongoingLogs: [
              '封印書庫の石碑から古代文字を写し取っています。',
              '対竜術式の検証を学者たちと進めています。',
              '書庫最奥の魔導障壁を慎重に解除しています。',
            ],
          },
          {
            scenarioKey: 'ch5_p2',
            scenarioChapter: 5,
            scenarioStepLabel: '最終章 連続任務 2/3',
            isBoss: false,
            title: '王都防衛線・聖域結界の護衛',
            client: '王室近衛騎士団長',
            location: 'ギルド大聖堂・外縁結界塔',
            description:
              '古龍の咆哮に呼応し、周辺から魔物の大群が結界塔へ押し寄せている。古龍決戦の間、街を焼き尽くされないための聖域結界を張り切るまで護衛せよ。',
            hint: 'いかなる危機でも陣地を捨てない高潔な護衛隊が頼みの綱だ。',
            difficulty: 5,
            category: 'light',
            durationDays: 2,
            weakness: 'light',
            rewardGold: 420,
            rewardProsperity: 560,
            rewardExp: 1150,
            successLogs: [
              '魔物の波状攻撃を完全に凌ぎ切り、街を覆う黄金の聖域結界が展開された！',
              '近衛騎士団と肩を並べて結界塔を守り抜き、最終決戦への準備が整った。',
              '一人の離脱者も出さず、聖堂の祈りが完成するまで前線を死守した！',
            ],
            failureLogs: [
              '魔物の物量に押され、結界展開の詠唱が途切れてしまった。',
              '塔の守備中に深手を負い、再編を余儀なくされた。',
              '結界石の一部が損傷し、修復からやり直すことになった。',
            ],
            ongoingLogs: [
              '結界塔の周囲で魔物の大群を食い止めています。',
              '神官たちの詠唱が完了するまで盾を構え続けています。',
              '近衛隊と連携し、次々と現れる眷属を浄化しています。',
            ],
          },
          {
            scenarioKey: 'ch5_p3',
            scenarioChapter: 5,
            scenarioStepLabel: '最終章 連続任務 3/3',
            isBoss: false,
            title: '終焉の魔城・外郭突破作戦',
            client: '王都級ギルド連合',
            location: '灰燼の火山麓・黒曜門',
            description:
              '弱点解明と結界展開を終えた今、残るは古龍が待つ黒曜門の突破のみ。待ち受ける岩壁と溶岩地帯を越え、決戦の地への進軍路を確保せよ！',
            hint: '過酷な地形を踏破し、重厚な門をこじ開ける不屈の意志が道を拓く。',
            difficulty: 5,
            category: 'earth',
            durationDays: 2,
            weakness: 'earth',
            rewardGold: 480,
            rewardProsperity: 640,
            rewardExp: 1300,
            successLogs: [
              '黒曜門を打ち砕き、古龍イグニヴァルが鎮座する火口祭壇への道が完全に開かれた！',
              '溶岩地帯の足場を確保し、ついに最終ボスへの挑戦準備がすべて完了した！',
              '外郭の防衛機構を沈黙させ、すべての精鋭が山頂へ進軍できる状況を整えた。',
            ],
            failureLogs: [
              '黒曜門の堅牢な守りに阻まれ、突破口を開けなかった。',
              '火山性の落石に見舞われ、負傷して麓へ後退した。',
              '門の封印解除に時間がかかりすぎ、撤退を決断した。',
            ],
            ongoingLogs: [
              '黒曜門の重厚な扉へ攻城具を据え付けています。',
              '溶岩流を迂回する進軍路を切り拓いています。',
              '外郭を守る魔像群を各個撃破しています。',
            ],
          },
        ],
        bossQuest: {
          scenarioKey: 'ch5_final_boss',
          scenarioChapter: 5,
          scenarioStepLabel: '最終決戦 · ラスボス',
          isBoss: true,
          isFinalBoss: true,
          bossTargetLevel: 8,
          bossTownDamage: 950,
          title: '災厄の古龍・イグニヴァル討伐',
          client: '大陸ギルド総本部 & 国王陛下',
          location: '終焉の火口祭壇・頂上',
          description:
            '火口祭壇に姿を現した伝説の古龍イグニヴァル。その咆哮は王都級都市の城壁さえ揺るがし、討伐を誤れば街は灰燼に帰する。ギルドのすべてを懸け、この災厄を討ち果たせ！',
          hint: '勇者一行の最高Lv.8なら92%以上の勝率を発揮。通常部隊（最大Lv.7）でも大胆な突破力（炎）や高評判育成で十分に討伐可能。',
          difficulty: 5,
          category: 'fire',
          durationDays: 3,
          weakness: 'fire',
          rewardGold: 1200,
          rewardProsperity: 1500,
          rewardExp: 2500,
          successLogs: [
            '凄絶な激闘の末、古龍イグニヴァルの逆鱗を貫き、ついに大陸を脅かす災厄を討ち滅ぼした！！',
            'すべてのパーティーと街の思いを結集し、伝説の古龍を火口祭壇に沈めた！！',
            '陽光が黒雲を突き抜け、王都級ギルド都市の勝利と平和が歴史に刻まれた！！',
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
      '学術・観測網を軸に、街の地下に眠る古代星辰迷宮の謎と守護者へ挑む探索物語。',
    badgeLabel: '学術ルート',
    chapters: [
      {
        chapter: 2,
        requiredTownLevel: 2,
        title: '第2章 · 古代迷宮への扉と絡繰番人',
        goalSummary:
          '宿場町の地下で発見された古代遺跡の入口を解読し、絡繰番人を制圧する。',
        enemyName: '迷宮入口の絡繰番人',
        enemySubtitle: '遺跡への侵入者を感知して街側へ魔力砲を放つ古代機構',
        prerequisites: [
          {
            scenarioKey: 'water_ch2_p1',
            scenarioChapter: 2,
            scenarioStepLabel: '第2章 連続任務 1/2',
            isBoss: false,
            title: '古代石板の星図解読',
            client: '宿場町の観測院長',
            location: '宿場町北丘・崩れた天文台',
            description:
              '地中から掘り出された古代石板に、巨大な地下迷宮の所在地が刻まれていた。暦と星図の暗号を解き、入口の封印位置を特定してほしい。',
            hint: '古代の文字や星図を落ち着いて読み解ける調査隊の冷静さが活きる。',
            difficulty: 2,
            category: 'water',
            durationDays: 1,
            weakness: 'water',
            rewardGold: 85,
            rewardProsperity: 110,
            rewardExp: 180,
            successLogs: [
              '星図と地下の水脈図を照合し、遺跡入口の座標と開閉時刻を完全に解明した！',
              '石板に隠された起動語を読み解き、安全に扉を開く手順書を持ち帰った。',
              '学術院の研究員と連携し、迷宮第一層の構造概略を地図へ描き起こした。',
            ],
            failureLogs: [
              '石板の記述が難解で、誤った座標を割り出して空振りに終わった。',
              '観測装置が魔力干渉で故障し、調査をやり直すことになった。',
              '遺跡周辺の魔物に妨害され、解読資料を持ち帰れなかった。',
            ],
            ongoingLogs: [
              '崩れた天文台の石碑と星図を丹念に照らし合わせています。',
              '地下水脈の反響音から空洞の輪郭を測っています。',
              '古代文字の転写と暗号解析を進めています。',
            ],
          },
          {
            scenarioKey: 'water_ch2_p2',
            scenarioChapter: 2,
            scenarioStepLabel: '第2章 連続任務 2/2',
            isBoss: false,
            title: '入口回廊の罠機構停止',
            client: '学術院・遺跡踏査班',
            location: '古代迷宮・第一入口回廊',
            description:
              '開いた扉の先では矢罠や魔力障壁が稼働していた。本隊が奥の番人と戦えるよう、回廊の罠機構をすべて安全に停止させよ。',
            hint: '足場の狭い遺跡内で素早く仕掛けをかわせる柔軟な動きが役に立つ。',
            difficulty: 2,
            category: 'wind',
            durationDays: 1,
            weakness: 'wind',
            rewardGold: 95,
            rewardProsperity: 120,
            rewardExp: 210,
            successLogs: [
              'すべての起動板と魔力供給管を停止させ、調査隊の安全な進入路を確保した！',
              '古代の仕掛けを傷つけずに解除し、学術的にも貴重な機構資料を手に入れた。',
              '回廊の照明灯を点灯させ、決戦場となる玄関広間を見通せるようにした。',
            ],
            failureLogs: [
              '隠し扉の連動罠を起動してしまい、負傷して引き返した。',
              '魔力障壁の回路が読み切れず、時間内に停止できなかった。',
              '落石で回廊が一部塞がれ、撤収を余儀なくされた。',
            ],
            ongoingLogs: [
              '第一回廊の床板を一つずつ確認しながら進んでいます。',
              '壁面の魔力導線を辿って動力源を探っています。',
              '罠の作動周期を測り、解除作業を進めています。',
            ],
          },
        ],
        bossQuest: {
          scenarioKey: 'water_ch2_boss',
          scenarioChapter: 2,
          scenarioStepLabel: '第2章 討伐目標',
          isBoss: true,
          bossTargetLevel: 3,
          bossTownDamage: 180,
          title: '迷宮入口の絡繰番人討伐',
          client: '宿場町評議会 & 観測院',
          location: '古代迷宮・玄関広間',
          description:
            '侵入者を感知した古代の絡繰番人が暴走を始め、地下から宿場町の井戸と地盤を揺るがしている！ 動力核を貫き、迷宮第一層を鎮圧せよ。',
          hint: '水脈と魔力回路の継ぎ目を冷静に見抜けば、堅い装甲も崩せる。',
          difficulty: 3,
          category: 'water',
          durationDays: 2,
          weakness: 'water',
          rewardGold: 190,
          rewardProsperity: 260,
          rewardExp: 380,
          successLogs: [
            '絡繰番人の冷却回路を正確に撃ち抜き、巨体の駆動を完全に停止させた！',
            '玄関広間を制圧し、さらに深い地下迷宮へと続く螺旋階段が姿を現した。',
            '回収した古代歯車と観測データにより、宿場町の学術技術が大きく躍進した！',
          ],
          failureLogs: [
            '重装甲の回転刃に押し戻され、動力核へ辿り着けなかった。',
            '番人の放つ衝撃波が地下空洞に響き、宿場町の建物に被害が出た。',
            '連続攻撃を凌ぎきれず、負傷して地上へ撤退した。',
          ],
          ongoingLogs: [
            '玄関広間の柱を盾にしながら絡繰番人の動きを観察しています。',
            '関節部の隙間を狙い、冷却水路への攻撃機会を窺っています。',
            '暴走する番人の連撃をかいくぐり、中枢へ迫っています。',
          ],
        },
      },
      {
        chapter: 3,
        requiredTownLevel: 3,
        title: '第3章 · 深層回廊の幻影魔導師',
        goalSummary:
          '迷宮中層に広がる幻影空間を突破し、精神干渉を放つ幻影魔導師を討つ。',
        enemyName: '深層回廊の幻影魔導師',
        enemySubtitle: '迷宮に迷い込んだ者の心を操り、街へ悪夢の霧を溢れさせる守護者',
        prerequisites: [
          {
            scenarioKey: 'water_ch3_p1',
            scenarioChapter: 3,
            scenarioStepLabel: '第3章 連続任務 1/2',
            isBoss: false,
            title: '鏡面迷廊の座標観測',
            client: '交易都市の学術院支部',
            location: '古代迷宮・鏡面の中層',
            description:
              '中層は空間がねじれ、入った部隊が同じ場所を回り続けてしまう。特殊な観測水晶を据え付け、真実の通路と偽の幻影を見極めてほしい。',
            hint: '幻覚に惑わされず事実だけを記録し続ける冷静な観測隊が適任だ。',
            difficulty: 3,
            category: 'water',
            durationDays: 1,
            weakness: 'water',
            rewardGold: 145,
            rewardProsperity: 190,
            rewardExp: 340,
            successLogs: [
              '7箇所に観測水晶を配置し、空間の歪みを計算し尽くして最短航路を確立した！',
              '幻影の繋ぎ目を見破り、魔導師が潜む中層奥殿への扉を正確に突き止めた。',
              '迷い込んでいた先遣隊の記録も回収し、生還ルートを地図に書き加えた。',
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
          {
            scenarioKey: 'water_ch3_p2',
            scenarioChapter: 3,
            scenarioStepLabel: '第3章 連続任務 2/2',
            isBoss: false,
            title: '封印魔導具と清浄灯の回収',
            client: '交易都市の魔導工匠会',
            location: '中層書庫・封印保管室',
            description:
              '幻影魔導師の術を打ち消すには、中層保管室に眠る「清浄灯」が欠かせない。封印棚から魔導具を傷つけずに回収し、地上へ届けよ。',
            hint: '魔導具の呪いや闇の干渉に動じない高潔さか、手練れの扱いが求められる。',
            difficulty: 3,
            category: 'light',
            durationDays: 1,
            weakness: 'light',
            rewardGold: 160,
            rewardProsperity: 210,
            rewardExp: 360,
            successLogs: [
              '闇の霧を清らかな光で払い、伝説の「清浄灯」を無傷で回収した！',
              '保管室の番犬代わりだった影魔物を浄化し、予備の魔力触媒まで手に入れた。',
              '清浄灯の輝きが戻り、幻影魔導師の加護を大きく弱める準備が整った。',
            ],
            failureLogs: [
              '保管室の封印結界に弾かれ、清浄灯へ手が届かなかった。',
              '影の魔物に包囲され、撤退を余儀なくされた。',
              '輸送中の揺れで魔導具の調整が狂い、再回収が必要になった。',
            ],
            ongoingLogs: [
              '封印保管室の結界文様を一つずつ解いています。',
              '清浄灯を収めた台座の周囲を警戒しています。',
              '中層の霧を払いながら地上への搬出経路を進めています。',
            ],
          },
        ],
        bossQuest: {
          scenarioKey: 'water_ch3_boss',
          scenarioChapter: 3,
          scenarioStepLabel: '第3章 討伐目標',
          isBoss: true,
          bossTargetLevel: 4,
          bossTownDamage: 360,
          title: '深層回廊の幻影魔導師討伐',
          client: '交易都市評議会 & 学術院',
          location: '古代迷宮・幻影の円形劇場',
          description:
            '中層の主・幻影魔導師が交易都市の夢見を侵し、住民や商店主を混乱させている！ 清浄灯の光を掲げ、本体を見極めて討伐せよ。',
          hint: '幻覚の向こうにある本物の気配を察知できる正義の意志か冷静な目が勝利の鍵。',
          difficulty: 4,
          category: 'light',
          durationDays: 2,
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
        requiredTownLevel: 4,
        title: '第4章 · 星図書庫と叡智の守衛',
        goalSummary:
          '大書庫の古代記録を護り抜き、暴走した叡智守衛を鎮めて最深部への鍵を得る。',
        enemyName: '星図書庫の叡智守衛',
        enemySubtitle: '星辰迷宮の最奥を守り、禁忌の魔導砲で地上を狙う結晶巨兵',
        prerequisites: [
          {
            scenarioKey: 'water_ch4_p1',
            scenarioChapter: 4,
            scenarioStepLabel: '第4章 連続任務 1/2',
            isBoss: false,
            title: '古代書庫・水没書架の秘本回収',
            client: '要塞都市・王立学術観測局',
            location: '古代迷宮・星図大書庫',
            description:
              '最深部を開く「星鍵の術式」は水没した下層書架に記されているという。魔獣が棲む書庫の深みへ潜り、損なわれる前に秘本を回収せよ。',
            hint: '水中と暗所の調査に長け、書物を傷めずに運べる慎重さが求められる。',
            difficulty: 4,
            category: 'water',
            durationDays: 1,
            weakness: 'water',
            rewardGold: 230,
            rewardProsperity: 300,
            rewardExp: 540,
            successLogs: [
              '防水処置の施された金属書庫を開錠し、星鍵の原典を無傷で持ち帰った！',
              '水棲魔物の群れをやり過ごしながら、最深部の制御盤の図面まで回収した。',
              '書架の排水機構を復旧させ、調査隊の活動範囲を一気に広げた。',
            ],
            failureLogs: [
              '水中の視界が悪く、書庫の奥で魔物の急襲を受け引き返した。',
              '秘本の保護ケースの鍵が開かず、時間切れで浮上することになった。',
              '書架の崩落に巻き込まれ、負傷して撤退した。',
            ],
            ongoingLogs: [
              '水没した大書庫の通路を灯火を頼りに潜航しています。',
              '金属製の密閉書架を一つずつ調べ、目的の秘本を探しています。',
              '水棲魔物の動きを警戒しながら帰還経路を確保しています。',
            ],
          },
          {
            scenarioKey: 'water_ch4_p2',
            scenarioChapter: 4,
            scenarioStepLabel: '第4章 連続任務 2/2',
            isBoss: false,
            title: '星辰動力炉の冷却水路確保',
            client: '要塞都市の魔導技師団',
            location: '星図書庫・地下導水路',
            description:
              '叡智守衛が暴走した原因は、迷宮全体の熱を逃がす冷却水路が岩盤で塞がれたことにある。導水路の岩塊を砕き、暴走の熱圧を下げよ。',
            hint: '崩落の危険がある地下導水路で確実に岩盤を砕く堅実な工事・戦闘力が頼り。',
            difficulty: 4,
            category: 'earth',
            durationDays: 1,
            weakness: 'earth',
            rewardGold: 250,
            rewardProsperity: 330,
            rewardExp: 580,
            successLogs: [
              '塞がれていた巨大岩塊を砕き、星辰冷却水が轟音と共に導水路へ流れ込んだ！',
              '水路の支柱を補強して再崩落を防ぎ、叡智守衛の過熱障壁を弱めることに成功した。',
              '地下の温度が急速に下がり、大書庫中央への決戦態勢が整った！',
            ],
            failureLogs: [
              '岩盤が想像以上に硬く、時間内に水路を開通させられなかった。',
              '蒸気噴出に煽られて負傷者が出たため、作業を中断した。',
              '周囲の魔像の妨害を受け、水門の操作まで辿り着けなかった。',
            ],
            ongoingLogs: [
              '地下導水路を塞ぐ巨岩へ楔を打ち込んでいます。',
              '高温の蒸気を避けながら水門の歯車を修理しています。',
              '水路周辺の魔像を排除し、開通作業を進めています。',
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
          client: '要塞都市防衛・学術合同本部',
          location: '星図書庫・中央天球の間',
          description:
            '天球儀の結晶を纏った叡智守衛が、都市直下から破壊魔導砲を放とうとしている！ 放置すれば要塞都市の区画ごと吹き飛ぶ危険がある。結晶核を打ち砕け！',
          hint: '硬い結晶装甲には、熱と衝撃で一気に押し切る爆発力か堅実な持久戦が有効。',
          difficulty: 5,
          category: 'water',
          durationDays: 2,
          weakness: 'fire',
          rewardGold: 520,
          rewardProsperity: 720,
          rewardExp: 1200,
          successLogs: [
            '天球儀の中枢結晶を烈火の如き連続攻撃で砕き、叡智守衛を沈黙させた！',
            '冷却された装甲の亀裂を正確に突いて撃破し、最深部「星辰迷宮」への扉を開いた！',
            '大書庫のすべての知識がギルドへ開放され、王都級都市への道が拓かれた！',
          ],
          failureLogs: [
            '結晶守衛の魔導光線に防具を焼かれ、やむなく後退した。',
            '地下からの震動と魔力波が要塞都市の区画を損壊させてしまった。',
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
        requiredTownLevel: 5,
        title: '第5章 · 星辰迷宮の主と真理の到達',
        goalSummary:
          '最深部の3つの封印を解き、星辰迷宮の主・アストラルコアを鎮定する。',
        enemyName: '星辰迷宮の主・アストラルコア',
        enemySubtitle: '迷宮全層を統べ、暴走すれば都市を呑み込む古代星辰の中枢核',
        prerequisites: [
          {
            scenarioKey: 'water_ch5_p1',
            scenarioChapter: 5,
            scenarioStepLabel: '最終章 連続任務 1/3',
            isBoss: false,
            title: '最深部・星脈共振の遮断',
            client: '王立学術院・星辰研究部',
            location: '星辰迷宮・第一共鳴層',
            description:
              '最深部の核「アストラルコア」が地上の魔脈と共鳴を始め、都市全体が魔力嵐の危機に晒されている。3つの共鳴柱を停止し、孤立させよ。',
            hint: '複雑な魔力網の順序を誤らずに切れる冷静な判断力が試される。',
            difficulty: 4,
            category: 'water',
            durationDays: 2,
            weakness: 'water',
            rewardGold: 320,
            rewardProsperity: 420,
            rewardExp: 900,
            successLogs: [
              '3本の共鳴柱を正確な手順で鎮静化させ、地上への魔力嵐を食い止めた！',
              'アストラルコアの防御共鳴を断ち切り、弱点座標を完全に特定した。',
              '学術院から絶賛の報告が届き、最深部攻略の道筋が定まった。',
            ],
            failureLogs: [
              '共鳴の反発を受け、最後の柱を止める前に退避を余儀なくされた。',
              '魔力嵐に巻き込まれ、部隊が負傷して引き返した。',
              '共振順序を見誤り、やり直しが必要になった。',
            ],
            ongoingLogs: [
              '第一共鳴層の魔力流を計測しながら制御柱へ迫っています。',
              '守護する星辰兵を退け、共鳴停止の術式を刻んでいます。',
              '最後の共鳴柱の魔力接続を切り離しています。',
            ],
          },
          {
            scenarioKey: 'water_ch5_p2',
            scenarioChapter: 5,
            scenarioStepLabel: '最終章 連続任務 2/3',
            isBoss: false,
            title: '古代星門の封印鍵解放',
            client: '王都級都市ギルド総長',
            location: '星辰迷宮・虚空の星門',
            description:
              '中枢の間を閉ざす「虚空の星門」を開くため、星図大書庫で得た秘本の術式を現地で展開し、襲い来る星の眷属から儀式を守り抜け。',
            hint: '長い儀式の間、揺るがず陣を守り抜く守護と迅速な迎撃が欠かせない。',
            difficulty: 5,
            category: 'light',
            durationDays: 2,
            weakness: 'light',
            rewardGold: 420,
            rewardProsperity: 560,
            rewardExp: 1150,
            successLogs: [
              '星門の7つの鍵が次々と光を放ち、ついにアストラルコアの待つ中枢の間が開いた！',
              '眷属の波状攻撃を完全に凌ぎきり、無傷で突入部隊の足場を確保した。',
              '星門の奥に鎮座する中枢核の姿を目視で確認し、決戦の時は来た。',
            ],
            failureLogs: [
              '星の眷属に儀式陣を踏み荒らされ、開門が中断された。',
              '門の防衛波に押され、撤退することになった。',
              '術式の展開中に負傷者が出て、再度挑戦が必要になった。',
            ],
            ongoingLogs: [
              '虚空の星門の前で秘本の封印術式を唱え続けています。',
              '空間の裂け目から現れる星の眷属を迎え撃っています。',
              '最後の星鍵を門へはめ込む準備を進めています。',
            ],
          },
          {
            scenarioKey: 'water_ch5_p3',
            scenarioChapter: 5,
            scenarioStepLabel: '最終章 連続任務 3/3',
            isBoss: false,
            title: '星辰守護兵団の迎撃突破',
            client: '王立学術調査司令部',
            location: '星辰迷宮・星渡りの回廊',
            description:
              '中枢の間へ続く最後の一本橋「星渡りの回廊」を、古代の精鋭守護兵団が封鎖している。一気呵成に突破し、アストラルコアへの進軍路を奪い取れ！',
            hint: '高所と狭路の戦いで縦横無尽に動ける機動力と突破力が勝利を呼ぶ。',
            difficulty: 5,
            category: 'wind',
            durationDays: 2,
            weakness: 'wind',
            rewardGold: 480,
            rewardProsperity: 640,
            rewardExp: 1300,
            successLogs: [
              '空中に架かる星渡りの回廊を疾走で突破し、古代守護兵団を完全に撃破した！',
              '回廊の転移装置を起動させ、最深部への補給と連絡路を直結させた。',
              'ついにアストラルコアとの最終決戦へ挑む態勢が万全に整った！',
            ],
            failureLogs: [
              '狭路での一斉射撃に阻まれ、渡りきることができなかった。',
              '回廊の魔力風に煽られ、体制を崩して後退した。',
              '精鋭守護兵の防陣を抜けられず、傷を負って引き返した。',
            ],
            ongoingLogs: [
              '星渡りの回廊で古代守護兵団と激突しています。',
              '宙に浮かぶ足場を駆け抜け、前線を押し上げています。',
              '中枢の間へ続く最後の扉をこじ開けています。',
            ],
          },
        ],
        bossQuest: {
          scenarioKey: 'water_ch5_final_boss',
          scenarioChapter: 5,
          scenarioStepLabel: '最終決戦 · ラスボス',
          isBoss: true,
          isFinalBoss: true,
          bossTargetLevel: 8,
          bossTownDamage: 950,
          title: '星辰迷宮の主・アストラルコア鎮定',
          client: '王立学術院総長 & 王都級ギルド本部',
          location: '星辰迷宮・最深部中枢の間',
          description:
            '星々の光を放ちながら浮遊する古代迷宮の主・アストラルコア。このまま暴走が続けば街ごと地下空間へ呑み込まれる。すべての叡智と勇気を結集し、この核を鎮定せよ！',
          hint: '勇者一行の最高Lv.8なら92%以上の勝率を発揮。通常部隊（最大Lv.7）でも冷静な探索力（水）と高評判育成で十分に突破可能。',
          difficulty: 5,
          category: 'water',
          durationDays: 3,
          weakness: 'water',
          rewardGold: 1200,
          rewardProsperity: 1500,
          rewardExp: 2500,
          successLogs: [
            '暴走していたアストラルコアの中枢回路を完全に制御下に置き、迷宮の全層を鎮定した！！',
            'すべての冒険者たちの信頼が星辰の光を凌駕し、ついに迷宮踏破の偉業を成し遂げた！！',
            '古代の叡智は街の新たな灯火となり、王都級学術都市の誕生が世界へ知れ渡った！！',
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
    badgeLabel: '街道ルート',
    chapters: [
      {
        chapter: 2,
        requiredTownLevel: 2,
        title: '第2章 · 国境の暗雲と黒騎士斥候隊',
        goalSummary:
          '街道に出没する隣国の斥候網を断ち、先遣隊長である黒騎士を退ける。',
        enemyName: '国境斥候隊の黒騎士',
        enemySubtitle: '宿場町の街道と馬駅を調べ上げ、侵攻ルートを測る敵軍先遣隊長',
        prerequisites: [
          {
            scenarioKey: 'wind_ch2_p1',
            scenarioChapter: 2,
            scenarioStepLabel: '第2章 連続任務 1/2',
            isBoss: false,
            title: '国境峠の駅伝網復旧と伝令護衛',
            client: '宿場町の駅伝管理官',
            location: '北西国境・風切り峠',
            description:
              '宿場町と王都を繋ぐ急使が何者かに襲われ、国境の狼煙台も荒らされた。駅伝路を復旧し、隣国の動きを知らせる伝令を安全に通せ。',
            hint: '峻険な峠道を誰よりも速く駆け抜けられる機動力ある部隊が最適だ。',
            difficulty: 2,
            category: 'wind',
            durationDays: 1,
            weakness: 'wind',
            rewardGold: 85,
            rewardProsperity: 110,
            rewardExp: 180,
            successLogs: [
              '峠の伏兵をかわして伝令を王都側へ送り届け、駅伝網を完全に復旧させた！',
              '敵の監視所を逆に利用して、隣国先遣隊の規模と移動速度を掴んだ。',
              '狼煙台の火種を再建し、国境の警戒連絡が即座に届く体制を整えた。',
            ],
            failureLogs: [
              '峠の霧の中で敵斥候に追い立てられ、伝令路の安全を確保できなかった。',
              '馬車道が崖崩れで塞がれ、別ルートの調査に時間を取られた。',
              '敵の待ち伏せを受け、負傷して宿場町へ戻った。',
            ],
            ongoingLogs: [
              '風切り峠の尾根沿いに敵斥候の影を追っています。',
              '破壊された馬駅の橋を応急補修し、伝令を護衛しています。',
              '国境線を見下ろす高台から街道の異変を観測しています。',
            ],
          },
          {
            scenarioKey: 'wind_ch2_p2',
            scenarioChapter: 2,
            scenarioStepLabel: '第2章 連続任務 2/2',
            isBoss: false,
            title: '隣国潜入諜報員の炙り出し',
            client: '宿場町警備隊長',
            location: '宿場町・馬車宿通り',
            description:
              '商隊に紛れて宿場町へ入り込んだ隣国の案内人が、防壁の弱点図を作成しているらしい。地図が持ち出される前に身柄と証拠を押さえよ。',
            hint: '裏通りの動きに敏感で、素早く証拠を押さえられる現実派の部隊が光る。',
            difficulty: 2,
            category: 'dark',
            durationDays: 1,
            weakness: 'dark',
            rewardGold: 95,
            rewardProsperity: 120,
            rewardExp: 210,
            successLogs: [
              '馬車宿に潜伏していた工作員を拘束し、黒騎士隊の宿営地を示す軍令書を押収した！',
              '偽造通行証の流通元を突き止め、敵の町内浸透を完全に食い止めた。',
              '敵斥候への誤情報を流し込み、黒騎士の本隊を不利な谷間へ誘い出す準備を整えた。',
            ],
            failureLogs: [
              '工作員に気配を察知され、重要書類を焼かれた上で逃走された。',
              '夜間の追跡で路地裏に撒かれ、証拠を掴みきれなかった。',
              '町内の小競り合いで負傷し、身柄確保に失敗した。',
            ],
            ongoingLogs: [
              '馬車宿通りに出入りする不審な旅商人を張り込んでいます。',
              '通行証の控え台帳と宿帳の照合を進めています。',
              '工作員の隠れ家へ踏み込む好機を窺っています。',
            ],
          },
        ],
        bossQuest: {
          scenarioKey: 'wind_ch2_boss',
          scenarioChapter: 2,
          scenarioStepLabel: '第2章 討伐目標',
          isBoss: true,
          bossTargetLevel: 3,
          bossTownDamage: 180,
          title: '国境斥候隊の黒騎士撃退',
          client: '宿場町防衛評議会',
          location: '風切り峠・関門跡',
          description:
            '正体を現した隣国の黒騎士が軽装騎兵を率い、宿場町の街道関門へ強行偵察を仕掛けてきた！ 撃退できなければ街道が封鎖され、街の発展が奪われてしまう。',
          hint: '騎兵の機動力に負けない風の走力か、真正面から迎え撃つ突破力で押し返せ。',
          difficulty: 3,
          category: 'wind',
          durationDays: 2,
          weakness: 'wind',
          rewardGold: 190,
          rewardProsperity: 260,
          rewardExp: 380,
          successLogs: [
            '関門跡の挟撃が完璧に決まり、黒騎士の騎兵隊を国境の向こうへ敗走させた！',
            '敵先遣隊の軍旗と作戦図を奪取し、宿場町の街道防衛を完璧に守り抜いた。',
            '隣国軍の動向が明らかになり、次の戦いに備えた防衛網構築が始まった！',
          ],
          failureLogs: [
            '黒騎士の機動戦術に翻弄され、関門を突破されて撤退した。',
            '街道沿いの宿駅と倉庫が焼き払われ、街の発展に痛手を負った。',
            '騎兵の突撃を受け止めきれず、負傷者を抱えて後退した。',
          ],
          ongoingLogs: [
            '関門跡の狭い谷間へ黒騎士の騎兵隊を誘い込んでいます。',
            '高所の弓矢と機動部隊の連携で敵の退路を塞いでいます。',
            '黒騎士本人と一騎打ちの攻防を繰り広げています。',
          ],
        },
      },
      {
        chapter: 3,
        requiredTownLevel: 3,
        title: '第3章 · 補給線を狙う鉄騎隊長',
        goalSummary:
          '交易都市の動脈である補給街道を守り抜き、鉄騎隊の奇襲を粉砕する。',
        enemyName: '補給線を狙う鉄騎隊長',
        enemySubtitle: '重装甲の騎兵隊で交易路を寸断し、都市の兵糧攻めを目論む敵将',
        prerequisites: [
          {
            scenarioKey: 'wind_ch3_p1',
            scenarioChapter: 3,
            scenarioStepLabel: '第3章 連続任務 1/2',
            isBoss: false,
            title: '兵糧輸送馬車隊の街道護衛',
            client: '交易都市の兵站総監',
            location: '中央交易路・石橋連環',
            description:
              '都市の食糧と武器を運ぶ大型輸送馬車隊が、隣国の騎兵隊に付け狙われている。難所の石橋区間を突破し、すべての物資を無傷で都市へ運び込め。',
            hint: '馬車と御者を守り抜く堅実な盾役か、高潔な護衛意識を持つ部隊が頼もしい。',
            difficulty: 3,
            category: 'light',
            durationDays: 1,
            weakness: 'light',
            rewardGold: 145,
            rewardProsperity: 190,
            rewardExp: 340,
            successLogs: [
              '石橋での連続襲撃をすべて退け、輸送馬車全車両を無傷で交易都市へ送り届けた！',
              '都市の食糧備蓄と防衛資材が満たされ、市民たちの士気も大きく高まった。',
              '襲撃してきた敵小隊を逆撃して捕虜を得て、鉄騎隊の布陣を聞き出した。',
            ],
            failureLogs: [
              '敵騎兵の火矢で荷馬車数両が炎上し、積み荷の一部を失った。',
              '石橋の守備で手傷を負い、護衛を完遂できずに退いた。',
              '敵の陽動に引っかかり、別ルートからの搬入を強いられた。',
            ],
            ongoingLogs: [
              '輸送馬車隊の左右を固め、石橋区間を慎重に渡っています。',
              '丘陵から迫る敵騎兵の砂煙を警戒しています。',
              '荷車の破損を応急処置しながら都市門へ向かっています。',
            ],
          },
          {
            scenarioKey: 'wind_ch3_p2',
            scenarioChapter: 3,
            scenarioStepLabel: '第3章 連続任務 2/2',
            isBoss: false,
            title: '渓谷橋梁の防衛陣地構築',
            client: '交易都市・工兵隊長',
            location: '赤土渓谷・大吊り橋',
            description:
              '重装鉄騎隊を迎え撃つには、赤土渓谷の渡河地点に逆茂木と石柵を築いて騎馬の突進力を殺ぐ必要がある。敵到着前に迎撃陣を完成させよ。',
            hint: '地形を活かした強固な防衛陣地をきっちり組み上げられる部隊が光る。',
            difficulty: 3,
            category: 'earth',
            durationDays: 1,
            weakness: 'earth',
            rewardGold: 160,
            rewardProsperity: 210,
            rewardExp: 360,
            successLogs: [
              '渓谷の入口に頑丈な石柵と陥穽を組み上げ、重装騎兵の突撃を封じる陣を完成させた！',
              '橋の側面へ投石機を据え付け、鉄騎隊を袋の鼠にする罠が完成した。',
              '工兵隊と連携し、味方だけが通れる迂回連絡路も整備し終えた。',
            ],
            failureLogs: [
              '敵の妨害射撃を受け、石柵の積み上げが半分で止まってしまった。',
              '急な大雨で足場が崩れ、陣地完成に間に合わなかった。',
              '負傷者が出て作業を中断することになった。',
            ],
            ongoingLogs: [
              '大吊り橋のたもとへ丸太の逆茂木と重石を据え付けています。',
              '敵騎兵の進路を絞るための堀を掘削しています。',
              '渓谷の両岸に射撃陣地を整えています。',
            ],
          },
        ],
        bossQuest: {
          scenarioKey: 'wind_ch3_boss',
          scenarioChapter: 3,
          scenarioStepLabel: '第3章 討伐目標',
          isBoss: true,
          bossTargetLevel: 4,
          bossTownDamage: 360,
          title: '補給線を狙う鉄騎隊長討伐',
          client: '交易都市ギルド & 守備隊',
          location: '赤土渓谷・街道合流点',
          description:
            '鉄騎隊長が精鋭重騎兵を率いて補給線の最終遮断に乗り出した！ このままでは交易都市が孤立し、経済と街Lvが大きく落ち込んでしまう。渓谷の陣で撃破せよ！',
          hint: '重厚な鉄騎兵の突進を止め、陣形の隙へ素早く斬り込むか火力で押し切れ。',
          difficulty: 4,
          category: 'fire',
          durationDays: 2,
          weakness: 'earth',
          rewardGold: 320,
          rewardProsperity: 440,
          rewardExp: 680,
          successLogs: [
            '渓谷の陥穽で足止めした鉄騎隊へ一斉攻撃を浴びせ、鉄騎隊長を見事討ち取った！',
            '隣国軍の補給線遮断作戦は完全に頓挫し、交易都市の商路は盤石となった。',
            '鹵獲した鉄騎兵の鎧と軍馬により、都市の防衛戦力がさらに増強された！',
          ],
          failureLogs: [
            '重装騎兵の鉄壁の突進に陣地を破られ、やむなく撤退した。',
            '補給線が一時寸断され、交易都市の発展に深刻な損害が出た。',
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
        requiredTownLevel: 4,
        title: '第4章 · 城塞攻囲と攻城巨兵団',
        goalSummary:
          '隣国本隊の攻城兵器群を破壊し、要塞都市を包囲から解放する。',
        enemyName: '城塞攻囲の攻城巨兵団',
        enemySubtitle: '巨大破城槌と投石機群を擁し、要塞都市の城壁を砕きに来た本隊',
        prerequisites: [
          {
            scenarioKey: 'wind_ch4_p1',
            scenarioChapter: 4,
            scenarioStepLabel: '第4章 連続任務 1/2',
            isBoss: false,
            title: '敵軍陣地・攻城投石機の隠密破壊',
            client: '要塞司令官ヘクトル',
            location: '敵攻囲陣地・西丘陵',
            description:
              '要塞都市を取り囲んだ隣国軍が、城壁を狙う大型投石機群を組み立てている。夜陰に乗じて敵陣へ潜入し、砲撃が始まる前に火を放て！',
            hint: '警備網をかいくぐる機敏な風の斥候や、夜間急襲に長けた部隊が真価を発揮する。',
            difficulty: 4,
            category: 'wind',
            durationDays: 1,
            weakness: 'wind',
            rewardGold: 230,
            rewardProsperity: 300,
            rewardExp: 540,
            successLogs: [
              '敵の夜警を翻弄して大型投石機6基を炎上させ、敵陣を大混乱に陥れた！',
              '攻城兵器の火薬庫を爆破し、敵本隊の攻勢スケジュールを大きく狂わせた。',
              '敵将たちの幕舎から本陣の配置図を持ち帰り、次の反攻の鍵を握った。',
            ],
            failureLogs: [
              '敵巡回隊の狼煙に気づかれ、投石機1基を壊すに留まって撤退した。',
              '逆襲を受けて負傷者が出たため、目標を完遂できなかった。',
              '火計が雨に妨げられ、敵陣突破に失敗した。',
            ],
            ongoingLogs: [
              '西丘陵の草むらに身を潜め、敵夜警の交代を待っています。',
              '攻城投石機の足元に油壺と火種を仕掛けています。',
              '敵陣の混乱に乗じて脱出路を切り拓いています。',
            ],
          },
          {
            scenarioKey: 'wind_ch4_p2',
            scenarioChapter: 4,
            scenarioStepLabel: '第4章 連続任務 2/2',
            isBoss: false,
            title: '籠城市民の連絡線維持と救援要請',
            client: '要塞都市・市民評議会',
            location: '要塞裏門・山間秘密道',
            description:
              '包囲戦が長引く中、王都からの援軍を呼び込みつつ、城壁内の負傷者と避難民を安全な裏道へ誘導せねばならない。包囲網の隙間を死守せよ。',
            hint: '市民の命を守り、限界の中で規律を保てる正義の防衛隊が最適だ。',
            difficulty: 4,
            category: 'light',
            durationDays: 1,
            weakness: 'light',
            rewardGold: 250,
            rewardProsperity: 330,
            rewardExp: 580,
            successLogs: [
              '包囲網の死角を繋いで王都の援軍へ急報を届け、避難民の誘導も完全に成功した！',
              '秘密道に潜んでいた敵別働隊を退け、要塞都市の命綱を守り抜いた。',
              '救援到着の報が城壁内に広がり、守備兵と市民の士気が頂点に達した！',
            ],
            failureLogs: [
              '敵遊撃隊に裏門付近を突かれ、連絡路が一時封鎖されてしまった。',
              '避難民を庇って負傷し、救援伝令を送り出すのが遅れた。',
              '山道の霧で合流地点を見失い、任務をやり直すことになった。',
            ],
            ongoingLogs: [
              '山間秘密道の要所に防衛部隊を配置しています。',
              '避難民の列を導きながら、王都援軍との合流点へ向かっています。',
              '裏門を窺う敵遊撃隊を押し返しています。',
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
          client: '要塞都市防衛総司令部',
          location: '要塞都市・正門前広野',
          description:
            '敵将が切り札の「攻城巨兵と巨大破城槌」を繰り出し、要塞都市の正門突破を図ってきた！ ここで食い止めねば城壁が崩れ、街が大きな打撃を受ける。総力戦だ！',
          hint: '巨兵の重装甲を貫く熾烈な火力（炎）か、城門前から一歩も引かぬ強攻が効く。',
          difficulty: 5,
          category: 'fire',
          durationDays: 2,
          weakness: 'fire',
          rewardGold: 520,
          rewardProsperity: 720,
          rewardExp: 1200,
          successLogs: [
            '正門前で攻城巨兵の脚部を焼き払い、破城槌ごと敵攻囲団を粉砕した！',
            '要塞都市の門を守りきり、ついに隣国軍本隊を国境陣地まで押し戻した！',
            'この大勝利が王都へ伝わり、この街は王国防衛の要・王都級都市へと躍進した！',
          ],
          failureLogs: [
            '攻城巨兵の猛攻に正門の外郭を破られ、城内へ押し込まれた。',
            '砲撃と破城槌で城壁が大きく損壊し、街の発展に大きな被害が出た。',
            '敵兵団の厚い防御を抜くことができず、立て直しに入った。',
          ],
          ongoingLogs: [
            '正門の上から油と矢を浴びせ、攻城巨兵の進軍を遅らせています。',
            '巨兵の足元へ斬り込み部隊を送り込み、動力部を叩いています。',
            '城壁守備隊と連携し、攻囲部隊を門前から押し返しています。',
          ],
        },
      },
      {
        chapter: 5,
        requiredTownLevel: 5,
        title: '第5章 · 隣国侵攻総督と国境の凱歌',
        goalSummary:
          '3つの反攻作戦を完遂し、敵総司令官「鉄壁のヴァルド」を撃破して侵略を終結させる。',
        enemyName: '隣国侵攻総督・鉄壁のヴァルド',
        enemySubtitle: '国境線に要塞本陣を築き、再侵攻の号令を下す敵国総司令官',
        prerequisites: [
          {
            scenarioKey: 'wind_ch5_p1',
            scenarioChapter: 5,
            scenarioStepLabel: '最終章 連続任務 1/3',
            isBoss: false,
            title: '国境大河の橋頭堡奪還',
            client: '王国方面軍・総参謀',
            location: '国境大河・銀流大橋',
            description:
              '敵国総督ヴァルドの本陣へ進軍するには、敵に占領された国境大河の銀流大橋を奪い返さねばならない。橋頭の防衛隊を一掃し、味方本隊の渡河路を拓け！',
            hint: '強風吹き荒れる大河の上で電撃的に橋を奪い返せる機動力と突撃力が決め手。',
            difficulty: 4,
            category: 'wind',
            durationDays: 2,
            weakness: 'wind',
            rewardGold: 320,
            rewardProsperity: 420,
            rewardExp: 900,
            successLogs: [
              '電光石火の渡河作戦で敵守備隊を圧倒し、銀流大橋を無傷で奪還した！',
              '橋の爆破装置を直前で解除し、王都級都市の援軍が大河を渡り始めた。',
              '敵の第一防衛線が崩壊し、決戦の地・国境本陣への進撃路が開かれた！',
            ],
            failureLogs: [
              '橋の対岸からの集中砲火に阻まれ、渡河を断念した。',
              '激しい攻防で負傷者が続出し、一度自陣へ引き揚げた。',
              '敵増援の到着が早く、橋頭堡を確保しきれなかった。',
            ],
            ongoingLogs: [
              '銀流大橋の遮蔽物を使いながら対岸の敵陣へ迫っています。',
              '工兵と共に敵が仕掛けた破壊工作を解除しています。',
              '橋頭堡の守備隊と激しく渡り合っています。',
            ],
          },
          {
            scenarioKey: 'wind_ch5_p2',
            scenarioChapter: 5,
            scenarioStepLabel: '最終章 連続任務 2/3',
            isBoss: false,
            title: '敵軍輜重本陣への奇襲攪乱',
            client: '王都級ギルド連合',
            location: '敵本陣後方・黒森兵站基地',
            description:
              '「鉄壁のヴァルド」の堅牢な防備を崩すため、敵本陣を支える後方兵站基地を急襲せよ。弾薬と食糧を絶てば、難攻不落の陣形も揺らぐはずだ。',
            hint: '敵の裏をかき、最小の犠牲で最大の混乱を引き起こす現実的判断力が輝く。',
            difficulty: 5,
            category: 'dark',
            durationDays: 2,
            weakness: 'dark',
            rewardGold: 420,
            rewardProsperity: 560,
            rewardExp: 1150,
            successLogs: [
              '黒森兵站基地の食糧庫と兵器廠を完全に制圧し、敵総督軍の補給を断った！',
              '偽の撤退命令書を送り込んで敵諸隊を混乱させ、ヴァルド本陣を孤立させた。',
              '作戦は見事に成功し、敵の鉄壁陣形に致命的な綻びが生まれた！',
            ],
            failureLogs: [
              '兵站基地の警備が予想以上に厳重で、十分な打撃を与えられず退いた。',
              '奇襲部隊が森の中で包囲されかけ、脱出を優先した。',
              '物資破壊の途中で増援と鉢合わせ、負傷して帰還した。',
            ],
            ongoingLogs: [
              '黒森の闇に紛れ、敵兵站基地の外柵へ近づいています。',
              '見張りを無力化しながら兵器廠への侵入経路を確保しています。',
              '基地内を攪乱し、補給物資の無力化を進めています。',
            ],
          },
          {
            scenarioKey: 'wind_ch5_p3',
            scenarioChapter: 5,
            scenarioStepLabel: '最終章 連続任務 3/3',
            isBoss: false,
            title: '国境要塞・三重防壁の突破',
            client: '王国軍・前線司令部',
            location: 'ヴァルド国境要塞・外郭防壁',
            description:
              'ついに辿り着いた敵総督の本営「国境要塞」。三重に築かれた防壁を突き破り、総督ヴァルドが待つ司令塔前広場へ全軍の道をこじ開けよ！',
            hint: '厚い防壁を正面から砕く揺るぎない突破力（土または炎）が前線を押し上げる。',
            difficulty: 5,
            category: 'earth',
            durationDays: 2,
            weakness: 'earth',
            rewardGold: 480,
            rewardProsperity: 640,
            rewardExp: 1300,
            successLogs: [
              '三重の防壁すべてを打ち破り、総督ヴァルドの本営広場を完全に制圧した！',
              '敵の防衛砲台を沈黙させ、王国の旗が要塞の塔に高々と掲げられた。',
              'いよいよ最終決戦――隣国侵攻総督ヴァルドを打ち倒す時が来た！',
            ],
            failureLogs: [
              '第二防壁の守りが固く、突破口を開けぬまま後退した。',
              '敵の反撃を受け、部隊が消耗して再編成を強いられた。',
              '門扉の破壊に時間がかかり、日没前に撤収した。',
            ],
            ongoingLogs: [
              '国境要塞の防壁へ梯子と破城具を押し当てています。',
              '防壁上の敵弓兵を制圧しながら前進しています。',
              '司令塔前広場への最終突入路を切り拓いています。',
            ],
          },
        ],
        bossQuest: {
          scenarioKey: 'wind_ch5_final_boss',
          scenarioChapter: 5,
          scenarioStepLabel: '最終決戦 · ラスボス',
          isBoss: true,
          isFinalBoss: true,
          bossTargetLevel: 8,
          bossTownDamage: 950,
          title: '隣国侵攻総督・鉄壁のヴァルド撃破',
          client: '国王陛下 & 国境防衛総司令部',
          location: '国境要塞・総督司令塔',
          description:
            '孤立してもなお圧倒的な武勇と指揮で立ち塞がる「鉄壁のヴァルド」。彼を討ち、あるいは降伏させねば侵略の脅威は永遠に終わらない。街道と街の未来を懸け、決戦に挑め！',
          hint: '勇者一行の最高Lv.8なら92%以上の勝率を発揮。通常部隊（最大Lv.7）でも風の機動力と高評判育成で鉄壁を打ち破れる。',
          difficulty: 5,
          category: 'wind',
          durationDays: 3,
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
    badgeLabel: '開墾ルート',
    chapters: [
      {
        chapter: 2,
        requiredTownLevel: 2,
        title: '第2章 · 坑道を塞ぐ岩鎧の大亀',
        goalSummary:
          '宿場町の鉱山と開拓農地を荒らす岩鎧大亀の巣窟を突き止め、討伐する。',
        enemyName: '坑道を塞ぐ岩鎧大亀',
        enemySubtitle: '硬い鉱石の甲羅を纏い、新たな鉱脈と農地用水を塞ぐ巨大亀獣',
        prerequisites: [
          {
            scenarioKey: 'earth_ch2_p1',
            scenarioChapter: 2,
            scenarioStepLabel: '第2章 連続任務 1/2',
            isBoss: false,
            title: '開拓地・地割れと地下水調査',
            client: '宿場町の開墾組合長',
            location: '南の段々畑・地割れ跡',
            description:
              '開拓が進む南の農地と鉱山で原因不明の地割れが相次ぎ、用水路が干上がり始めた。地中の空洞と巨大な生物の移動痕を調べてほしい。',
            hint: '地形の変化や地層の崩れを見抜ける堅実な調査力か観察眼が頼りになる。',
            difficulty: 2,
            category: 'earth',
            durationDays: 1,
            weakness: 'water',
            rewardGold: 85,
            rewardProsperity: 110,
            rewardExp: 180,
            successLogs: [
              '地割れの奥に続く巨大な掘り跡を発見し、岩鎧大亀が旧鉱道に潜むことを突き止めた！',
              '用水路が塞がれた地点を特定し、地下の鉱脈図と併せて報告をまとめた。',
              '農民たちの安全を確保しつつ、大亀の出現周期まで計測して帰還した。',
            ],
            failureLogs: [
              '地割れが深く崩れやすく、深部の調査に至らず引き返した。',
              '地下からの泥水に阻まれ、痕跡を見失ってしまった。',
              '小型の地中魔物に襲われて負傷し、調査を中断した。',
            ],
            ongoingLogs: [
              '南の開拓地で地割れの深さと方向を測っています。',
              '干上がった用水路を辿り、地中の空洞へ降りています。',
              '地中から響く重々しい足音の発生源を探っています。',
            ],
          },
          {
            scenarioKey: 'earth_ch2_p2',
            scenarioChapter: 2,
            scenarioStepLabel: '第2章 連続任務 2/2',
            isBoss: false,
            title: '鉱山採掘道具と爆薬の救出',
            client: '宿場町・鉱山親方',
            location: '西鉱山・第一資材庫',
            description:
              '岩鎧大亀が住み着いた第一坑道の奥に、町の発展に不可欠な採掘具と岩盤用の破砕火薬が残されている。決戦前にすべて運び出したい。',
            hint: '重い荷物を運びながら素早く坑道から脱出できる手際が重要だ。',
            difficulty: 2,
            category: 'fire',
            durationDays: 1,
            weakness: 'fire',
            rewardGold: 95,
            rewardProsperity: 120,
            rewardExp: 210,
            successLogs: [
              '坑道内の魔物を蹴散らし、貴重な破砕火薬と採掘具一式を無傷で運び出した！',
              '大亀の甲羅を割るための特注火薬も調合でき、討伐の準備が整った。',
              '閉じ込められていた鉱夫見習いも救出し、組合の士気が大いに上がった。',
            ],
            failureLogs: [
              '坑道奥で落石に阻まれ、資材庫へ辿り着けなかった。',
              '魔物の群れに囲まれ、道具の一部を残して撤退した。',
              '火薬の湿気を防ぎきれず、別の資材を探し直すことになった。',
            ],
            ongoingLogs: [
              '第一坑道の支柱を補強しながら資材庫へ進んでいます。',
              '運び出す火薬箱を慎重に荷車へ積み込んでいます。',
              '坑道口を見張る魔物を引き離しています。',
            ],
          },
        ],
        bossQuest: {
          scenarioKey: 'earth_ch2_boss',
          scenarioChapter: 2,
          scenarioStepLabel: '第2章 討伐目標',
          isBoss: true,
          bossTargetLevel: 3,
          bossTownDamage: 180,
          title: '坑道を塞ぐ岩鎧大亀討伐',
          client: '宿場町・開墾鉱山組合',
          location: '西鉱山・地下水脈空洞',
          description:
            '鉱脈の奥に居座る岩鎧大亀が地上へ暴れ出し、畑と坑道を次々押し潰している！ 救出した破砕火薬を活かし、硬い甲羅を砕いて退治せよ。',
          hint: '甲羅に守られた巨獣を打ち崩すには、力強い炎の破砕力か堅実な包囲が効く。',
          difficulty: 3,
          category: 'earth',
          durationDays: 2,
          weakness: 'fire',
          rewardGold: 190,
          rewardProsperity: 260,
          rewardExp: 380,
          successLogs: [
            '腹部が露出した瞬間に破砕火薬と一撃を叩き込み、岩鎧大亀を見事仕留めた！',
            '塞がれていた地下水脈が一気に開通し、開拓地の畑に豊かな水が戻った。',
            '大亀の鉱石甲羅は上質な鉄鉱の宝庫となり、宿場町の生産力が跳ね上がった！',
          ],
          failureLogs: [
            '分厚い岩鎧の甲羅に攻撃を弾かれ、押し返されてしまった。',
            '大亀の震動で坑道の一部が崩れ、町の開墾事業に大きな被害が出た。',
            '爪と尾の一撃を受けて負傷し、空洞から撤退した。',
          ],
          ongoingLogs: [
            '空洞の岩陰から大亀を誘い出し、腹部の隙を狙っています。',
            '破砕火薬を甲羅の継ぎ目へ仕掛ける機会を窺っています。',
            '巨体の突進を受け止めながら総攻撃の時を待っています。',
          ],
        },
      },
      {
        chapter: 3,
        requiredTownLevel: 3,
        title: '第3章 · 鉱脈を喰らう地底暴竜',
        goalSummary:
          '大鉱脈に巣食った地底暴竜の行動を封じ、交易都市の地下資源を守り抜く。',
        enemyName: '鉱脈を喰らう地底暴竜',
        enemySubtitle: '豊かな鉱脈を噛み砕き、都市の地下を空洞化させる猛悪な地竜',
        prerequisites: [
          {
            scenarioKey: 'earth_ch3_p1',
            scenarioChapter: 3,
            scenarioStepLabel: '第3章 連続任務 1/2',
            isBoss: false,
            title: '地下大空洞の崩落防止支柱工事',
            client: '交易都市・鉱山技師長',
            location: '大鉱脈・第三層空洞',
            description:
              '地底暴竜が鉱脈を食い荒らしたせいで、交易都市を支える岩盤に亀裂が入っている。暴竜と戦う前に、大空洞の天井を支える鉄柱を組み上げよ。',
            hint: '崩落の危険がある暗闇でも着実に構造を支えきれる堅実な部隊が最適だ。',
            difficulty: 3,
            category: 'earth',
            durationDays: 1,
            weakness: 'earth',
            rewardGold: 145,
            rewardProsperity: 190,
            rewardExp: 340,
            successLogs: [
              '重要区画すべてに太い鉄骨支柱を打ち込み、都市基盤の崩落危機を完全に防いだ！',
              '暴竜が通る掘削孔の位置をすべて記録し、迎撃地点を特定した。',
              '坑道内の空気循環も回復させ、大部隊が戦える舞台を整えた。',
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
          {
            scenarioKey: 'earth_ch3_p2',
            scenarioChapter: 3,
            scenarioStepLabel: '第3章 連続任務 2/2',
            isBoss: false,
            title: '地底暴竜の巣穴への誘導餌設置',
            client: '交易都市・狩猟組合',
            location: '大鉱脈・旧溶鉱炉跡',
            description:
              '神出鬼没な地底暴竜を街の直下から引き離すため、暴竜が好む高純度魔鉱石を旧溶鉱炉跡に仕掛けて誘い出し、決戦場へ誘導したい。',
            hint: '地底の迷路を冷静に見渡し、罠を正確に仕掛けられる分析力が必要だ。',
            difficulty: 3,
            category: 'water',
            durationDays: 1,
            weakness: 'water',
            rewardGold: 160,
            rewardProsperity: 210,
            rewardExp: 360,
            successLogs: [
              '魔鉱石の香りで地底暴竜を見事に旧溶鉱炉跡へ誘導し、退路を塞ぐ網を張った！',
              '暴竜の体表の熱い鱗を冷やす地下水脈の位置も確認し、弱点攻略の策を得た。',
              '都市直下への被害リスクを抑えた状態で、決戦の火蓋が切られる準備が整った。',
            ],
            failureLogs: [
              '小型の地底竜に魔鉱石を横取りされ、誘い出しに失敗した。',
              '暗闇で方角を見失い、予定の地点へ仕掛けを置けなかった。',
              '暴竜の斥候に気づかれて負傷し、引き揚げた。',
            ],
            ongoingLogs: [
              '旧溶鉱炉跡の周辺へ魔鉱石の塊を等間隔に配置しています。',
              '地脈を辿って地底暴竜が接近してくる気配を測っています。',
              '誘導後の包囲網を周囲の通路へ張っています。',
            ],
          },
        ],
        bossQuest: {
          scenarioKey: 'earth_ch3_boss',
          scenarioChapter: 3,
          scenarioStepLabel: '第3章 討伐目標',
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
          durationDays: 2,
          weakness: 'water',
          rewardGold: 320,
          rewardProsperity: 440,
          rewardExp: 680,
          successLogs: [
            '地下水路を決壊させて暴竜の鱗を冷やし固め、一気に喉元を貫いて討伐した！',
            '大鉱脈の平和が戻り、暴竜が掘り当てていた未知の黄金鉱脈まで発見された！',
            '交易都市の地下が盤石となり、さらなる拡張と発展への準備が整った！',
          ],
          failureLogs: [
            '地底暴竜の灼熱の息と尾撃に圧倒され、撤退を余儀なくされた。',
            '暴竜が地下で暴れた余波で、交易都市の施設に大きな損害が出た。',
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
        requiredTownLevel: 4,
        title: '第4章 · 霊峰の暴走山霊獣',
        goalSummary:
          '大規模採掘の震動で目覚めた霊峰の山霊獣を鎮め、山の恵みと街を守る。',
        enemyName: '霊峰の暴走山霊獣',
        enemySubtitle: '山嶺の木石を纏い、土砂崩れと落石で要塞都市へ迫る巨大精霊獣',
        prerequisites: [
          {
            scenarioKey: 'earth_ch4_p1',
            scenarioChapter: 4,
            scenarioStepLabel: '第4章 連続任務 1/2',
            isBoss: false,
            title: '霊峰登山路の土砂排除と避難路確保',
            client: '要塞都市・山林開墾庁',
            location: '北の霊峰・七合目崖道',
            description:
              '山霊獣の怒りによって霊峰の斜面が崩れ、麓の開拓集落や採石場が孤立している。落石を排除し、山岳住民の避難路と本隊の登山路を確保せよ。',
            hint: '崩落しやすい急斜面を苦にしない山岳踏破力と慎重な足場作りが不可欠。',
            difficulty: 4,
            category: 'earth',
            durationDays: 1,
            weakness: 'earth',
            rewardGold: 230,
            rewardProsperity: 300,
            rewardExp: 540,
            successLogs: [
              '巨大な崩落岩を割り除き、孤立していた採石場の住民全員を安全に避難させた！',
              '山頂へ向かう頑強な登山道を開通させ、討伐部隊の進軍路を確保した。',
              '山の地脈が乱れている原因箇所まで突き止め、鎮静の糸口を掴んだ。',
            ],
            failureLogs: [
              '二次崩落に見舞われ、作業が進まぬまま引き返すことになった。',
              '濃い山霧と落石で道を見失い、救出に間に合わなかった。',
              '山霊獣の眷属に妨害され、負傷して下山した。',
            ],
            ongoingLogs: [
              '七合目の急斜面で巨石を砕きながら道を開いています。',
              '孤立した集落の住民へ縄を渡し、安全圏へ導いています。',
              '山頂方面からの土砂の流れを観測しています。',
            ],
          },
          {
            scenarioKey: 'earth_ch4_p2',
            scenarioChapter: 4,
            scenarioStepLabel: '第4章 連続任務 2/2',
            isBoss: false,
            title: '山頂古社の鎮め石奉納',
            client: '山の古社・老神主',
            location: '霊峰山頂・古き山神の祠',
            description:
              '本来は穏やかな守り神である山霊獣の狂気を鎮めるには、山頂の祠へ「清めの鎮め石」を奉納し、乱れた大地の気を和らげる必要がある。',
            hint: '神聖な祈りを途切れさせず守り抜ける正義感と、暴風を凌ぐ強さが必要だ。',
            difficulty: 4,
            category: 'light',
            durationDays: 1,
            weakness: 'light',
            rewardGold: 250,
            rewardProsperity: 330,
            rewardExp: 580,
            successLogs: [
              '魔物の襲撃を退けて山頂の祠へ鎮め石を奉納し、山を覆う瘴気が薄らいだ！',
              '清らかな鈴の音が霊峰に響き、山霊獣の纏う硬い岩鎧に亀裂が入った。',
              '老神主から「これで対話と討伐の道が開けた」と深く感謝された。',
            ],
            failureLogs: [
              '暴風と岩礫に阻まれ、山頂の祠へ辿り着けなかった。',
              '奉納の儀式の最中に魔獣の急襲を受け、石を落としてしまった。',
              '負傷者が出て、四合目まで退くことになった。',
            ],
            ongoingLogs: [
              '鎮め石を抱え、強風の霊峰尾根を登り続けています。',
              '古社の周囲に迫る岩の精霊たちを退けています。',
              '祠の祭壇を清め、奉納の儀式を守っています。',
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
          client: '要塞都市評議会 & 開墾庁',
          location: '霊峰大噴火口跡・広原',
          description:
            '巨大な角と岩木を纏った山霊獣が麓の要塞都市へ向けて進撃を始めた！ このままでは大規模な土石流で城壁と街が埋もれてしまう。疾風の機動で角を砕き、暴走を止めよ！',
          hint: '巨体の懐へ素早く飛び込む風の機動力か、山をも揺るがす勇猛さが突破口になる。',
          difficulty: 5,
          category: 'earth',
          durationDays: 2,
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
            '都市外縁へ土石流が押し寄せ、街の発展と施設に大きな被害が出た。',
            '巨大な拳岩を受け止めきれず、負傷して下山した。',
          ],
          ongoingLogs: [
            '噴火口跡の広原で山霊獣の岩石弾をかわしながら接近しています。',
            '鎮め石の力で露出した胸の核を狙い、攻勢を強めています。',
            '巨大な山神獣と麓の命運を懸けた激闘を繰り広げています。',
          ],
        },
      },
      {
        chapter: 5,
        requiredTownLevel: 5,
        title: '第5章 · 大地の巨獣と開拓者の誇り',
        goalSummary:
          '3つの大地鎮静作戦を制し、目覚めた最終ボス「大地の巨獣・ベヒモスキング」を討伐する。',
        enemyName: '大地の巨獣・ベヒモスキング',
        enemySubtitle: '歩くたびに山野を割り、王都級都市さえ呑み込もうとする太古の巨獣王',
        prerequisites: [
          {
            scenarioKey: 'earth_ch5_p1',
            scenarioChapter: 5,
            scenarioStepLabel: '最終章 連続任務 1/3',
            isBoss: false,
            title: '大地鳴動の震源地特定と地脈安定',
            client: '王都級都市・地質観測隊',
            location: '大地の裂け目・太古の断層',
            description:
              '太古の巨獣王・ベヒモスキングが地中を移動するたび、都市の足元に巨大な亀裂が走る。地脈の要石を打ち直し、進路を荒野側へ逸らせ！',
            hint: '大地を読み解き、地脈の急所へ正確に要石を据える技量が求められる。',
            difficulty: 4,
            category: 'water',
            durationDays: 2,
            weakness: 'water',
            rewardGold: 320,
            rewardProsperity: 420,
            rewardExp: 900,
            successLogs: [
              '太古の断層へ新しい要石を打ち込み、都市直下への地割れ進行を完全に止めた！',
              'ベヒモスキングの移動軌道と浮上地点を正確に割り出し、迎撃舞台を定めた。',
              '地質観測隊から最高の評価を得て、決戦への準備が大きく前進した。',
            ],
            failureLogs: [
              '激しい地鳴りで要石がずれ、地脈の安定に失敗した。',
              '断層から吹き出す熱泥に阻まれ、負傷して後退した。',
              '巨獣の移動が予想より速く、測定をやり直す羽目になった。',
            ],
            ongoingLogs: [
              '太古の断層沿いに地脈測定器を設置しています。',
              '巨大な裂け目の縁で新しい要石を打ち込んでいます。',
              '巨獣王の地下移動ルートを慎重に追っています。',
            ],
          },
          {
            scenarioKey: 'earth_ch5_p2',
            scenarioChapter: 5,
            scenarioStepLabel: '最終章 連続任務 2/3',
            isBoss: false,
            title: '開拓地総動員の対巨獣要塞柵構築',
            client: '王都級開墾鉱山総連合',
            location: '荒野の決戦場・鉄杭平原',
            description:
              'ベヒモスキングの突進を食い止めるには、街の鉱山と開墾民が鍛えた巨大鉄杭を平原一帯に打ち込み、巨獣の足を絡め取る大迎撃陣を築くしかない！',
            hint: '泥と汗にまみれても揺るがぬ開拓者の根性と防衛力こそが最大の武器だ。',
            difficulty: 5,
            category: 'earth',
            durationDays: 2,
            weakness: 'earth',
            rewardGold: 420,
            rewardProsperity: 560,
            rewardExp: 1150,
            successLogs: [
              '街中の鍛冶屋と鉱夫の総力を結集し、巨獣さえ止める「鉄杭大防柵」が完成した！',
              '巨獣の重みに耐える特殊鎖と落とし穴も仕込み、迎え撃つ準備は盤石だ。',
              '開拓者たちの誇りが一つになり、決戦場へ精鋭が集結した！',
            ],
            failureLogs: [
              '群がる配下の魔獣に工事を妨害され、鉄杭が揃わなかった。',
              '重作業中の落盤と負傷により、陣地完成が遅れてしまった。',
              '突風に砂塵が舞い、連携が乱れて撤収した。',
            ],
            ongoingLogs: [
              '鉄杭平原に巨大な鉄柱と鎖の防衛網を打ち込んでいます。',
              '襲い来る巨獣の眷属を退けながら陣地を守っています。',
              '決戦に備えた陥穽の最終仕上げを進めています。',
            ],
          },
          {
            scenarioKey: 'earth_ch5_p3',
            scenarioChapter: 5,
            scenarioStepLabel: '最終章 連続任務 3/3',
            isBoss: false,
            title: '巨獣の顎門・配下魔獣群の掃討',
            client: '王都級ギルド総本部',
            location: '荒野の裂け目・巨獣の寝床前',
            description:
              '地上へ這い出ようとするベヒモスキングの先兵として、無数の岩獣と地竜が平原へ溢れ出した。最終決戦の前に配下群を一掃し、巨獣王を孤立させよ！',
            hint: '大群を恐れず一気に殲滅できる大胆な攻撃力と突破力が光る。',
            difficulty: 5,
            category: 'fire',
            durationDays: 2,
            weakness: 'fire',
            rewardGold: 480,
            rewardProsperity: 640,
            rewardExp: 1300,
            successLogs: [
              '激戦の末に巨獣の配下群をすべて薙ぎ払い、ベヒモスキングを完全に孤立させた！',
              '鉄杭平原の迎撃陣は無傷で保たれ、巨獣王がまさに目の前へ姿を現した。',
              'いよいよ最終決戦――大地の王者を打ち倒し、開拓の大地を守り抜け！',
            ],
            failureLogs: [
              '岩獣の物量に押され、掃討を完了する前に撤退した。',
              '地竜の群れとの交戦で負傷し、立て直しを余儀なくされた。',
              '戦線が分断され、配下を完全に散らすことができなかった。',
            ],
            ongoingLogs: [
              '鉄杭平原で配下の岩獣群と正面から激突しています。',
              '炎と連携攻撃で地竜の包囲網を押し返しています。',
              '巨獣王が待つ裂け目の縁まで前線を押し上げています。',
            ],
          },
        ],
        bossQuest: {
          scenarioKey: 'earth_ch5_final_boss',
          scenarioChapter: 5,
          scenarioStepLabel: '最終決戦 · ラスボス',
          isBoss: true,
          isFinalBoss: true,
          bossTargetLevel: 8,
          bossTownDamage: 950,
          title: '大地の巨獣・ベヒモスキング討伐',
          client: '開墾鉱山総連合 & 国王陛下',
          location: '荒野の鉄杭平原・決戦地',
          description:
            '動く山脈そのもののような伝説の巨獣王・ベヒモスキングが遂に地上へ現れた！ 放置・敗北すれば王都級都市ごと大地に沈む。開拓者たちの魂を乗せ、巨獣の王を討ち倒せ！',
          hint: '勇者一行の最高Lv.8なら92%以上の勝率を発揮。通常部隊（最大Lv.7）でも堅実な開墾・防衛力（土）と高評判育成で討ち倒せる。',
          difficulty: 5,
          category: 'earth',
          durationDays: 3,
          weakness: 'earth',
          rewardGold: 1200,
          rewardProsperity: 1500,
          rewardExp: 2500,
          successLogs: [
            '鉄杭陣に足を封じた瞬間を逃さず、全戦力の一撃でベヒモスキングの巨体を打ち倒した！！',
            '大地を揺るがせた巨獣王の咆哮は止み、街の人々と開拓者たちの歓声が平原に轟いた！！',
            '巨獣の眠った大地からは清らかな泉と黄金の鉱脈が湧き出し、大都市の繁栄は永遠となった！！',
          ],
          failureLogs: [
            'ベヒモスキングの圧倒的な質量に鉄杭をへし折られ、決着をつけられず退いた。',
            '巨獣が踏み鳴らした地響きで、王都級都市の区画に甚大な被害が出てしまった。',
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
      '神殿と救護院の光を頼りに、街の信仰を蝕む邪教団の陰謀と蘇る闇の邪神へ立ち向かう聖戦記。',
    badgeLabel: '神殿ルート',
    chapters: [
      {
        chapter: 2,
        requiredTownLevel: 2,
        title: '第2章 · 偽りの救済と邪教団の影',
        goalSummary:
          '宿場町で住民を惑わす邪教団の集会所を暴き、偽りの救済教団長を捕縛する。',
        enemyName: '偽りの救済教団長',
        enemySubtitle: '病や不安に付け込み、闇の儀式へと民を引き込む狂信の教祖',
        prerequisites: [
          {
            scenarioKey: 'light_ch2_p1',
            scenarioChapter: 2,
            scenarioStepLabel: '第2章 連続任務 1/2',
            isBoss: false,
            title: '宿場町の怪しげな施療所調査',
            client: '宿場町・救護院のシスター',
            location: '宿場町裏通り・黒幕の施療所',
            description:
              '最近、町外れにできた見知らぬ施療所へ通う住民が次々と言動をおかしくしている。住民たちを傷つけぬよう気を配りつつ、内情を調べてほしい。',
            hint: '正しさを貫く神殿系部隊か、異常を冷静に見極める調査隊が向いている。',
            difficulty: 2,
            category: 'light',
            durationDays: 1,
            weakness: 'light',
            rewardGold: 85,
            rewardProsperity: 110,
            rewardExp: 180,
            successLogs: [
              '施療所の薬棚から禁制の幻覚香を発見し、住民たちを救護院へ保護した！',
              '偽りの教義の裏にある邪教団の紋章を突き止め、信者名簿を回収した。',
              '町の住民へ真実を優しく説明し、被害の拡大を食い止めた。',
            ],
            failureLogs: [
              '信者たちに阻まれて奥の部屋へ入れず、決定的な証拠を掴めなかった。',
              '幻覚香の煙を吸い込んで体調を崩し、引き返す羽目になった。',
              '施療所はすでに引き払われた後で、手がかりを取り逃がした。',
            ],
            ongoingLogs: [
              '裏通りの施療所へ出入りする者の様子を注意深く見守っています。',
              '患者として運び込まれる住民の安全を確保しつつ調べています。',
              '奥の祈祷室から漏れる香の成分を分析しています。',
            ],
          },
          {
            scenarioKey: 'light_ch2_p2',
            scenarioChapter: 2,
            scenarioStepLabel: '第2章 連続任務 2/2',
            isBoss: false,
            title: '地下礼拝堂への秘密儀式潜入',
            client: '宿場町の神殿長',
            location: '旧墓地地下・隠れ礼拝堂',
            description:
              '教団長が旧墓地の地下で禁じられた闇の儀式を開こうとしている。儀式の生贄とされかけた旅人たちを救い出し、教団の拠点を明るみに晒せ！',
            hint: '闇の気配を察知して音もなく潜入・救出を行える手練れが頼もしい。',
            difficulty: 2,
            category: 'dark',
            durationDays: 1,
            weakness: 'dark',
            rewardGold: 95,
            rewardProsperity: 120,
            rewardExp: 210,
            successLogs: [
              '地下礼拝堂へ踏み込み、捕らわれていた旅人たちを全員無事に救出した！',
              '教団長が本拠地「廃修道院」へ逃げ込んだ先を突き止め、包囲の足掛かりを得た。',
              '闇の祭具を破壊し、儀式に使われようとしていた魔力を散らした。',
            ],
            failureLogs: [
              '見張りの魔物に気づかれ、人質を逃がすのが精一杯で拠点を制圧できなかった。',
              '礼拝堂の毒罠にかかり、負傷して地上へ戻った。',
              '逃走経路を見失い、教団長の足取りを掴めなかった。',
            ],
            ongoingLogs: [
              '旧墓地の地下階段を音もなく降りています。',
              '礼拝堂の見張りをやり過ごし、拘束された旅人の位置を探っています。',
              '脱出路を先に確保してから救出へ動いています。',
            ],
          },
        ],
        bossQuest: {
          scenarioKey: 'light_ch2_boss',
          scenarioChapter: 2,
          scenarioStepLabel: '第2章 討伐目標',
          isBoss: true,
          bossTargetLevel: 3,
          bossTownDamage: 180,
          title: '偽りの救済教団長討伐',
          client: '宿場町評議会 & 神殿',
          location: '町外れ・廃修道院本堂',
          description:
            '追い詰められた教団長が廃修道院で邪悪な呪詛を放ち、宿場町中に病と恐怖を撒き散らし始めた！ 清浄な光で呪いを断ち切り、教団長を討ち果たせ。',
          hint: '闇の呪詛を跳ね返す正義の光属性、あるいは迷わぬ誠実な力が勝機を開く。',
          difficulty: 3,
          category: 'light',
          durationDays: 2,
          weakness: 'light',
          rewardGold: 190,
          rewardProsperity: 260,
          rewardExp: 380,
          successLogs: [
            '邪教団の呪具を聖なる光で打ち砕き、偽りの救済教団長を捕縛・討伐した！',
            '町を覆っていた不穏な気配は消え、救護院で治療を受けた住民たちも回復した。',
            '押収した教団の書簡から、背後に潜む「大邪神復活計画」の存在が明らかになった！',
          ],
          failureLogs: [
            '教団長が操る怨霊と呪詛に押し返され、本堂から撤退した。',
            '呪詛の霧が宿場町へ流れ込み、街の活動と発展が大きく削られてしまった。',
            '闇の結界に阻まれ、負傷して出直すことになった。',
          ],
          ongoingLogs: [
            '廃修道院の祈祷堂で呪詛の霧を払いながら前進しています。',
            '教団長を守る狂信者や使い魔を退け、祭壇へ迫っています。',
            '清めの聖水と剣を手に、教団長と対峙しています。',
          ],
        },
      },
      {
        chapter: 3,
        requiredTownLevel: 3,
        title: '第3章 · 穢れの祭壇と堕ちた大神官',
        goalSummary:
          '交易都市の聖堂を穢そうとする大神官の結界を破り、聖域を浄化する。',
        enemyName: '穢れの祭壇の大神官',
        enemySubtitle: '邪神の器を造るため、都市の聖堂を反転させて穢す堕落の神官',
        prerequisites: [
          {
            scenarioKey: 'light_ch3_p1',
            scenarioChapter: 3,
            scenarioStepLabel: '第3章 連続任務 1/2',
            isBoss: false,
            title: '穢された聖水の浄化と聖堂防衛',
            client: '交易都市・大聖堂司祭長',
            location: '交易都市・中央聖水盤',
            description:
              '都市の救護と癒やしを支える大聖堂の聖水盤に、何者かが邪神の血を混ぜ込んだ！ 聖水が完全に腐敗する前に浄化儀式を執り行い、襲撃から聖堂を守れ。',
            hint: '聖なる加護を扱い、負傷した市民や聖職者を献身的に守れる部隊が最適。',
            difficulty: 3,
            category: 'light',
            durationDays: 1,
            weakness: 'light',
            rewardGold: 145,
            rewardProsperity: 190,
            rewardExp: 340,
            successLogs: [
              '闇の刺客を退けながら浄化の祈りを完遂し、聖水盤に澄んだ輝きが戻った！',
              '毒に倒れかけていた市民たちの治療も進み、大聖堂への信頼が回復した。',
              '穢れの元凶が「地下水脈に築かれた逆さ祭壇」であることを突き止めた。',
            ],
            failureLogs: [
              '刺客の妨害で浄化儀式が中断し、聖水の回復に手間取った。',
              '聖堂前で激突して負傷者が出て、防衛線を下げざるを得なかった。',
              '浄化触媒が不足し、準備からやり直すことになった。',
            ],
            ongoingLogs: [
              '聖水盤の周囲に護衛陣を敷き、司祭たちの浄化を守っています。',
              '汚染された水の流出先を辿り、犯人の行方を追っています。',
              '大聖堂の扉を窺う怪しい影を警戒しています。',
            ],
          },
          {
            scenarioKey: 'light_ch3_p2',
            scenarioChapter: 3,
            scenarioStepLabel: '第3章 連続任務 2/2',
            isBoss: false,
            title: '聖遺物・光の聖杯の護衛輸送',
            client: '交易都市・聖堂騎士団',
            location: '東の修道街道・霧の渓谷',
            description:
              '地下の「穢れの祭壇」を打ち破るには、郊外の修道院に保管されている聖遺物「光の聖杯」を都市へ運び込まねばならない。奪還を狙う魔物を退け、無傷で送り届けよ。',
            hint: '長い街道の険阻を冷静に切り抜け、聖遺物を守り抜く堅実さが頼りになる。',
            difficulty: 3,
            category: 'earth',
            durationDays: 1,
            weakness: 'water',
            rewardGold: 160,
            rewardProsperity: 210,
            rewardExp: 360,
            successLogs: [
              '渓谷の待ち伏せを悉く撃退し、「光の聖杯」を無傷で大聖堂へ奉納した！',
              '聖杯の光が街の闇を照らし、邪神の呪いに苦しむ人々へ希望を与えた。',
              '騎士団と連携し、地下祭壇へ突入するための準備が完璧に整った。',
            ],
            failureLogs: [
              '霧の中で魔物の群れに囲まれ、迂回を強いられて到着が遅れた。',
              '聖杯を守る盾役が負傷し、途中の関所で足止めされた。',
              '偽情報に惑わされ、危険な谷間へ迷い込んでしまった。',
            ],
            ongoingLogs: [
              '聖杯を納めた聖櫃を囲み、霧の渓谷を進んでいます。',
              '崖上から降ってくる魔物の奇襲を盾で防いでいます。',
              '都市の東門が見え始め、最後の警戒を強めています。',
            ],
          },
        ],
        bossQuest: {
          scenarioKey: 'light_ch3_boss',
          scenarioChapter: 3,
          scenarioStepLabel: '第3章 討伐目標',
          isBoss: true,
          bossTargetLevel: 4,
          bossTownDamage: 360,
          title: '穢れの祭壇の大神官討伐',
          client: '交易都市評議会 & 大聖堂',
          location: '聖堂地下・逆さの祭壇',
          description:
            '光の聖杯を恐れ焦った堕落の大神官が、地下祭壇の封印を無理やり破り始めた！ 放置すれば交易都市全体が闇の呪いに呑み込まれる。聖杯の光を掲げ、邪悪を祓え！',
          hint: '偽らざる清浄な光（光）か、悪意ある陰謀を見破る闇への理解が戦いを制す。',
          difficulty: 4,
          category: 'light',
          durationDays: 2,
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
            '邪悪な魔力が地上に溢れ、交易都市の発展と治安に大打撃を受けた。',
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
        requiredTownLevel: 4,
        title: '第4章 · 災厄を喚ぶ背教の聖騎士',
        goalSummary:
          'かつての英雄でありながら闇に堕ちた聖騎士を止め、邪神復活の鍵を奪還する。',
        enemyName: '災厄を喚ぶ背教の聖騎士',
        enemySubtitle: '邪神の降臨を企て、要塞都市の封印神殿へ攻め寄せる黒鎧の騎士',
        prerequisites: [
          {
            scenarioKey: 'light_ch4_p1',
            scenarioChapter: 4,
            scenarioStepLabel: '第4章 連続任務 1/2',
            isBoss: false,
            title: '古代封印神殿の結界修復',
            client: '要塞都市・封印守護司祭',
            location: '北の聖山・古代封印神殿',
            description:
              '邪神マルドゥークを封じている古代封印神殿の外壁が、背教の聖騎士の手勢によって傷つけられた。邪神が目覚め切る前に結界石を修復せよ。',
            hint: '神聖な祈りと高度な構築作業を同時にこなせる秩序ある部隊が必要だ。',
            difficulty: 4,
            category: 'light',
            durationDays: 1,
            weakness: 'light',
            rewardGold: 230,
            rewardProsperity: 300,
            rewardExp: 540,
            successLogs: [
              '壊された7つの結界石を修復し、邪神の目覚めをわずかな時間ながら押し留めた！',
              '神殿に潜伏していた裏切り者を排除し、聖山の防衛態勢を立て直した。',
              '封印の完全維持には「背教の聖騎士」を討つほかないことが確定した。',
            ],
            failureLogs: [
              '闇の魔獣の猛攻で修復作業が妨害され、結界が戻りきらなかった。',
              '神殿の瘴気にあてられて負傷し、下山を余儀なくされた。',
              '結界石の一つが砕かれ、代用品の調達が必要になった。',
            ],
            ongoingLogs: [
              '古代封印神殿の柱に新しい結界石をはめ込んでいます。',
              '迫りくる闇の眷属を門前で食い止めています。',
              '司祭と共に封印文様の再起動を進めています。',
            ],
          },
          {
            scenarioKey: 'light_ch4_p2',
            scenarioChapter: 4,
            scenarioStepLabel: '第4章 連続任務 2/2',
            isBoss: false,
            title: '呪われた堕落騎士団の前衛討伐',
            client: '要塞司令官ヘクトル',
            location: '聖山麓・灰の祈り場',
            description:
              '背教の聖騎士に従う呪われた元騎士たちが、聖山麓の村々を襲いながら進軍している。本隊が背教騎士と戦えるよう、前衛隊を撃破して道を開け！',
            hint: '正々堂々たる武勇か、相手を圧倒する疾風・烈火の攻勢で斬り崩せ。',
            difficulty: 4,
            category: 'fire',
            durationDays: 1,
            weakness: 'fire',
            rewardGold: 250,
            rewardProsperity: 330,
            rewardExp: 580,
            successLogs: [
              '呪われた黒鎧の騎士団を打ち破り、元仲間の魂を闇の束縛から解き放った！',
              '麓の村々を守り抜き、要塞都市の兵士たちと合流する進軍路を確保した。',
              '背教の聖騎士が待つ神殿前庭へ、いよいよ挑戦する準備が整った！',
            ],
            failureLogs: [
              '黒鎧騎士団の鉄壁の陣形に阻まれ、前衛を突き崩せなかった。',
              '負傷者が続出し、一度要塞城壁内へ後退することになった。',
              '呪いの霧で視界を奪われ、敵主力を取り逃がした。',
            ],
            ongoingLogs: [
              '灰の祈り場で呪われた黒鎧騎士団と激突しています。',
              '麓の住民を避難させながら前線を押し上げています。',
              '敵騎士団の旗手を狙って包囲を縮めています。',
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
          client: '要塞都市防衛総司令部 & 大神殿',
          location: '古代封印神殿・前庭',
          description:
            '闇の剣を携えた背教の聖騎士が、封印神殿の扉を断ち割ろうとしている！ 敗れれば邪神の呪いが都市へ溢れ出し、街は壊滅的な打撃を受ける。光の刃で救済と決着を！',
          hint: 'かつての聖騎士を打ち倒すには、曇りなき正義（光）と揺るがぬ闘志が勝る。',
          difficulty: 5,
          category: 'light',
          durationDays: 2,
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
            '封印の一部が砕かれた余波が要塞都市を襲い、街に深刻な損害が出た。',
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
        requiredTownLevel: 5,
        title: '第5章 · 蘇りし邪神と聖域の祈り',
        goalSummary:
          '3つの聖戦準備を完遂し、復活しつつある最終ボス「闇の邪神・マルドゥーク」を討伐する。',
        enemyName: '蘇りし闇の邪神・マルドゥーク',
        enemySubtitle: '永き封印から目覚め、世界に終焉の闇をもたらさんとする太古の邪神',
        prerequisites: [
          {
            scenarioKey: 'light_ch5_p1',
            scenarioChapter: 5,
            scenarioStepLabel: '最終章 連続任務 1/3',
            isBoss: false,
            title: '聖域の七灯台・聖火点火',
            client: '王都級都市・大聖堂教皇',
            location: '聖山周辺・七つの聖火台',
            description:
              '邪神マルドゥークの常闇結界を打ち破るには、王都級都市を取り巻く7つの古代聖火台すべてに聖火を灯し、光の包囲陣を展開せねばならない。',
            hint: '広範囲に散らばる聖火台を迅速に巡り、守り抜ける機動力と信仰心が鍵。',
            difficulty: 4,
            category: 'wind',
            durationDays: 2,
            weakness: 'wind',
            rewardGold: 320,
            rewardProsperity: 420,
            rewardExp: 900,
            successLogs: [
              '7つの聖火台すべてに黄金の聖火が灯り、空を覆っていた暗雲が大きく切り裂かれた！',
              '闇の眷属の妨害を振り切り、邪神の本殿を照らし出す光の柱が立ち昇った。',
              '都市の救護院と聖堂から讃美歌が響き、決戦部隊に絶大な加護がもたらされた！',
            ],
            failureLogs: [
              '最後の聖火台を灯す直前で強風と闇魔物に消され、やり直しになった。',
              '聖火を守っていた護衛が負傷し、点火完了に届かなかった。',
              '敵の伏兵に阻まれて時間を失い、帰還を余儀なくされた。',
            ],
            ongoingLogs: [
              '聖山を囲む聖火台から聖火台へと疾走で巡回しています。',
              '火種を狙う闇の翼竜を払い除け、点火を続けています。',
              '最後の聖火台へ黄金の炎を灯そうとしています。',
            ],
          },
          {
            scenarioKey: 'light_ch5_p2',
            scenarioChapter: 5,
            scenarioStepLabel: '最終章 連続任務 2/3',
            isBoss: false,
            title: '邪神の依代・闇の祭器破壊',
            client: '王立聖堂騎士団長',
            location: '封印神殿地下・虚無の祭廊',
            description:
              'マルドゥークが完全な肉体を取り戻す前に、地下の虚無の祭廊に隠された「闇の祭器」をすべて破壊し、邪神の力を弱体化させよ。',
            hint: '深い闇の誘惑や悪意に呑まれず、冷静に祭器を壊し尽くす現実的対応力か正義の力が必要。',
            difficulty: 5,
            category: 'dark',
            durationDays: 2,
            weakness: 'dark',
            rewardGold: 420,
            rewardProsperity: 560,
            rewardExp: 1150,
            successLogs: [
              '虚無の祭廊に置かれた闇の祭器をすべて砕き、邪神の完全復活を阻止した！',
              '暗黒の囁きをはね除け、最奥「奈落の神座」へ至る扉を開け放った。',
              '邪神の力が半減した今こそ、人類の勝利を掴み取る千載一遇の好機だ！',
            ],
            failureLogs: [
              '闇の祭器を守る幻魔に翻弄され、破壊しきれないまま撤退した。',
              '深淵の呪圧で負傷者が出たため、地上へ引き返した。',
              '祭廊の迷宮構造に阻まれ、奥の祭器へ届かなかった。',
            ],
            ongoingLogs: [
              '虚無の祭廊に響く邪神の囁きを振り払い、前進しています。',
              '守護する闇の使徒を討ち、祭器へ一撃を加えています。',
              '神座の扉を閉ざす最後の封印器を砕いています。',
            ],
          },
          {
            scenarioKey: 'light_ch5_p3',
            scenarioChapter: 5,
            scenarioStepLabel: '最終章 連続任務 3/3',
            isBoss: false,
            title: '大聖堂救護隊の最終結界展開',
            client: '王都級都市救護院連合',
            location: '封印神殿前・光の聖陣',
            description:
              '邪神との最終決戦で街と市民に一人の犠牲も出さぬよう、神官と救護隊が神殿前に最終防衛結界を張り切るまで、押し寄せる闇の大群から守り抜け！',
            hint: '仲間と民の命を何よりも重んじる高潔な盾の部隊が最後まで陣を守りきる。',
            difficulty: 5,
            category: 'light',
            durationDays: 2,
            weakness: 'light',
            rewardGold: 480,
            rewardProsperity: 640,
            rewardExp: 1300,
            successLogs: [
              '闇の大群を完全に防ぎきり、街と決戦場を守る揺るぎない光の結界が完成した！',
              '救護隊と騎士団の祈りがひとつになり、邪神を討つための聖剣へと光が宿った。',
              'すべての準備は整った――いざ、蘇りし闇の邪神・マルドゥークとの最終決戦へ！',
            ],
            failureLogs: [
              '闇魔物の大波に押され、結界完成の前に隊列が乱れてしまった。',
              '救護隊員を庇って負傷し、立て直しを余儀なくされた。',
              '魔力切れで結界が一時途切れ、やり直すことになった。',
            ],
            ongoingLogs: [
              '光の聖陣の外周で、湧き出る闇の軍勢を押し止めています。',
              '負傷者を救護陣へ送りつつ、一歩も引かずに盾を構えています。',
              '結界の完成を知らせる光の鐘を待ちながら戦い続けています。',
            ],
          },
        ],
        bossQuest: {
          scenarioKey: 'light_ch5_final_boss',
          scenarioChapter: 5,
          scenarioStepLabel: '最終決戦 · ラスボス',
          isBoss: true,
          isFinalBoss: true,
          bossTargetLevel: 8,
          bossTownDamage: 950,
          title: '蘇りし闇の邪神・マルドゥーク討伐',
          client: '大聖堂教皇 & 王国総本山',
          location: '封印神殿最奥・奈落の神座',
          description:
            '幾重もの闇の翼を広げ、奈落の神座に姿を現した太古の邪神・マルドゥーク！ 放置・敗北すれば街は永劫の闇に沈む。人々の祈りと光のすべてを剣に乗せ、邪神を滅ぼせ！',
          hint: '勇者一行の最高Lv.8なら92%以上の勝率を発揮。通常部隊（最大Lv.7）でも聖なる守護の力（光）と高評判育成で邪神を討てる。',
          difficulty: 5,
          category: 'light',
          durationDays: 3,
          weakness: 'light',
          rewardGold: 1200,
          rewardProsperity: 1500,
          rewardExp: 2500,
          successLogs: [
            '街中の祈りがひとつの光となって邪神を貫き、蘇りし闇の邪神・マルドゥークを完全に討滅した！！',
            '奈落の神座は清らかな光に満たされ、二度と闇の災厄が蘇らぬよう永遠の封印が施された！！',
            '暁の陽光が王都級都市の大聖堂を照らし、救済と希望の時代が幕を開けた！！',
          ],
          failureLogs: [
            '邪神の放つ深淵の滅びの波動に押し戻され、決死の突撃も一歩及ばず撤退した。',
            '邪神の呪力が地上へ溢れ、王都級都市の施設に甚大な被害が出てしまった。',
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
    badgeLabel: '諜報ルート',
    chapters: [
      {
        chapter: 2,
        requiredTownLevel: 2,
        title: '第2章 · 闇市に消えた財貨と黒幕カイン',
        goalSummary:
          '宿場町の闇取引ルートを洗い出し、背後の糸を引く密輸商会の黒幕・カインを追い詰める。',
        enemyName: '密輸商会の黒幕・カイン',
        enemySubtitle: 'ギルドの物資や禁制品を横流しし、裏組織へ資金を流す闇商人',
        prerequisites: [
          {
            scenarioKey: 'dark_ch2_p1',
            scenarioChapter: 2,
            scenarioStepLabel: '第2章 連続任務 1/2',
            isBoss: false,
            title: '宿場町・裏取引の帳簿押収',
            client: '宿場町・治安監視局',
            location: '宿場町川岸・古倉庫群',
            description:
              '最近、宿場町を通過するはずの公的物資が帳簿から消えている。深夜の古倉庫で行われる闇取引の現場を押さえ、真の送り先が記された裏帳簿を奪取せよ。',
            hint: '裏の流儀を熟知し、無駄な騒ぎを起こさず証拠を押さえられる現実的な部隊が最適。',
            difficulty: 2,
            category: 'dark',
            durationDays: 1,
            weakness: 'dark',
            rewardGold: 85,
            rewardProsperity: 110,
            rewardExp: 180,
            successLogs: [
              '護衛のならず者を無力化し、黒幕カインの署名が入った裏帳簿を丸ごと押収した！',
              '密輸品の中に、王都の有力貴族の紋章が入った武器箱があることを発見した。',
              '倉庫番の口を割らせ、カインが潜む地下酒場の位置を正確に聞き出した。',
            ],
            failureLogs: [
              '見張りに気づかれて帳簿を持ち逃げされ、空の倉庫しか押さえられなかった。',
              '闇商人の傭兵と交戦して負傷し、証拠確保に至らなかった。',
              '川岸の霧に巻かれ、積み荷ごと船で逃げられてしまった。',
            ],
            ongoingLogs: [
              '古倉庫の屋根裏から闇取引の受け渡しを監視しています。',
              '裏帳簿の保管場所を見定め、突入の時機を窺っています。',
              '逃げ出そうとする密輸団の退路を塞いでいます。',
            ],
          },
          {
            scenarioKey: 'dark_ch2_p2',
            scenarioChapter: 2,
            scenarioStepLabel: '第2章 連続任務 2/2',
            isBoss: false,
            title: '密偵の暗号書解読と連絡員確保',
            client: '王室秘密監察官',
            location: '宿場町・霧笛の酒場',
            description:
              '押収した裏帳簿には奇妙な暗号が使われていた。霧笛の酒場に出入りする暗号連絡員を確保し、貴族の関与を示す通信文を完全に解読せよ。',
            hint: '暗号のパターンを緻密に解き明かす冷静な調査眼があれば完璧だ。',
            difficulty: 2,
            category: 'water',
            durationDays: 1,
            weakness: 'water',
            rewardGold: 95,
            rewardProsperity: 120,
            rewardExp: 210,
            successLogs: [
              '連絡員を酒場の個室で取り押さえ、暗号の鍵となる「換字表」を押収した！',
              '通信文をすべて解読し、カインが「辺境の叛逆貴族」の資金役であることが判明した。',
              'カインのアジトの合言葉まで手に入れ、突入準備が整った。',
            ],
            failureLogs: [
              '連絡員に勘付かれ、換字表を飲み込まれて暗号の半分しか読めなかった。',
              '酒場での乱闘に巻き込まれ、取り押さえに失敗した。',
              '偽の暗号文を掴まされ、解析が振り出しに戻った。',
            ],
            ongoingLogs: [
              '霧笛の酒場の隅で連絡員の合図を見張っています。',
              '押収した暗号メモと街の商人名簿を照合しています。',
              '逃亡を防ぎながら密室での身柄確保を進めています。',
            ],
          },
        ],
        bossQuest: {
          scenarioKey: 'dark_ch2_boss',
          scenarioChapter: 2,
          scenarioStepLabel: '第2章 討伐目標',
          isBoss: true,
          bossTargetLevel: 3,
          bossTownDamage: 180,
          title: '密輸商会の黒幕・カイン逮捕戦',
          client: '宿場町治安局 & 秘密監察官',
          location: '地下酒場奥・密輸商会本営',
          description:
            '追い詰められた黒幕カインが雇われ暗殺者を集め、証拠隠滅のため宿場町の役所を襲撃しようとしている！ 地下本営へ踏み込み、カインを取り押さえよ。',
          hint: '闇の暗殺者を出し抜く治安・情報戦術（闇）か、電撃の制圧力が有効。',
          difficulty: 3,
          category: 'dark',
          durationDays: 2,
          weakness: 'dark',
          rewardGold: 190,
          rewardProsperity: 260,
          rewardExp: 380,
          successLogs: [
            '地下本営の隠し扉を破り、逃走を図った黒幕カインをその場で捕縛した！',
            '押収した資金と密輸品は街へ返還され、カインの証言からさらなる巨大組織が浮かび上がった。',
            '宿場町の闇市場は浄化され、王都の叛逆勢力へと繋がる糸口を手に入れた！',
          ],
          failureLogs: [
            '雇われ暗殺者の煙幕と毒刃に阻まれ、カインを逃がしてしまった。',
            'その隙に商会の別働隊が宿場町の倉庫へ放火し、街に被害が出た。',
            '罠にかかって負傷し、地下本営から撤退した。',
          ],
          ongoingLogs: [
            '地下酒場の隠し通路を制圧し、本営の奥へ踏み込んでいます。',
            'カインの護衛暗殺者たちを次々と無力化しています。',
            '裏帳簿の原本を守りながら黒幕の身柄を追い詰めています。',
          ],
        },
      },
      {
        chapter: 3,
        requiredTownLevel: 3,
        title: '第3章 · 偽造貨幣団と経済の闇',
        goalSummary:
          '交易都市の通貨信用を揺るがす偽造貨幣工場を摘発し、元締めを検挙する。',
        enemyName: '偽造貨幣団の元締め',
        enemySubtitle: '大量の偽金貨を流通させ、交易都市の経済と治安を崩壊させる黒幕',
        prerequisites: [
          {
            scenarioKey: 'dark_ch3_p1',
            scenarioChapter: 3,
            scenarioStepLabel: '第3章 連続任務 1/2',
            isBoss: false,
            title: '偽金貨流通ルートの徹底追跡',
            client: '交易都市・造幣監査官',
            location: '交易都市・両替商通り',
            description:
              '都市の市場に精巧な偽金貨が大量に出回り、商取引が混乱に陥っている。真贋を見極めながら流通元の賭場と運び屋を追い、製造工場の位置を割り出せ。',
            hint: '金銭と街の裏事情に明るく、人脈を使って真実を辿れる現実主義者が強い。',
            difficulty: 3,
            category: 'dark',
            durationDays: 1,
            weakness: 'dark',
            rewardGold: 145,
            rewardProsperity: 190,
            rewardExp: 340,
            successLogs: [
              '偽金貨の微細な鋳造傷から、下水道奥の旧鋳造場がアジトだと特定した！',
              '運び屋の証言を引き出し、元締めが雇う私兵の規模と配置を把握した。',
              '市場に出回っていた偽金貨の大部分を回収し、商店主の信頼を繋ぎ止めた。',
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
          {
            scenarioKey: 'dark_ch3_p2',
            scenarioChapter: 3,
            scenarioStepLabel: '第3章 連続任務 2/2',
            isBoss: false,
            title: '監禁された本物の金貨職人の救出',
            client: '交易都市・金属工芸組合',
            location: '街外れの廃水車小屋',
            description:
              '偽造団の元締めは、腕利きの金貨職人を拉致して極印を彫らせていたらしい。職人を無傷で救出し、叛逆貴族の刻印を偽造しようとしていた意図を聞き出せ。',
            hint: '水車小屋の複雑な構造を見抜き、人質を守りながら抜ける迅速さが要る。',
            difficulty: 3,
            category: 'wind',
            durationDays: 1,
            weakness: 'wind',
            rewardGold: 160,
            rewardProsperity: 210,
            rewardExp: 360,
            successLogs: [
              '水車小屋の屋根から音もなく突入し、監禁されていた職人を無傷で救出した！',
              '職人の証言により、叛逆貴族「レオンハルト伯爵」が軍資金を集めていることが確定した！',
              '偽造用の王室極印の半壊品も回収し、揺るがぬ物証を手に入れた。',
            ],
            failureLogs: [
              '水車小屋の警戒網に引っかかり、救出の前に職人を奥へ移されてしまった。',
              '逃走する見張りを追い切れず、負傷して引き揚げた。',
              '突入のタイミングを誤り、証拠品を持ち出せなかった。',
            ],
            ongoingLogs: [
              '廃水車小屋の回り水車の音を隠れ蓑にして接近しています。',
              '見張りの交代時刻を計り、窓からの突入を狙っています。',
              '職人が閉じ込められている地下室の鍵を解いています。',
            ],
          },
        ],
        bossQuest: {
          scenarioKey: 'dark_ch3_boss',
          scenarioChapter: 3,
          scenarioStepLabel: '第3章 討伐目標',
          isBoss: true,
          bossTargetLevel: 4,
          bossTownDamage: 360,
          title: '偽造貨幣団の元締め検挙戦',
          client: '交易都市治安評議会',
          location: '下水道最奥・旧地下鋳造所',
          description:
            '追い詰められた偽造貨幣団の元締めが、大量の偽金貨と雇兵を抱えて都市の商業組合を乗っ取ろうとしている！ 地下鋳造所を急襲し、極印ごと元締めを検挙せよ！',
          hint: '狭い地下通路で火薬や鋳造炉を使いこなす元締めには、機動力（風）と的確な制圧が刺さる。',
          difficulty: 4,
          category: 'dark',
          durationDays: 2,
          weakness: 'wind',
          rewardGold: 320,
          rewardProsperity: 440,
          rewardExp: 680,
          successLogs: [
            '地下鋳造所を完全包囲して元締めを捕縛し、すべての偽造極印と金塊を押収した！',
            '交易都市の通貨信用は完全に回復し、街の経済がかつてない勢いで回り始めた。',
            '押収した機密書簡には、レオンハルト伯爵と繋がる「近衛軍の内通者」の名が記されていた！',
          ],
          failureLogs: [
            '元締めが仕掛けた爆薬で通路が崩れ、検挙に失敗して撤退した。',
            '偽金貨の混乱が広がり、交易都市の経済と発展に痛手を受けた。',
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
        requiredTownLevel: 4,
        title: '第4章 · 近衛裏切り部隊と要塞の夜',
        goalSummary:
          '要塞都市の防衛網に紛れ込んだ叛逆貴族の私兵隊長・ゼノを無力化し、クーデターを未然に防ぐ。',
        enemyName: '近衛裏切り部隊長・ゼノ',
        enemySubtitle: 'レオンハルト伯爵に買収され、要塞都市の武器庫を狙う精鋭隊長',
        prerequisites: [
          {
            scenarioKey: 'dark_ch4_p1',
            scenarioChapter: 4,
            scenarioStepLabel: '第4章 連続任務 1/2',
            isBoss: false,
            title: '要塞内通者リストと密書の奪取',
            client: '要塞都市・特務査察官',
            location: '要塞行政区・貴族迎賓館',
            description:
              '要塞の指揮系統に何人もの内通者が紛れ込んでいる。今夜、迎賓館で行われる秘密会合に踏み込み、叛逆に加担した裏切り者リストを奪い取れ！',
            hint: '嘘や偽装を見抜き、一瞬で核心を突く緻密な探索と治安部隊の連携が鍵。',
            difficulty: 4,
            category: 'water',
            durationDays: 1,
            weakness: 'water',
            rewardGold: 230,
            rewardProsperity: 300,
            rewardExp: 540,
            successLogs: [
              '秘密会合の真っ只中に踏み込み、内通者全員の名が記された血判状を奪取した！',
              '要塞司令部の粛清が一気に行われ、裏切り部隊長・ゼノの計画が大きく狂った。',
              '密書から、ゼノが武器庫を制圧して王都進軍用の兵装を奪おうとしていることを知った！',
            ],
            failureLogs: [
              '護衛の剣士に気づかれ、会合の参加者が散り散りに逃げてしまった。',
              '書類の入った金庫を開けられず、タイムリミットで撤退した。',
              '乱闘の中で負傷者が出て、密書を取り逃がした。',
            ],
            ongoingLogs: [
              '貴族迎賓館の回廊に潜み、会合室の警備を調べています。',
              '秘密の合言葉を解析して扉の解錠を進めています。',
              '密書の原本を奪い、追手を振り切る準備をしています。',
            ],
          },
          {
            scenarioKey: 'dark_ch4_p2',
            scenarioChapter: 4,
            scenarioStepLabel: '第4章 連続任務 2/2',
            isBoss: false,
            title: '要塞中央武器庫の暗殺者排除',
            client: '要塞司令官ヘクトル',
            location: '要塞地下・中央武器庫',
            description:
              '追い詰められたゼノは武器庫の守衛を殺害し、暗殺者を潜り込ませて兵器を強奪しようとしている。要塞の武力を守るため、地下武器庫の暗殺者を一掃せよ！',
            hint: '正しき忠義を守る強固な意志と、武器庫の狭い通路を制する秩序ある戦力が光る。',
            difficulty: 4,
            category: 'light',
            durationDays: 1,
            weakness: 'light',
            rewardGold: 250,
            rewardProsperity: 330,
            rewardExp: 580,
            successLogs: [
              '武器庫に潜んでいた暗殺者部隊を完全に制圧し、すべての兵器を守り抜いた！',
              '爆破仕掛けも一つ残らず解除し、要塞都市の防衛力は揺るがぬものとなった。',
              '孤立した裏切り部隊長・ゼノが逃亡準備を始めたとの報が入り、最後の狩りが始まる！',
            ],
            failureLogs: [
              '暗殺者たちの毒煙に阻まれ、武器庫の奥まで掃討しきれなかった。',
              '守備兵との連携が乱れ、負傷して地上へ引き返した。',
              '一部の兵器箱が持ち出され、追跡をやり直す羽目になった。',
            ],
            ongoingLogs: [
              '中央武器庫の武器棚の間を警戒しながら進んでいます。',
              '天井裏に潜む暗殺者の気配を炙り出しています。',
              '爆薬が仕掛けられた弾薬庫の解除作業を行っています。',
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
          client: '要塞都市防衛総司令部',
          location: '要塞・北の鐘楼橋',
          description:
            '正体が暴かれた裏切り隊長ゼノが、私兵を率いて要塞の防衛指揮所へ決死の夜襲を仕掛けてきた！ ここで止めねば要塞都市が内側から崩壊してしまう。ゼノを打ち破り、真の黒幕への道を拓け！',
          hint: '熟練の騎士隊を相手取るには、同じ裏の戦術を制する闇の才覚か、圧倒的武力が効く。',
          difficulty: 5,
          category: 'dark',
          durationDays: 2,
          weakness: 'fire',
          rewardGold: 520,
          rewardProsperity: 720,
          rewardExp: 1200,
          successLogs: [
            '鐘楼橋の夜戦でゼノの私兵団を打ち破り、裏切り隊長ゼノを完全捕縛した！',
            'ゼノの自白と証拠品がすべて揃い、王室から「叛逆伯爵・レオンハルトの逮捕令」が下った！',
            '要塞都市は王都直轄の治安拠点となり、ついに最終決戦「伯爵邸突入」の幕が上がる！',
          ],
          failureLogs: [
            'ゼノの精鋭部隊の連携に押され、指揮所前から後退を余儀なくされた。',
            '要塞内部の戦闘で重要施設が焼き払われ、街の発展に大きな傷がついた。',
            '夜の闇に紛れた逆襲を受け、負傷して撤退した。',
          ],
          ongoingLogs: [
            '鐘楼橋の上でゼノ率いる裏切り精鋭隊と激突しています。',
            '要塞の松明を掲げ、逃走を図るゼノの退路を塞いでいます。',
            '反逆の要を断つべく、最後の白兵戦を繰り広げています。',
          ],
        },
      },
      {
        chapter: 5,
        requiredTownLevel: 5,
        title: '第5章 · 叛逆伯爵の陰謀と屋敷突入逮捕',
        goalSummary:
          '3つの包囲作戦を完遂し、私兵要塞と化したレオンハルト伯爵邸へ突入して叛逆貴族を逮捕する。',
        enemyName: '叛逆伯爵・レオンハルト逮捕戦',
        enemySubtitle: '王位転覆を企て、重武装の私兵団と魔導兵器で屋敷を固める叛逆貴族',
        prerequisites: [
          {
            scenarioKey: 'dark_ch5_p1',
            scenarioChapter: 5,
            scenarioStepLabel: '最終章 連続任務 1/3',
            isBoss: false,
            title: '伯爵私兵団・外郭監視網の無力化',
            client: '王室秘密監察総監',
            location: '伯爵領境界・鉄柵の森',
            description:
              '王都近郊のレオンハルト伯爵邸は、外郭の森一帯に無数の見張りと暗殺罠を張り巡らせている。突入部隊の進路を悟られぬよう、監視網を音もなく沈黙させよ！',
            hint: '森の闇に溶け込み、一人の逃亡者も許さず監視所を制圧する隠密の手腕が試される。',
            difficulty: 4,
            category: 'dark',
            durationDays: 2,
            weakness: 'dark',
            rewardGold: 320,
            rewardProsperity: 420,
            rewardExp: 900,
            successLogs: [
              '森中の監視哨を誰一人警報を鳴らさせず制圧し、伯爵邸への完全奇襲の条件が整った！',
              '外郭の私兵連絡路を完全に遮断し、外部からの援軍をすべて絶った。',
              '伯爵邸の裏門の隠し鍵まで手に入れ、突入計画は完璧だ。',
            ],
            failureLogs: [
              '監視兵に狼煙を上げられ、強行突破を断念して撤収した。',
              '森の毒針罠にかかって負傷者が出て、作戦が遅延した。',
              '巡回犬に嗅ぎつけられ、一時退避を強いられた。',
            ],
            ongoingLogs: [
              '鉄柵の森の暗がりを移動し、監視哨の死角を探っています。',
              '警報用の鐘と狼煙台の仕掛けを静かに取り外しています。',
              '伯爵邸の外壁へ繋がる隠密ルートを確保しています。',
            ],
          },
          {
            scenarioKey: 'dark_ch5_p2',
            scenarioChapter: 5,
            scenarioStepLabel: '最終章 連続任務 2/3',
            isBoss: false,
            title: '貴族屋敷・地下金庫の叛逆証拠確保',
            client: '王室司法評議会',
            location: '伯爵邸地下・秘密記録庫',
            description:
              '伯爵を法の下に完全に断罪するには、屋敷の地下金庫に隠された「隣国との密約書」を焼却される前に押収せねばならない。地下から潜入し、決定的な証拠を手に入れよ！',
            hint: '精巧な金庫の罠と暗号を解読し、確実に証拠を回収できる冷静な調査力が要る。',
            difficulty: 5,
            category: 'water',
            durationDays: 2,
            weakness: 'water',
            rewardGold: 420,
            rewardProsperity: 560,
            rewardExp: 1150,
            successLogs: [
              '幾重もの仕掛け金庫を破り、レオンハルト伯爵と敵国の密約書・叛逆計画図をすべて押収した！',
              '地下通路の魔導警備装置を逆利用し、屋敷内の私兵たちの連絡を混乱させた。',
              'これで言い逃れは一切不可能――残るは伯爵本人の身柄を逮捕するのみ！',
            ],
            failureLogs: [
              '金庫の防御機構が作動し、記録庫から一時撤退を強いられた。',
              '地下護衛兵との交戦で傷を負い、証拠確保が次回へ持ち越された。',
              '焼却炉の煙に巻かれ、すべての書類を回収しきれなかった。',
            ],
            ongoingLogs: [
              '地下秘密記録庫の魔導錠を慎重に解除しています。',
              '金庫内の密約書や書簡を防水袋へ収めています。',
              '地下から館の一階へ上がる隠し階段の安全を確認しています。',
            ],
          },
          {
            scenarioKey: 'dark_ch5_p3',
            scenarioChapter: 5,
            scenarioStepLabel: '最終章 連続任務 3/3',
            isBoss: false,
            title: '屋敷正門突破と逃走用秘密港の封鎖',
            client: '王都級ギルド治安局',
            location: '伯爵邸・正門＆裏崖船着き場',
            description:
              '伯爵邸への総突入を開始する！ 表からは正門の私兵防衛陣を突き崩し、裏からは伯爵が用意していた海路の逃走用船着き場を完全に封鎖せよ！',
            hint: '正門の重厚な防陣を突き破る強引な突破力と、全方位を塞ぐ展開力が求められる。',
            difficulty: 5,
            category: 'fire',
            durationDays: 2,
            weakness: 'fire',
            rewardGold: 480,
            rewardProsperity: 640,
            rewardExp: 1300,
            successLogs: [
              '正門の鉄扉を打ち破って中庭を制圧し、裏崖の逃走船もすべて押さえた！',
              '伯爵の私兵団は降伏または無力化され、レオンハルト伯爵は屋敷最奥に孤立した。',
              '王室逮捕状を掲げ、いよいよ叛逆伯爵・レオンハルト逮捕戦の決着をつける！',
            ],
            failureLogs: [
              '正門上の射撃陣と私兵の抵抗が激しく、中庭まで押し切れなかった。',
              '裏崖での戦闘が長引き、完全封鎖を完了する前に後退した。',
              '門前の罠で負傷者が出て、突入部隊の再編が必要になった。',
            ],
            ongoingLogs: [
              '伯爵邸の正門前で私兵団の防衛網を突き崩しています。',
              '裏崖の階段を下り、逃走用の小型船を接収しています。',
              '館の本館大広間へ通じる扉を完全包囲しています。',
            ],
          },
        ],
        bossQuest: {
          scenarioKey: 'dark_ch5_final_boss',
          scenarioChapter: 5,
          scenarioStepLabel: '最終決戦 · ラスボス',
          isBoss: true,
          isFinalBoss: true,
          bossTargetLevel: 8,
          bossTownDamage: 950,
          title: '叛逆伯爵・レオンハルト逮捕戦',
          client: '国王陛下 & 王室司法総監',
          location: '伯爵邸・大広間＆隠し玉座の間',
          description:
            '逃亡も証拠隠滅も絶たれた叛逆伯爵・レオンハルトが、私財で買い集めた禁忌の魔導甲冑と最精鋭親衛隊を繰り出し最後の悪あがきに出た！ 負ければこの街の功績も闇に葬られる。屋敷へ突入し、伯爵を逮捕せよ！',
          hint: '勇者一行の最高Lv.8なら92%以上の勝率を発揮。通常部隊（最大Lv.7）でも治安・諜報力（闇）と高評判育成で確実に逮捕できる。',
          difficulty: 5,
          category: 'dark',
          durationDays: 3,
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

export function getRecommendedRouteFromDevelopment(
  development: TownDevelopment,
  tieBreakSector?: DevelopmentSector | null
): ScenarioRoute {
  let maxVal = -1;
  for (const sector of ROUTE_ORDER) {
    if (development[sector] > maxVal) {
      maxVal = development[sector];
    }
  }
  if (tieBreakSector && development[tieBreakSector] === maxVal) {
    return tieBreakSector;
  }
  for (const sector of ROUTE_ORDER) {
    if (development[sector] === maxVal) {
      return sector;
    }
  }
  return 'fire';
}

export function isFinalBossCleared(
  completedKeys: string[],
  scenarioRoute: ScenarioRoute | null = null
): boolean {
  if (scenarioRoute) {
    const routeDef = SCENARIO_ROUTES[scenarioRoute];
    const finalChapter = routeDef.chapters[routeDef.chapters.length - 1];
    if (finalChapter && completedKeys.includes(finalChapter.bossQuest.scenarioKey)) {
      return true;
    }
  }
  return completedKeys.some(
    (key) => key === 'ch5_final_boss' || key.endsWith('_ch5_final_boss')
  );
}

export function buildScenarioQuest(
  tpl: ScenarioQuestTemplate,
  day: number
): Quest {
  return {
    title: tpl.title,
    client: tpl.client,
    location: tpl.location,
    description: tpl.description,
    hint: tpl.hint,
    difficulty: tpl.difficulty,
    category: tpl.category,
    durationDays: tpl.durationDays,
    weakness: tpl.weakness,
    rewardGold: tpl.rewardGold,
    rewardProsperity: tpl.rewardProsperity,
    rewardExp: tpl.rewardExp,
    isPersistent: true,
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

export interface ChapterProgressState {
  route: ScenarioRoute | null;
  routeDef: ScenarioRouteDef | null;
  currentChapterDef: ScenarioChapterDef;
  isCampaignCompleted: boolean;
  waitingForTownLevel: number | null;
  activeQuestTemplate: ScenarioQuestTemplate | null;
  completedPrereqCount: number;
  totalPrereqCount: number;
  isBossUnlocked: boolean;
  isBossDefeated: boolean;
}

export function getScenarioProgress(
  completedKeys: string[],
  townLevel: number,
  scenarioRoute: ScenarioRoute | null = null
): ChapterProgressState {
  const completedSet = new Set(completedKeys);
  const routeDef = scenarioRoute ? SCENARIO_ROUTES[scenarioRoute] : null;
  const chapters: ScenarioChapterDef[] = routeDef
    ? [CHAPTER_ONE, ...routeDef.chapters]
    : [CHAPTER_ONE];

  for (const chapter of chapters) {
    const bossDone = completedSet.has(chapter.bossQuest.scenarioKey);
    const prereqDoneCount = chapter.prerequisites.filter((p) =>
      completedSet.has(p.scenarioKey)
    ).length;

    if (!bossDone) {
      const nextPrereq =
        chapter.prerequisites.find((p) => !completedSet.has(p.scenarioKey)) ??
        null;
      const isBossUnlocked = nextPrereq === null;
      const activeQuestTemplate = isBossUnlocked
        ? chapter.bossQuest
        : nextPrereq;

      return {
        route: scenarioRoute,
        routeDef,
        currentChapterDef: chapter,
        isCampaignCompleted: false,
        waitingForTownLevel:
          townLevel < chapter.requiredTownLevel
            ? chapter.requiredTownLevel
            : null,
        activeQuestTemplate,
        completedPrereqCount: prereqDoneCount,
        totalPrereqCount: chapter.prerequisites.length,
        isBossUnlocked,
        isBossDefeated: false,
      };
    }

    if (chapter.chapter === 1 && !routeDef) {
      return {
        route: null,
        routeDef: null,
        currentChapterDef: chapter,
        isCampaignCompleted: false,
        waitingForTownLevel: 2,
        activeQuestTemplate: null,
        completedPrereqCount: chapter.prerequisites.length,
        totalPrereqCount: chapter.prerequisites.length,
        isBossUnlocked: true,
        isBossDefeated: true,
      };
    }

    const nextChapter = chapters.find(
      (c) => c.chapter === chapter.chapter + 1
    );
    if (nextChapter && townLevel < nextChapter.requiredTownLevel) {
      return {
        route: scenarioRoute,
        routeDef,
        currentChapterDef: chapter,
        isCampaignCompleted: false,
        waitingForTownLevel: nextChapter.requiredTownLevel,
        activeQuestTemplate: null,
        completedPrereqCount: chapter.prerequisites.length,
        totalPrereqCount: chapter.prerequisites.length,
        isBossUnlocked: true,
        isBossDefeated: true,
      };
    }
  }

  const finalChapter = chapters[chapters.length - 1];
  return {
    route: scenarioRoute,
    routeDef,
    currentChapterDef: finalChapter,
    isCampaignCompleted: Boolean(routeDef),
    waitingForTownLevel: null,
    activeQuestTemplate: null,
    completedPrereqCount: finalChapter.prerequisites.length,
    totalPrereqCount: finalChapter.prerequisites.length,
    isBossUnlocked: true,
    isBossDefeated: true,
  };
}

export function getTutorialTip(
  day: number,
  parties: AdventurerParty[],
  hasAnyLv2Plus: boolean,
  hasTroubleInHand: boolean,
  isBossActive: boolean
): { title: string; body: string } | null {
  if (isBossActive) {
    return {
      title: '討伐目標が出現中',
      body: '出現1日目は接近・警告段階ですが、翌日まで放置するか討伐に失敗すると街の発展度が損なわれます。単独出撃で迎撃しましょう。',
    };
  }
  if (day === 1) {
    return {
      title: '1日目 · 相性を見て依頼を渡そう',
      body: '手元のカードから依頼を選び、「割り振る」で得意気質が合う部隊に渡しましょう。街Lv.2到達時に最も伸びた分野の物語（全6ルート）へ分岐します。',
    };
  }
  if (day === 2 && hasTroubleInHand) {
    return {
      title: '2日目 · 町の厄介ごとに注意',
      body: '「町の厄介ごと」は発見日に脅威+5%、放置して翌日に悪化すると大きく脅威が膨らみます。部隊に任せるか「報酬を上乗せして他にまわす」で対処しましょう。',
    };
  }
  if (day === 3 || day === 4) {
    const anyOnMission = parties.some((p) => p.condition === 'on_mission');
    if (anyOnMission) {
      return {
        title: `${day}日目 · 遠征と日送り`,
        body: '複数日かかる依頼ではパーティーが遠征中になります。待機部隊がいなければ「次の日へ」で翌日へ進めましょう。',
      };
    }
    return {
      title: `${day}日目 · 待機余裕と生活援助`,
      body: '仕事がない日が続くと待機日数が減ります。割り振れないときはパーティー画面から「生活援助」で日数を回復できます。',
    };
  }
  if (day <= 6 || hasAnyLv2Plus) {
    if (day <= 6) {
      return {
        title: '合成のコツ（複数枚まとめ受注）',
        body: 'パーティーがLv.2以上に育ったら、1部隊に最大3枚まで依頼を合成できます。所要日数は増えず、報酬が+20%〜+45%増えます！',
      };
    }
  }
  return null;
}
