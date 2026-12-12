import { AdventurerParty, ElementType, Quest, QuestCategory } from '../types/game';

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

export const SCENARIO_CHAPTERS: ScenarioChapterDef[] = [
  {
    chapter: 1,
    requiredTownLevel: 1,
    title: '第1章 · 開拓村の窓口を軌道に乗せよ',
    goalSummary: '序盤の基本を覚え、街道を荒らす大猪を退けて宿場町へ発展させる。',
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
  },
  {
    chapter: 2,
    requiredTownLevel: 2,
    title: '第2章 · 宿場町を脅かす赤爪盗賊団',
    goalSummary: '街道を荒らす盗賊団の拠点と連絡網を絶ち、頭目バルドを討つ。',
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
      category: 'dark',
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
    goalSummary: '旧坑道の異変を突き止め、暴走する古代石巨人ガレオンを鎮める。',
    enemyName: '深淵の古代石巨人・ガレオン',
    enemySubtitle: '地鳴りと共に街の基盤を揺るがし、建造物を損壊させる巨像',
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
    goalSummary: '北嶺に巣食う黒翼の飛竜の巣を突き止め、城壁の総力で迎え撃つ。',
    enemyName: '黒翼の災竜・ヴァルガ',
    enemySubtitle: '要塞都市の上空を旋回し、城壁と防衛拠点を焼き払う暴虐の飛竜',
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
    goalSummary: '3つの前哨任務を制覇し、大陸を脅かす最終ボス「災厄の古龍・イグニヴァル」を討伐する。',
    enemyName: '災厄の古龍・イグニヴァル',
    enemySubtitle: '王都級都市さえ灰燼に帰す伝説の古龍（討伐でゲームクリア）',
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
        'ついに姿を現した伝説の古龍イグニヴァル。大器晩成の勇者一行が到達する最高峰（Lv.8）なら圧倒的優位に立てるほか、鍛え上げたLv.7精鋭でも気質を合わせれば勝機はある。放置や敗北を重ねれば王都級都市すら崩壊の危機に瀕する。ギルドのすべてを懸けて討伐せよ！',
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
];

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
  townLevel: number
): ChapterProgressState {
  const completedSet = new Set(completedKeys);

  for (const chapter of SCENARIO_CHAPTERS) {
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

    // Boss of this chapter is defeated; check if next chapter exists
    const nextChapter = SCENARIO_CHAPTERS.find(
      (c) => c.chapter === chapter.chapter + 1
    );
    if (nextChapter && townLevel < nextChapter.requiredTownLevel) {
      return {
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

  const finalChapter = SCENARIO_CHAPTERS[SCENARIO_CHAPTERS.length - 1];
  return {
    currentChapterDef: finalChapter,
    isCampaignCompleted: true,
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
      body: '明確な敵（ボス）は放置や討伐失敗で街の発展度や街Lvを下げてきます。単独出撃で迎撃しましょう。',
    };
  }
  if (day === 1) {
    return {
      title: '1日目 · 相性を見て依頼を渡そう',
      body: '手元のカードから依頼を選び、「契約パーティーに依頼する」で得意気質が合う部隊に割り振りましょう。まずは連続任務から進めるのがおすすめです。',
    };
  }
  if (day === 2 && hasTroubleInHand) {
    return {
      title: '2日目 · 町の厄介ごとに注意',
      body: 'オレンジ枠の「町の厄介ごと」は放置すると地域の脅威度が上昇します。誰かに任せるか、もみ消し費で別件へ差し替えましょう。',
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
