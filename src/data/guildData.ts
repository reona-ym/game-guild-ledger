import { AdventurerParty, ElementType } from '../types/game';

export interface TownStageInfo {
  level: number;
  title: string;
  subtitle: string;
  minProsperity: number;
  nextProsperity: number | null;
  maxQuestDifficulty: 1 | 2 | 3 | 4 | 5;
  partyCap: number;
  imagePath: string;
  unlockNote: string;
}

export const DESK_TEXTURE_PATH =
  '/src/assets/images/guild_desk_surface_1796436749584.jpg';

export const DAILY_HAND_SIZE = 8;
export const MAX_QUESTS_PER_PARTY = 3;

export function getMaxPatienceForMembers(memberCount: number): number {
  return Math.max(2, 7 - memberCount);
}

export function getGrowthMultiplierForMembers(memberCount: number): number {
  return Number((0.7 + memberCount * 0.15).toFixed(2));
}

export function getExpForNextLevel(level: number): number {
  return 120 + level * 80;
}

export function getRequiredReputationForLevel(level: number): number {
  const table: Record<number, number> = {
    1: 0,
    2: 14,
    3: 28,
    4: 44,
    5: 60,
    6: 75,
    7: 88,
    8: 95,
  };
  return table[level] ?? Math.min(95, Math.max(0, (level - 1) * 15));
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

export const TOWN_STAGES: TownStageInfo[] = [
  {
    level: 1,
    title: '辺境の開拓村',
    subtitle: '木造の小さなギルド出張所から始まる一歩',
    minProsperity: 0,
    nextProsperity: 110,
    maxQuestDifficulty: 2,
    partyCap: 2,
    imagePath: '/src/assets/images/village_stage_one_1796436751200.jpg',
    unlockNote: '★1〜★2の依頼が届く · 登録上限 2組',
  },
  {
    level: 2,
    title: '活気ある宿場町',
    subtitle: '商隊と鍛冶屋が集い、依頼の数も増え始めた',
    minProsperity: 110,
    nextProsperity: 270,
    maxQuestDifficulty: 3,
    partyCap: 3,
    imagePath: '/src/assets/images/village_stage_two_1796436749858.jpg',
    unlockNote: '★3の中級依頼が解禁 · 無料招待枠+1（上限3組）',
  },
  {
    level: 3,
    title: '交易の拠点都市',
    subtitle: '石畳の広場が賑わい、腕利きが噂を聞いて訪れる',
    minProsperity: 270,
    nextProsperity: 480,
    maxQuestDifficulty: 4,
    partyCap: 4,
    imagePath: '/src/assets/images/village_stage_two_1796436749858.jpg',
    unlockNote: '★4の上級依頼が解禁 · 無料招待枠+1（上限4組）',
  },
  {
    level: 4,
    title: '城壁の要塞都市',
    subtitle: '魔物討伐の要衝として王国からも注目される街',
    minProsperity: 480,
    nextProsperity: 750,
    maxQuestDifficulty: 5,
    partyCap: 5,
    imagePath: '/src/assets/images/village_stage_three_1796436750354.jpg',
    unlockNote: '★5の難関依頼が解禁 · 無料招待枠+1（上限5組）',
  },
  {
    level: 5,
    title: '王都級ギルド都市',
    subtitle: '数多の英雄が集う、大陸随一の冒険者ギルド',
    minProsperity: 750,
    nextProsperity: null,
    maxQuestDifficulty: 5,
    partyCap: 6,
    imagePath: '/src/assets/images/village_stage_three_1796436750354.jpg',
    unlockNote: '街の発展目標達成 · 無料招待枠+1（上限6組）',
  },
];

export const ELEMENT_INFO: Record<
  ElementType,
  {
    label: string;
    specialty: string;
    colorHex: string;
  }
> = {
  fire: {
    label: '大胆・せっかち',
    specialty: '先手を打つ突撃や速攻の掃討に向く',
  colorHex: '#C2410C',
  },
  water: {
    label: '冷静・慎重',
    specialty: '罠の見極めや状況変化への対応に向く',
    colorHex: '#0369A1',
  },
  wind: {
    label: '自由・気まぐれ',
    specialty: '高所や広域索敵など柔軟な現場に向く',
    colorHex: '#15803D',
  },
  earth: {
    label: '堅実・頑固',
    specialty: '腰を据えた防衛戦や難所の踏破に向く',
    colorHex: '#A16207',
  },
  light: {
    label: '正義感・生真面目',
    specialty: '住民保護や手順遵守・浄化任務に向く',
    colorHex: '#6D28D9',
  },
  dark: {
    label: '現実主義・ドライ',
    specialty: '裏事情の絡む仕事や合理的な対処に向く',
    colorHex: '#4F46E5',
  },
};

export interface QuestTemplate {
  title: string;
  client: string;
  location: string;
  description: string;
  hint: string;
  difficulty: 1 | 2 | 3 | 4 | 5;
  durationDays: number;
  weakness: ElementType;
  rewardGold: number;
  rewardProsperity: number;
  rewardExp: number;
  successLogs: [string, string, string];
  failureLogs: [string, string, string];
  ongoingLogs: [string, string, string];
}

export const QUEST_POOL: QuestTemplate[] = [
  // ★1 Quests (Always 1 day)
  {
    title: '薬草園を荒らす蔓魔物の駆除',
    client: '薬師マーサ',
    location: '村外れの薬草畑',
    description: '昨夜から絡みつく蔓の魔物が畑を占拠しています。根が張る前に焼き払ってほしい。',
    hint: '広がる前に迷わず踏み込む大胆さが必要',
    difficulty: 1,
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
    title: '炭焼き小屋のボヤ鎮火と警戒',
    client: '木こりバルド',
    location: '東の森の作業場',
    description: '小規模な火の精霊が棲み着き、山火事の恐れがあります。慌てず鎮めてください。',
    hint: '火元を見極めて手順通りに鎮める冷静さが要る',
    difficulty: 1,
    durationDays: 1,
    weakness: 'water',
    rewardGold: 45,
    rewardProsperity: 22,
    rewardExp: 35,
    successLogs: [
      '風向きと延焼経路を冷静に読み、水路を引いて火の精霊を鮮やかに鎮めた。',
      '慌てず炭窯の空気口を塞ぎ、森へ燃え移る前に火種をすべて消し止めた。',
      '慎重な見回りで隠れた残り火まで処理し、作業場は無傷のまま引き渡された。',
    ],
    failureLogs: [
      '精霊の飛び火を見落とし、消し止めるつもりが逆に火勢を煽ってしまった。',
      '現場の熱気に判断を誤り、熱傷を負って作業を中断することになった。',
      '水桶の段取りが間に合わず、小屋の屋根を焦がしたまま撤退した。',
    ],
    ongoingLogs: [
      '小屋の周囲に防火帯を掘りながら、残る火の精霊の動向を観察している。',
      '鎮火後の再燃を防ぐため、交代で夜間の見張りと冷却作業を続けている。',
      '森の沢から水を引く導線を確保し、明日の完全鎮圧に向けて準備中。',
    ],
  },
  {
    title: '牧場を脅かす野鳥型魔物の追い払い',
    client: '牧場主レナ',
    location: '北の丘陵地',
    description: '空から羊を狙う大型の怪鳥が居着いています。決まった動きをせず厄介です。',
    hint: '風を読んで動き回る気まぐれなフットワークが合う',
    difficulty: 1,
    durationDays: 1,
    weakness: 'wind',
    rewardGold: 40,
    rewardProsperity: 20,
    rewardExp: 35,
    successLogs: [
      '丘の気流を自在に乗りこなし、死角からの牽制射撃で怪鳥の群れを追い払った。',
      '型に嵌らない陽動で怪鳥を森から引き離し、牧場に穏やかな午後を取り戻した。',
      '風の音に紛れて巣を見つけ出し、親鳥ごと遠くの山へ飛び去らせた。',
    ],
    failureLogs: [
      '急降下する怪鳥の速度に対応しきれず、荷物を荒らされて撤収した。',
      '突風に足元を掬われ、追撃できずに見失ってしまった。',
      '羊を守ろうと散開しすぎた結果、連携が崩れて引き返した。',
    ],
    ongoingLogs: [
      '丘陵の風向きを追いながら、怪鳥の新たな営巣地を探して移動している。',
      '牧場周辺に囮を仕掛け、群れが降りてくるタイミングを気長に待っている。',
      '数羽を追い払ったものの、残る大鳥を山際まで押し返す作業を継続中。',
    ],
  },
  {
    title: '街道の荷馬車護衛と落石除去',
    client: '行商人トマス',
    location: '南の切り通し',
    description: '岩の亀裂に小鬼が潜んでおり、荷車を通すための護衛と道整備を頼みます。',
    hint: '重たい岩を退けつつ守りを固める堅実さが頼り',
    difficulty: 1,
    durationDays: 1,
    weakness: 'earth',
    rewardGold: 50,
    rewardProsperity: 24,
    rewardExp: 35,
    successLogs: [
      '大岩を一つずつ着実に脇へ退け、飛び出した小鬼も盾で押し返して道を開通させた。',
      '荷馬車の周囲を鉄壁の陣形で固め、一歩も崩さず切り通しを通過しきった。',
      '崩れやすい斜面を杭で補強した上で小鬼の巣穴を塞ぎ、荷主を安心させた。',
    ],
    failureLogs: [
      '小鬼の投石に盾が間に合わず、荷車の車輪を傷めて引き返す羽目になった。',
      '落石の重さに手こずる間に背後を突かれ、負傷者を出して撤退した。',
      '道の補修が日没までに終わらず、商隊ごと村へ逆戻りした。',
    ],
    ongoingLogs: [
      '切り通しの大岩を砕く作業を進めつつ、小鬼の奇襲に備えて野営している。',
      '荷馬車を安全な窪地へ退避させ、街道の足場を固める作業を継続中。',
      '小鬼の斥候を退けながら、残る落石区間の安全確認を続けている。',
    ],
  },
  {
    title: '古い礼拝堂の夜光虫と幽霊騒ぎ',
    client: '神官セシル',
    location: '村の旧礼拝堂',
    description: '地下室から不気味な呻き声が聞こえます。礼を尽くして鎮魂してください。',
    hint: '祈りと手順を疎かにしない生真面目さが通じる',
    difficulty: 1,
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
    title: '密輸業者の隠し倉庫見張りと回収',
    client: '自警団長ロイド',
    location: '川沿いの廃倉庫',
    description: '盗品が隠されているらしい倉庫の中身を、騒ぎ立てずに回収してほしい。',
    hint: '情に流されず淡々と仕事を片付ける現実主義者が向く',
    difficulty: 1,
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

  // ★2 Quests (Includes 1-day and 2-day high-reward quests!)
  {
    title: '北西氷結洞の長期採氷と魔物駆除',
    client: '保存庫管理人ガイル',
    location: '北西の氷結洞',
    description: '夏に備えた氷の切り出し護衛です。2日がかりになりますが報酬は弾みます。',
    hint: '冷え切る洞窟でも勢いを保てる大胆さ・熱意が向く',
    difficulty: 2,
    durationDays: 2,
    weakness: 'fire',
    rewardGold: 135,
    rewardProsperity: 56,
    rewardExp: 90,
    successLogs: [
      '二日間の泊まり込みで氷スライムを寄せ付けず、良質な氷塊を荷車二台分確保した。',
      '焚き火を絶やさず洞内の冷気を押し返し、予定以上の採氷を無傷でやり遂げた。',
      '果敢な先行掃討のおかげで職人たちが安全に作業でき、過去最高の出来となった。',
    ],
    failureLogs: [
      '二日目の吹雪と氷スライムの増援に阻まれ、荷を捨てて命からがら下山した。',
      '防寒と火種の管理に失敗し、凍傷者を出して作業半ばで撤収した。',
      '奥の氷壁が崩落しかけ、採掘を断念して帰還することになった。',
    ],
    ongoingLogs: [
      '1日目の駆除を終えて洞窟入口に設営。明日の本採掘に向けて火種を守っている。',
      '氷結洞の奥で群れを牽制しながら、職人の採氷作業を順調に護衛している。',
      '半分の氷塊を切り出し終え、明朝の搬出に備えて荷車の点検を行っている。',
    ],
  },
  {
    title: '硫黄泉に現れた溶岩トカゲの退治',
    client: '湯治宿の女将',
    location: '赤岩の温泉谷',
    description: '熱い体液を撒き散らす魔獣が湯元に棲みつきました。火傷対策が必須です。',
    hint: '熱気に飲まれず間合いを測る冷静・慎重な立ち回りが要る',
    difficulty: 2,
    durationDays: 1,
    weakness: 'water',
    rewardGold: 80,
    rewardProsperity: 36,
    rewardExp: 55,
    successLogs: [
      '噴き出す湯煙を逆手に取り、冷却の術と冷静な包囲でトカゲを無力化した。',
      '相手の突進を水溜まりへ誘導して勢いを殺し、宿の建物を傷つけず討伐した。',
      '慎重な観察で巣穴の抜け道をすべて塞ぎ、一匹残らず仕留めきった。',
    ],
    failureLogs: [
      '熱い体液を浴びて態勢を崩し、湯元から追い返されてしまった。',
      '蒸気で視界を奪われた隙に噛みつかれ、治療のため撤退した。',
      '群れの数を読み誤り、挟み撃ちを避けるため退くしかなかった。',
    ],
    ongoingLogs: [
      '温泉谷の湯温を測りつつ、溶岩トカゲが休息する時間帯を見極めている。',
      '源泉付近に冷却用の水路を引き、決戦の足場を整えている。',
      '群れのうち数頭を追い出し、残る大型個体の巣穴を絞り込んでいる。',
    ],
  },
  {
    title: '霧深い湿地の地図作成と迷子捜索',
    client: '村長ホレス',
    location: '霧深い湿地',
    description: '2日間かけて湿地の安全路を調べつつ、行方不明の薬草採りを探してください。',
    hint: '風の匂いを頼りに歩ける自由・気まぐれな感性が活きる',
    difficulty: 2,
    durationDays: 2,
    weakness: 'wind',
    rewardGold: 130,
    rewardProsperity: 60,
    rewardExp: 90,
    successLogs: [
      '霧の切れ目を直感で辿って行方不明者を保護し、立派な湿地地図まで持ち帰った。',
      '足場の悪い沼地を軽やかに渡りきり、二日目夕方に無事全員で村へ戻った。',
      '魔物の縄張りを巧みに避ける裏道を発見し、村長から惜しみない賛辞を得た。',
    ],
    failureLogs: [
      '濃い霧の中で方向を見失い、体力を消耗して捜索を打ち切った。',
      '沼に足を取られて装備を傷め、救助どころか自力で戻るのが精一杯だった。',
      '瘴気に当てられて体調を崩し、二日目の調査を断念した。',
    ],
    ongoingLogs: [
      '高台の木の上に簡易陣地を作り、湿地の風向きと霧の薄れる時刻を記録中。',
      '薬草採りの足跡を発見し、湿地の北東側へ向かって追跡を続けている。',
      '危険な毒沼を迂回するルートを半分描き上げ、明日の合流点を目指している。',
    ],
  },
  {
    title: '鉄鉱脈を塞ぐ甲殻獣の駆除',
    client: '鍛冶親方ドラン',
    location: '南西の試掘坑',
    description: '硬い甲羅を持つ魔物が坑道を塞いでいます。正面から押し切る力が必要です。',
    hint: '狭い坑道で一歩も引かない堅実・頑固な粘りが強みになる',
    difficulty: 2,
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
    title: '月影の森の巡礼路護衛（二日行程）',
    client: '修道院長アン',
    location: '西の巡礼街道',
    description: '隣村へ向かう巡礼団を往復2日間護衛してください。道中の礼儀も重んじられます。',
    hint: '長旅でも規律を乱さない正義感・生真面目さが信頼される',
    difficulty: 2,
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
    title: '闇市に流れた偽造ギルド証の回収',
    client: '商業組合書記',
    location: '廃坑道裏の取引場',
    description: '偽造証を扱うブローカーと接触し、原版ごと回収してください。綺麗事では済みません。',
    hint: '脅しにも泣き落としにも動じない現実主義・ドライさが必要',
    difficulty: 2,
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

  // ★3 Quests
  {
    title: '古戦場に蘇った腐敗樹精の討伐',
    client: '領主代理カレン',
    location: '嘆きの古戦場',
    description: '枯木が魔力を帯びて暴走しています。周囲へ広がる前に核を砕いてください。',
    hint: '躊躇なく切り込んで芯を焼く大胆さが鍵になる',
    difficulty: 3,
    durationDays: 1,
    weakness: 'fire',
    rewardGold: 120,
    rewardProsperity: 52,
    rewardExp: 80,
    successLogs: [
      '枝の鞭を潜り抜けて幹の奥へ飛び込み、腐敗の核を一閃で焼き落とした。',
      '周囲の雑木を素早く刈り払って延焼を防ぎつつ、大樹精を見事に討伐した。',
      '苛烈な攻めで再生の余地を与えず、古戦場に静けさを取り戻した。',
    ],
    failureLogs: [
      '無数の根に包囲され、火を放つ余裕もないまま突破口から撤退した。',
      '胞子を吸い込んで動きが鈍り、強打を受けて引き返すことになった。',
      '再生力に押し切られ、時間切れで古戦場から退避した。',
    ],
    ongoingLogs: [
      '古戦場の周囲に防火溝を掘り、大樹精の根の広がりを食い止めている。',
      '従属する小木魔物を掃討し、中心に居座る腐敗樹精へ迫っている。',
      '弱点の核が露出する昼間を狙い、野営地から攻撃準備を進めている。',
    ],
  },
  {
    title: '焦土の荒野・砂蠍群巣の長期掃討',
    client: '商隊護衛長',
    location: '焦土の荒野',
    description: '2日間かけて荒野の取引路沿いに点在する熱砂サソリの巣穴をすべて潰してください。',
    hint: '熱砂の中で水と体力を管理できる冷静・慎重な部隊が向く',
    difficulty: 3,
    durationDays: 2,
    weakness: 'water',
    rewardGold: 220,
    rewardProsperity: 90,
    rewardExp: 135,
    successLogs: [
      '水分補給と冷却術を徹底し、二日間で大小7つの巣穴を完璧に封鎖した。',
      '砂中の振動を冷静に聞き分けて奇襲をすべて捌き、商隊の安全路を確立した。',
      '焦土の暑さにも一切焦らず、女王サソリまで確実に仕留めきった。',
    ],
    failureLogs: [
      '日中の熱波と砂嵐に体力を奪われ、毒針を食らって急ぎ撤退した。',
      '水袋を破損する不運が重なり、二日目の掃討を諦めて帰還した。',
      '地中の巣穴が想像以上に深く、崩落に巻き込まれて引き返した。',
    ],
    ongoingLogs: [
      '東側の巣穴3つを潰し、涼しい岩陰で夜を明かして明日の西部掃討に備えている。',
      '熱砂の毒に対処しながら、女王サソリの巣へ向けて慎重に掘り進めている。',
      '商隊の荷物置き場を守りつつ、残るサソリの逃げ道を一つずつ塞いでいる。',
    ],
  },
  {
    title: '断崖を翔けるワイバーン幼体の撃退',
    client: '見張り塔の隊長',
    location: '鷹の巣断崖',
    description: '数頭のワイバーンが街道を見下ろしています。風を読み、翼を封じる必要があります。',
    hint: '断崖の突風を苦にしない自由な機動力が必要',
    difficulty: 3,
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
    title: '大河の古橋防衛とロックゴーレム戦',
    client: '土木ギルド長',
    location: '大河の古橋',
    description: '橋の補修が終わるまでの2日間、古代の石像から橋脚を守り抜いてください。',
    hint: '動じず持ち場を守り抜く堅実・頑固さが勝敗を分ける',
    difficulty: 3,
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
    title: '旧貴族の地下墓所・死霊騎士の鎮魂',
    client: '大聖堂の使者',
    location: '旧貴族の地下墓所',
    description: '封印が緩み、闇の眷属が溢れ出しています。奥の祭壇を清めてください。',
    hint: '邪気に屈しない強い正義感・生真面目さが切り札になる',
    difficulty: 3,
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
    title: '領主間の密書奪還と証拠隠滅',
    client: '匿名依頼人',
    location: '国境の関所裏',
    description: '盗賊団に渡った厄介な密書を取り戻し、取引記録を抹消してください。',
    hint: '余計な詮索をせず条件通りに動く現実主義・ドライさが不可欠',
    difficulty: 3,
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

  // ★4 Quests
  {
    title: '白銀の氷河洞・霜巨人の拠点突破',
    client: '北方観測隊',
    location: '白銀の氷河洞',
    description: '異常寒波の原因である霜巨人が確認されました。凍傷に耐えうる突破力が必要です。',
    hint: '極寒に怯まず懐へ飛び込む大胆・せっかちな攻めが刺さる',
    difficulty: 4,
    durationDays: 1,
    weakness: 'fire',
    rewardGold: 185,
    rewardProsperity: 78,
    rewardExp: 115,
    successLogs: [
      '吹雪を突き抜けて巨人の足元へ肉薄し、熱量のある連撃で氷の王座を砕いた。',
      '迷いのない猛攻で巨人の氷杖を叩き折り、異常寒波をぴたりと止めた。',
      '圧倒的な勢いに霜巨人が怯んだ隙を逃さず、一気呵成に決着をつけた。',
    ],
    failureLogs: [
      '巨人の氷結ブレスに防具が凍りつき、命からがら麓へ撤退した。',
      '吹雪の中で踏み込みすぎ、氷柱の崩落を受けて負傷した。',
      '巨人の怪力に押し返され、拠点の入口から先へ進めなかった。',
    ],
    ongoingLogs: [
      '氷河洞の中腹に野営地を築き、霜巨人の巡回間隔を見極めている。',
      '前哨の氷狼を片付け、本拠地の大広間へ突入する準備を進めている。',
      '寒波の源となる氷柱の配置を把握し、決戦の火種を温めている。',
    ],
  },
  {
    title: '古代溶鉱遺跡の長距離調査とキマイラ戦',
    client: '武器商組合',
    location: '古代の溶鉱遺跡',
    description: '2日間にわたり遺跡の希少金属を守りつつ、棲み着いた炎獄キマイラを排除してください。',
    hint: '灼熱の中で判断を誤らない冷静・慎重さが生き残る条件',
    difficulty: 4,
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
      '溶鉱遺跡の第一炉を冷却し終え、希少金属の積荷を安全な部屋へ集積中。',
      'キマイラの縄張りを見極めながら、遺跡制御室の弁を操作している。',
      '二日目の決戦に向け、水脈から引いた冷却水で防護布を浸している。',
    ],
  },
  {
    title: '風鳴りの尖塔・嵐鷲の王討伐',
    client: '飛空郵便協会',
    location: '風鳴りの尖塔',
    description: '輸送路を妨害する巨大な嵐の魔鳥を撃墜してください。暴風域での戦闘になります。',
    hint: '荒れ狂う風さえ遊び場にする自由な身のこなしが活きる',
    difficulty: 4,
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
    title: '黒鉄渓谷・重甲ベヒモス防衛線（3日作戦）',
    client: '城塞司令官',
    location: '黒鉄の渓谷',
    description: '援軍到着までの3日間、渓谷の防衛線を維持して重甲ベヒモスを足止めしてください。',
    hint: '3日間微動だにしない堅実・頑固な精神力が求められる',
    difficulty: 4,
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
    title: '沈黙の古代神殿・深淵の怨霊王',
    client: '王国調査団',
    location: '沈黙の古代神殿',
    description: '闇の霧が街へ流れ込みつつあります。神殿最奥の怨霊王を討ち滅ぼしてください。',
    hint: '誘惑や恐怖に屈しない正義感・生真面目さが道を開く',
    difficulty: 4,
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
    title: '貴族派閥の私兵団武装解除と密約確保',
    client: '王都監察官',
    location: '辺境伯の別邸',
    description: '反乱を企む貴族の別邸へ潜入し、私兵団の指揮官と密約書を押さえてください。',
    hint: '名声より実利と確実性を選ぶ現実主義・ドライさが不可欠',
    difficulty: 4,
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

  // ★5 Quests
  {
    title: '極北の氷竜ヴェルグリンドの撃退',
    client: '王国評議会',
    location: '氷冠の山頂',
    description: '街全域を凍てつかせる古の氷竜が飛来しました。全ギルドの命運を懸けた決戦です。',
    hint: '古竜の威圧にも萎縮しない無鉄砲なほどの大胆さが活路を開く',
    difficulty: 5,
    durationDays: 2,
    weakness: 'fire',
    rewardGold: 520,
    rewardProsperity: 210,
    rewardExp: 270,
    successLogs: [
      '氷竜の吹雪を真正面から突き破り、逆鱗を灼熱の一撃で貫いて山頂から退散させた。',
      '二日間の死闘の末、度胸満点の肉薄戦術が実を結び、古竜の翼を折って勝利した。',
      '山頂に轟く咆哮にも一歩も怯まず、都市を凍滅の危機から救い出した。',
    ],
    failureLogs: [
      '氷竜の絶対零度に装備を砕かれ、山頂から滑落しながら撤退した。',
      '一撃の重さに前衛が耐えきれず、瀕死で麓へ逃げ戻った。',
      '猛吹雪と竜威に阻まれ、竜の鱗へ傷をつけることすら叶わなかった。',
    ],
    ongoingLogs: [
      '氷冠の中腹で火を絶やさず待機し、氷竜が山頂へ降り立つ瞬間を狙っている。',
      '竜の氷壁を一部溶かして足場を作り、明日の決戦へ体力を温存している。',
      '初日の小競り合いで竜のブレス間隔を見切り、最終突撃の準備を整えた。',
    ],
  },
  {
    title: '紅蓮大火山・炎帝イフリートの鎮圧',
    client: '王立魔導院',
    location: '紅蓮大火山',
    description: '大噴火を引き起こそうとする上位精霊を鎮圧してください。焦りは即座に破滅へ直結します。',
    hint: '業火のただ中でも脈拍一つ乱さない冷静・慎重さが命綱',
    difficulty: 5,
    durationDays: 2,
    weakness: 'water',
    rewardGold: 540,
    rewardProsperity: 215,
    rewardExp: 275,
    successLogs: [
      '二日かけて火口周辺の霊脈を一つずつ冷却し、炎帝の力を削いだ上で完璧に封印した。',
      'マグマの噴出予兆を冷静に読み切り、一人の犠牲も出さず上位精霊を鎮めた。',
      '緻密な陣形移動で業火をやり過ごし、魔導院の封印具を的確に打ち込んだ。',
    ],
    failureLogs: [
      '火山弾の雨と熱風に退路を断たれ、全身に火傷を負って撤収した。',
      '封印手順の一瞬の遅れから爆発に巻き込まれ、任務は失敗に終わった。',
      '二日目の噴火予兆に呑まれ、命を優先して下山するしかなかった。',
    ],
    ongoingLogs: [
      '火口壁の冷却陣を二箇所完成させ、炎帝の活動が弱まる深夜を待っている。',
      '噴き上がる溶岩を避けながら、魔導院から預かった封印柱を設置中。',
      '冷静な観察により精霊の核の位置を特定。明朝に封印儀式を決行する。',
    ],
  },
  {
    title: '天空の浮島・災厄の嵐竜テンペスト',
    client: '都市連合議長',
    location: '天空の浮島跡',
    description: '巨大な竜巻を纏う空の覇者が接近中です。既成概念に囚われない空戦が求められます。',
    hint: '常識外の戦場で自在に舞える自由・気まぐれな発想が要',
    difficulty: 5,
    durationDays: 1,
    weakness: 'wind',
    rewardGold: 320,
    rewardProsperity: 130,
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
  {
    title: '大坑道最深部・千年アダマン巨兵',
    client: 'ドワーフ長老会',
    location: '大坑道最深部',
    description: '暴走した古代の守護巨兵が都市基盤を脅かしています。揺るがぬ防壁で立ち向かえ。',
    hint: '千年の重みに耐え抜く堅実・頑固な意志が唯一の武器になる',
    difficulty: 5,
    durationDays: 2,
    weakness: 'earth',
    rewardGold: 560,
    rewardProsperity: 225,
    rewardExp: 280,
    successLogs: [
      '二日間に及ぶ正面からの押し合いの末、巨兵の関節部へ楔を打ち込み完全に停止させた。',
      'ドワーフの坑道壁を背負って一歩も引かず、都市基盤を無傷で守り切った。',
      '愚直なまでの反復攻撃でアダマンタイトの装甲を貫き、長老会を驚嘆させた。',
    ],
    failureLogs: [
      '巨兵の鉄槌に盾ごと吹き飛ばされ、深部からの撤退を余儀なくされた。',
      '坑道が崩落を始め、生き埋めを避けるために引き返すしかなかった。',
      '装甲に全く歯が立たず、体力を消耗して帰還した。',
    ],
    ongoingLogs: [
      '最深部の前室に鉄杭の防衛線を張り、巨兵の進軍速度を鈍らせている。',
      'ドワーフ工兵と協力し、アダマン装甲を砕くための大楔を運び込んでいる。',
      '初日の打撃で右脚の駆動を鈍らせた。明日、動力炉への決定打を狙う。',
    ],
  },
  {
    title: '星落ちの祭壇・漆黒の魔王片鱗',
    client: '国王直轄騎士団',
    location: '星落ちの祭壇',
    description: '世界の理を歪める闇の化身が顕現しました。光の加護を信じる精鋭に全てを託します。',
    hint: '邪悪を前にしても曲がらない正義感・生真面目さが奇跡を起こす',
    difficulty: 5,
    durationDays: 1,
    weakness: 'light',
    rewardGold: 350,
    rewardProsperity: 145,
    rewardExp: 195,
    successLogs: [
      '闇に飲まれかけた仲間の手を離さず、真っ直ぐな信念の輝きで魔王の片鱗を打ち砕いた。',
      '騎士団の規律を体現したかのような寸分違わぬ連携で、星落ちの祭壇を浄化した。',
      '絶望的な闇を前に一歩も退かず、夜明けの光とともに災厄を消滅させた。',
    ],
    failureLogs: [
      '虚無の波動に心を折られかけ、祭壇の階段から引きずり下ろされるように撤退した。',
      '闇の障壁を破れず、重傷者を抱えて王都騎士団の陣へ退いた。',
      'あまりに巨大な魔力差に押し潰され、命からがら生還した。',
    ],
    ongoingLogs: [
      '祭壇の外周に聖なる篝火を灯し、闇の侵食を食い止めている。',
      '騎士団の生き残りを保護しながら、魔王片鱗の結界の弱点を調べている。',
      '祈りを捧げて精神を整え、最奥の祭壇へ踏み込む準備を終えた。',
    ],
  },
  {
    title: '禁呪取引組織の本拠地壊滅（3日潜入）',
    client: '王立情報局',
    location: '地下運河の隠し砦',
    description: '3日間かけて地下運河の闇組織へ潜入し、禁呪の核と首謀者を同時に確保してください。',
    hint: '敵の言葉に一瞬も情を動かされない現実主義・ドライさが必須',
    difficulty: 5,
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

export function createStarterParties(): AdventurerParty[] {
  // Always start with 2 distinct-element parties with contrasting member counts/backstories
  const pool = [...PARTY_TEMPLATES];
  const firstIdx = Math.floor(Math.random() * 2);
  const first = pool[firstIdx === 0 ? 0 : 3]; // 5-member Fire or 4-member Earth
  const secondCandidates = pool.filter(
    (p) => p.element !== first.element && p.memberCount !== first.memberCount
  );
  const second =
    secondCandidates[Math.floor(Math.random() * secondCandidates.length)] ??
    pool[1];

  return [first, second].map((tpl, idx) => {
    const maxPatience = getMaxPatienceForMembers(tpl.memberCount);
    return {
      id: `party-starter-${idx + 1}`,
      name: tpl.name,
      classTitle: tpl.classTitle,
      originTag: tpl.originTag,
      membersNote: tpl.membersNote,
      backstory: tpl.backstory,
      memberCount: tpl.memberCount,
      level: 1,
      exp: 0,
      nextExp: getExpForNextLevel(1),
      requiredReputation: getRequiredReputationForLevel(1),
      element: tpl.element,
      emblemId: tpl.emblemId,
      trait: tpl.trait,
      condition: 'ready',
      recoveryDays: 0,
      activeMission: null,
      patienceDays: maxPatience,
      maxPatienceDays: maxPatience,
      completedQuests: 0,
    };
  });
}
