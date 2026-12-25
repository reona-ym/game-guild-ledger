import { inferPartyArchetype } from './archetypeData';
import { createMembersForParty } from './equipmentData';
import {
  getExpForNextLevel,
  getRequiredReputationForLevel,
} from './guildData';
import {
  AdventurerParty,
  ElementType,
  HeroRecruitState,
  Quest,
  ScoutCandidate,
} from '../types/game';

export const HERO_RECRUIT_MIN_REPUTATION = 50;
export const HERO_RECRUIT_SPAWN_CHANCE = 0.2;
export const HERO_RECRUIT_COOLDOWN_WEEKS = 4;
export const HERO_RECRUIT_AVAILABLE_WEEKS = 4;

export function createInitialHeroRecruitState(): HeroRecruitState {
  return {
    phase: 'idle',
    questStage: 0,
    availableFromDay: null,
    availableUntilDay: null,
    nextEligibleWeek: null,
    candidate: null,
  };
}

interface HeroCandidateTemplate {
  name: string;
  classTitle: string;
  originTag: string;
  membersNote: string;
  backstory: string;
  element: ElementType;
  emblemId: number;
  trait: string;
  leaderNames: { male: string; female: string };
  companionNames: [string, string, string];
}

const HERO_CANDIDATE_TEMPLATES: HeroCandidateTemplate[] = [
  {
    name: '蒼穹の誓い隊',
    classTitle: '勇者候補・均衡小隊',
    originTag: '次代の勇者候補（大器晩成）',
    membersNote: '見習い勇者1・盾騎士1・風術師1・修道士1',
    backstory:
      '先の勇者一行の噂を聞き、辺境の守護を志して名乗りを上げた新たな4人組。まだ駆け出しのLv.1だが、鍛え上げれば他部隊を超えるLv.8へ至る資質を秘めている。',
    element: 'light',
    emblemId: 4,
    trait: '大器晩成型 · 唯一Lv.8へ到達可能（不在4週後・評判50以上で再招集の噂）',
    leaderNames: {
      male: 'レオン（勇者候補）',
      female: 'セラ（勇者候補）',
    },
    companionNames: ['ガルド', 'リーネ', 'テオ'],
  },
  {
    name: '星灯りの旅団',
    classTitle: '勇者候補・均衡小隊',
    originTag: '次代の勇者候補（大器晩成）',
    membersNote: '見習い勇者1・槍兵1・精霊術師1・治癒師1',
    backstory:
      '街道の危急を救う試練を経て、このギルドの門を叩いた別の勇者候補たち。経験は浅いものの確かな素質を持ち、長期育成によって唯一Lv.8の領域へ届く。',
    element: 'light',
    emblemId: 4,
    trait: '大器晩成型 · 唯一Lv.8へ到達可能（不在4週後・評判50以上で再招集の噂）',
    leaderNames: {
      male: 'カイル（勇者候補）',
      female: 'ノア（勇者候補）',
    },
    companionNames: ['バルド', 'イリス', 'ユリウス'],
  },
  {
    name: '黎明の剣契',
    classTitle: '勇者候補・均衡小隊',
    originTag: '次代の勇者候補（大器晩成）',
    membersNote: '見習い勇者1・重装剣士1・魔導士1・神官1',
    backstory:
      '辺境に響くギルドの評判を頼りに集った新たな勇者候補の一行。前の勇者たちとは異なる歩みから出発し、Lv.1から再び伝説を目指す。',
    element: 'light',
    emblemId: 4,
    trait: '大器晩成型 · 唯一Lv.8へ到達可能（不在4週後・評判50以上で再招集の噂）',
    leaderNames: {
      male: 'アレン（勇者候補）',
      female: 'フィオナ（勇者候補）',
    },
    companionNames: ['ダリウス', 'エマ', 'クレア'],
  },
];

export function buildHeroRecruitCandidate(
  existingParties: AdventurerParty[],
  lastHeroName?: string
): ScoutCandidate {
  const existingNames = new Set(existingParties.map((p) => p.name));
  let pool = HERO_CANDIDATE_TEMPLATES.filter(
    (tpl) => !existingNames.has(tpl.name) && tpl.name !== lastHeroName
  );
  if (pool.length === 0) {
    pool = HERO_CANDIDATE_TEMPLATES.filter((tpl) => !existingNames.has(tpl.name));
  }
  if (pool.length === 0) {
    pool = HERO_CANDIDATE_TEMPLATES;
  }
  const tpl = pool[Math.floor(Math.random() * pool.length)];

  const rawMembers = createMembersForParty(
    tpl.membersNote,
    4,
    tpl.element,
    1,
    true
  );
  const members = rawMembers.map((m, idx) => {
    if (idx === 0) {
      const gender = m.heroGender ?? 'male';
      return {
        ...m,
        name: tpl.leaderNames[gender],
        heroGender: gender,
      };
    }
    return {
      ...m,
      name: tpl.companionNames[idx - 1] ?? m.name,
    };
  });

  const party: AdventurerParty = {
    id: `party-hero-next-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    name: tpl.name,
    classTitle: tpl.classTitle,
    originTag: tpl.originTag,
    membersNote: tpl.membersNote,
    backstory: tpl.backstory,
    memberCount: 4,
    level: 1,
    exp: 0,
    nextExp: getExpForNextLevel(1, true),
    requiredReputation: getRequiredReputationForLevel(1),
    element: tpl.element,
    archetype: inferPartyArchetype({
      isHeroParty: true,
      classTitle: tpl.classTitle,
      element: tpl.element,
    }),
    emblemId: tpl.emblemId,
    trait: tpl.trait,
    condition: 'ready',
    recoveryDays: 0,
    activeMission: null,
    fatigue: 0,
    morale: 72,
    bondLevel: 22,
    satisfaction: 75,
    completedQuests: 0,
    isHeroParty: true,
    purseGold: 80,
    debt: 0,
    debtGraceWeeks: 0,
    underTierStreak: 0,
    npcBonusPowerPct: 0,
    npcBlockedQuestFaction: null,
    members,
  };

  return {
    id: `scout-hero-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    party,
    hireCost: 0,
    tierLabel: '特別招集・勇者候補',
  };
}

export function buildHeroRecruitQuest(stage: 1 | 2 | 3, day: number): Quest {
  if (stage === 1) {
    return {
      id: `quest-hero-recruit-s1-d${day}-${Math.random().toString(36).slice(2, 5)}`,
      title: '【勇者候補 1/3】噂の旅人の手がかり',
      client: 'ギルド情報網',
      location: '北の街道・宿場町',
      description:
        '辺境に新たな「勇者候補」の素質を持つ旅人が現れたという噂が届いた。宿場町の目撃証言を集め、その行方を確かめよう。',
      hint: '光弱点の調査任務。達成すると翌週に次の連続依頼が届く。',
      difficulty: 2,
      category: 'light',
      durationDays: 1,
      weakness: 'light',
      preferredArchetype: 'balanced',
      rewardGold: 95,
      rewardProsperity: 6,
      rewardExp: 55,
      isPersistent: true,
      persistenceReason: '新たな勇者候補を追う連続依頼（達成まで再掲）',
      heroRecruitStage: 1,
      boardDaysStayed: 1,
      successLogs: [
        '宿場町の証言から、若き剣士一行が東の古道へ向かった足取りを突き止めた。',
        '古い紋章を携えた新たな旅人たちと連絡が取れる見込みが立った。',
        '「本物の素質があるらしい」——冒険者たちの間でも静かな期待が広がった。',
      ],
      failureLogs: [
        '情報網が錯綜し、旅人たちの足取りを見失ってしまった。翌週に再調査が必要だ。',
        '宿場町の証言が食い違い、確かな手がかりは得られなかった。',
        '悪天候で聞き込みが打ち切りとなり、調査をやり直すことになった。',
      ],
      ongoingLogs: [
        '北の街道で勇者候補の目撃証言を集めている。',
        '宿場町を回り、旅人の足跡をたどっている。',
        '古道沿いの番所に立ち寄り、情報を整理している。',
      ],
    };
  }

  if (stage === 2) {
    return {
      id: `quest-hero-recruit-s2-d${day}-${Math.random().toString(36).slice(2, 5)}`,
      title: '【勇者候補 2/3】古道の試練・同行護衛',
      client: '辺境巡察隊',
      location: '霧の古道',
      description:
        '噂の勇者候補一行が魔物の出る古道へ踏み込んだ。安全を確保しつつ実力を確かめ、このギルドへ招く価値を見極めよう。',
      hint: '連続依頼の2本目。達成すると翌週に最終依頼が届く。',
      difficulty: 3,
      category: 'light',
      durationDays: 1,
      weakness: 'light',
      preferredArchetype: 'balanced',
      rewardGold: 135,
      rewardProsperity: 8,
      rewardExp: 78,
      isPersistent: true,
      persistenceReason: '新たな勇者候補を追う連続依頼（達成まで再掲）',
      heroRecruitStage: 2,
      boardDaysStayed: 1,
      successLogs: [
        '古道の群れを退ける中で、勇者候補一行はたじろがず連携を見せてくれた。',
        '護衛任務は無事に完遂。候補のリーダーはギルドの技量に強い敬意を示した。',
        '「あの受付なら背中を預けられる」と一行が語り合っていたと報告が届いた。',
      ],
      failureLogs: [
        '霧の中で魔物に阻まれ、一行との合流を果たせなかった。翌週に再び向かおう。',
        '護衛中に退却を余儀なくされ、実力の見極めは持ち越しとなった。',
        '古道の崩落に阻まれ、護衛任務を中断することになった。',
      ],
      ongoingLogs: [
        '霧の古道を進み、勇者候補一行と合流を図っている。',
        '街道の魔物を警戒しながら護衛任務を続けている。',
        '古道の要所を押さえ、一行の通過を見守っている。',
      ],
    };
  }

  return {
    id: `quest-hero-recruit-s3-d${day}-${Math.random().toString(36).slice(2, 5)}`,
    title: '【勇者候補 3/3】継承の証・ギルド招集',
    client: '辺境ギルド本部',
    location: '星見の丘・旧祭壇',
    description:
      '勇者候補一行を正式にギルドへ迎え入れる最終試練。旧祭壇の厄介な魔物を共に退け、次の「勇者候補」としてこの街へ招こう。',
    hint: '最終依頼。達成すると翌週から4週間、特別招集枠にLv.1の新勇者候補が現れる。',
    difficulty: 3,
    category: 'light',
    durationDays: 1,
    weakness: 'light',
    preferredArchetype: 'balanced',
    rewardGold: 165,
    rewardProsperity: 10,
    rewardExp: 96,
    isPersistent: true,
    persistenceReason: '新たな勇者候補を追う連続依頼（達成まで再掲）',
    heroRecruitStage: 3,
    boardDaysStayed: 1,
    successLogs: [
      '旧祭壇の魔物を打ち払い、新たな勇者候補がギルドへの志願を約束した！',
      '星見の丘で交わした誓いが実を結び、翌週から特別招集枠に新候補が訪れる。',
      '「ここから、新しい物語を始めよう」——候補一行は4週間だけ滞在する予定だ。',
    ],
    failureLogs: [
      '祭壇の守護者に退けられ、最後の誓いは先送りとなった。翌週こそ達成しよう。',
      '連携が乱れて撤退を余儀なくされたが、候補一行は再挑戦を待っている。',
      '試練を突破できなかったが、まだ招集の道は閉ざされていない。',
    ],
    ongoingLogs: [
      '星見の丘・旧祭壇へ向かい、最終試練に臨んでいる。',
      '候補一行と歩調を合わせ、祭壇の魔物に立ち向かっている。',
      '継承の試練のさなか、最後の戦いに備えている。',
    ],
  };
}

export function getHeroCandidateRemainingWeeks(
  state: HeroRecruitState,
  currentDay: number
): number {
  if (
    state.phase !== 'available' ||
    !state.candidate ||
    state.availableUntilDay === null
  ) {
    return 0;
  }
  return Math.max(0, state.availableUntilDay - currentDay + 1);
}

export function advanceHeroRecruitState(params: {
  current: HeroRecruitState;
  nextDay: number;
  reputation: number;
  hasHeroInRoster: boolean;
  heroLostWeek: number | null;
  completedStage: 1 | 2 | 3 | null;
  existingParties: AdventurerParty[];
  activeQuests: Quest[];
}): {
  nextState: HeroRecruitState;
  spawnedQuest: Quest | null;
  notices: string[];
} {
  const {
    current,
    nextDay,
    reputation,
    hasHeroInRoster,
    heroLostWeek,
    completedStage,
    existingParties,
    activeQuests,
  } = params;
  const notices: string[] = [];

  if (hasHeroInRoster) {
    if (
      current.phase === 'idle' &&
      current.questStage === 0 &&
      current.candidate === null
    ) {
      return { nextState: current, spawnedQuest: null, notices };
    }
    return {
      nextState: {
        ...createInitialHeroRecruitState(),
        lastHeroName: current.lastHeroName,
      },
      spawnedQuest: null,
      notices,
    };
  }

  if (heroLostWeek !== null) {
    return {
      nextState: {
        ...createInitialHeroRecruitState(),
        nextEligibleWeek: heroLostWeek + HERO_RECRUIT_COOLDOWN_WEEKS,
        lastHeroName: current.lastHeroName,
      },
      spawnedQuest: null,
      notices,
    };
  }

  // Handle expiration of the 4-week special candidate window
  if (current.phase === 'available') {
    if (
      current.availableUntilDay !== null &&
      nextDay > current.availableUntilDay
    ) {
      const departedName = current.candidate?.party.name ?? '勇者候補';
      notices.push(
        `特別招集の滞在期間（${HERO_RECRUIT_AVAILABLE_WEEKS}週）が終了し、「${departedName}」は別の街へ旅立ちました。`
      );
      return {
        nextState: {
          ...createInitialHeroRecruitState(),
          nextEligibleWeek: nextDay + HERO_RECRUIT_COOLDOWN_WEEKS,
          lastHeroName: departedName,
        },
        spawnedQuest: null,
        notices,
      };
    }
    return { nextState: current, spawnedQuest: null, notices };
  }

  // Advance completed quest stage (1 -> 2, 2 -> 3, 3 -> available for 4 weeks)
  if (completedStage === 1) {
    const q = buildHeroRecruitQuest(2, nextDay);
    return {
      nextState: {
        ...current,
        phase: 'quest',
        questStage: 2,
        candidate: null,
        availableFromDay: null,
        availableUntilDay: null,
      },
      spawnedQuest: q,
      notices: [
        '連続依頼「勇者候補 2/3」が掲示板に届きました。',
      ],
    };
  }

  if (completedStage === 2) {
    const q = buildHeroRecruitQuest(3, nextDay);
    return {
      nextState: {
        ...current,
        phase: 'quest',
        questStage: 3,
        candidate: null,
        availableFromDay: null,
        availableUntilDay: null,
      },
      spawnedQuest: q,
      notices: [
        '最終連続依頼「勇者候補 3/3」が掲示板に届きました。',
      ],
    };
  }

  if (completedStage === 3) {
    const candidate = buildHeroRecruitCandidate(
      existingParties,
      current.lastHeroName
    );
    const availableUntilDay = nextDay + HERO_RECRUIT_AVAILABLE_WEEKS - 1;
    notices.push(
      `【特別招集】新たな勇者候補「${candidate.party.name}（Lv.1）」が到着しました！ 募集画面の専用枠に ${HERO_RECRUIT_AVAILABLE_WEEKS}週間（第${availableUntilDay}週まで）滞在します。`
    );
    return {
      nextState: {
        phase: 'available',
        questStage: 0,
        availableFromDay: nextDay,
        availableUntilDay,
        nextEligibleWeek: null,
        candidate,
        lastHeroName: candidate.party.name,
      },
      spawnedQuest: null,
      notices,
    };
  }

  // Keep active quest stage on the board if missing (e.g., after failure or reload)
  if (current.phase === 'quest' && current.questStage >= 1) {
    const stage = current.questStage as 1 | 2 | 3;
    const alreadyExists = activeQuests.some((q) => q.heroRecruitStage === stage);
    return {
      nextState: current,
      spawnedQuest: alreadyExists ? null : buildHeroRecruitQuest(stage, nextDay),
      notices,
    };
  }

  // Idle: respect 4-week post-loss cooldown and reputation threshold before rare roll
  const cooldownPassed =
    current.nextEligibleWeek === null || nextDay >= current.nextEligibleWeek;
  if (
    cooldownPassed &&
    reputation >= HERO_RECRUIT_MIN_REPUTATION &&
    Math.random() < HERO_RECRUIT_SPAWN_CHANCE
  ) {
    const q = buildHeroRecruitQuest(1, nextDay);
    notices.push(
      'ギルドの評判を聞きつけ、新たな勇者候補の噂（連続依頼 1/3）が届きました！'
    );
    return {
      nextState: {
        ...current,
        phase: 'quest',
        questStage: 1,
        candidate: null,
        availableFromDay: null,
        availableUntilDay: null,
      },
      spawnedQuest: q,
      notices,
    };
  }

  return { nextState: current, spawnedQuest: null, notices };
}
