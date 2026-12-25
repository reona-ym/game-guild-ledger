export type ElementType = 'fire' | 'water' | 'wind' | 'earth' | 'light' | 'dark';

export type PartyArchetype =
  | 'vanguard'
  | 'arcane'
  | 'balanced'
  | 'skirmisher'
  | 'guardian';

export type QuestCategory = ElementType;

export type DevelopmentSector = 'fire' | 'water' | 'wind' | 'earth';

export type ScenarioRoute = ElementType;

export type ScenarioTrack = 'main' | ScenarioRoute;

export type TownDevelopment = Record<DevelopmentSector, number>;

export type EquipmentSlot = ElementType;

export type FacilityId =
  | 'smithy'
  | 'armory'
  | 'vestment'
  | 'training'
  | 'market'
  | 'infirmary'
  | 'tavern'
  | 'onsen';
export type GuildFacilities = Record<FacilityId, number>;

export type FactionId = 'merchants' | 'lords' | 'sanctuary' | 'explorers';
export type FactionAlignment = 'justice' | 'good' | 'chaos' | 'evil';
export type FactionStanding = Record<FactionId, number>;

export type SurveyRegionId =
  | 'old_highway'
  | 'mist_woods'
  | 'iron_quarry'
  | 'sunken_ruins'
  | 'ashen_ridge';

export interface SurveyRegionState {
  id: SurveyRegionId;
  progress: number; // 0..100
  dangerAlert: number; // 0..100
  completedCount: number;
}

export interface EquipmentItem {
  id: string;
  name: string;
  slot: EquipmentSlot;
  power: number;
  tier: 1 | 2 | 3 | 4 | 5;
  isKeepsake?: boolean;
  isCustomOrder?: boolean;
  source: 'initial' | 'keepsake' | 'quest' | 'guild';
  flavor?: string;
}

export interface PartyMember {
  id: string;
  name: string;
  roleTitle: string;
  basePower: number;
  specialtySlot: EquipmentSlot;
  heroGender?: 'male' | 'female';
  equipment: Partial<Record<EquipmentSlot, EquipmentItem>>;
}

export interface EquipmentGainEvent {
  questTitle: string;
  item: EquipmentItem;
  equipped: boolean;
  partyId?: string;
  partyName?: string;
  memberId?: string;
  memberName?: string;
  replacedItemName?: string;
  blockedByKeepsake?: boolean;
  salvageGold?: number;
}

export type PersistenceKind = 'patron' | 'recurring' | 'escalating';

export type GameState =
  | 'TITLE_MENU'
  | 'CARD_BATTLE'
  | 'PLAYING'
  | 'DISPATCH_ANIMATION'
  | 'ROUND_SUMMARY'
  | 'SUNRISE'
  | 'VICTORY'
  | 'GAME_OVER';

export type DispatchPattern = 'dispatched' | 'all_busy' | 'no_dispatch';

export interface DispatchTransitionData {
  pattern: DispatchPattern;
  day: number;
  assignedParties: number;
  assignedQuests: number;
  readyParties: number;
  ongoingParties: number;
  injuredParties: number;
}

export interface Quest {
  id: string;
  title: string;
  client: string;
  location: string;
  description: string;
  hint: string;
  difficulty: 1 | 2 | 3 | 4 | 5;
  category: QuestCategory;
  durationDays: number;
  weakness: ElementType;
  preferredArchetype?: PartyArchetype;
  rewardGold: number;
  rewardProsperity: number;
  rewardExp: number;
  rewardMaterials?: number;
  factionId?: FactionId;
  factionSpecial?: FactionId;
  fatigueCost?: number;
  isPersistent?: boolean;
  persistenceKind?: PersistenceKind;
  persistenceSector?: DevelopmentSector;
  persistenceReason?: string;
  boardDaysStayed?: number;
  maxBoardDays?: number;
  designatedPartyId?: string;
  designatedPartyName?: string;
  cancelFee?: number;
  isTrouble?: boolean;
  troubleThreatValue?: number;
  hushCost?: number;
  isScenario?: boolean;
  isFactionCrisis?: boolean;
  dominanceNpcId?: NpcId;
  scenarioChapter?: number;
  scenarioKey?: string;
  scenarioStepLabel?: string;
  isBoss?: boolean;
  isFinalBoss?: boolean;
  heroRecruitStage?: 1 | 2 | 3;
  bossTargetLevel?: number;
  bossTownDamage?: number;
  rewardEquipment?: EquipmentItem;
  npcId?: NpcId;
  npcActionTitle?: string;
  npcBonusGoldPct?: number;
  npcConscripted?: boolean;
  originalWeakness?: ElementType;
  originalDifficulty?: 1 | 2 | 3 | 4 | 5;
  npcModifiedKind?: QuestInterventionKind;
  factionInterventions?: QuestInterventionEntry[];
  hasRivalConflict?: boolean;
  conflictGoldDelta?: number;
  conflictExpDelta?: number;
  supportEffects?: QuestSupportKind[];
  penaltyAmount?: number;
  penaltyBonusGoldPct?: number;
  penaltyGoldDelta?: number;
  penaltyWaived?: boolean;
  isSiege?: boolean;
  siegeProgress?: number;
  siegeWeeksElapsed?: number;
  siegeDeadlineWeeks?: number;
  successLogs: [string, string, string];
  failureLogs: [string, string, string];
  ongoingLogs: [string, string, string];
}

export interface ScenarioChapterSummary {
  chapter: number;
  requiredTownLevel: number;
  title: string;
  goalSummary: string;
  enemyName: string;
  enemySubtitle: string;
}

export type PartyCondition = 'ready' | 'injured' | 'on_mission';

export interface ActiveMission {
  quests: Quest[];
  totalDays: number;
  daysRemaining: number;
  combinedDifficulty: number;
  matchedElementsCount: number;
  successRate: number;
  wipeoutRiskPercent: number;
  totalGold: number;
  totalProsperity: number;
  estimatedExp: number;
}

export interface AdventurerParty {
  id: string;
  name: string;
  classTitle: string;
  originTag: string;
  membersNote: string;
  backstory: string;
  memberCount: number;
  level: number;
  exp: number;
  nextExp: number;
  requiredReputation: number;
  element: ElementType;
  archetype?: PartyArchetype;
  emblemId: number;
  trait: string;
  condition: PartyCondition;
  recoveryDays: number;
  activeMission: ActiveMission | null;
  fatigue: number; // 0..100
  morale: number; // 0..100
  bondLevel: number; // 0..100
  satisfaction: number; // 0..100
  completedQuests: number;
  hiredDay?: number;
  isHeroParty?: boolean;
  purseGold?: number;
  debt?: number;
  debtGraceWeeks?: number;
  innCoveredThisWeek?: boolean;
  underTierStreak?: number;
  npcBonusPowerPct?: number;
  npcBlockedQuestFaction?: FactionId | null;
  members: PartyMember[];
}

export interface ScoutCandidate {
  id: string;
  party: AdventurerParty;
  hireCost: number;
  tierLabel: string;
}

export type HeroRecruitPhase = 'idle' | 'quest' | 'available';

export interface HeroRecruitState {
  phase: HeroRecruitPhase;
  questStage: 0 | 1 | 2 | 3;
  availableFromDay: number | null;
  availableUntilDay: number | null;
  nextEligibleWeek: number | null;
  candidate: ScoutCandidate | null;
  lastHeroName?: string;
}

export type DispatchOutcome = 'great_success' | 'success' | 'failure' | 'wiped_out';

export interface QuestResolution {
  partyId: string;
  partyName: string;
  partyElement: ElementType;
  memberCount: number;
  quests: Quest[];
  totalDays: number;
  combinedDifficulty: number;
  matchedElementsCount: number;
  partyLevelBefore: number;
  partyLevelAfter: number;
  leveledUp: boolean;
  outcome: DispatchOutcome;
  successRateUsed: number;
  goldEarned: number;
  prosperityEarned: number;
  materialsEarned?: number;
  reputationDelta: number;
  threatDelta: number;
  expEarned: number;
  injuryDaysInflicted: number;
  fatigueDelta?: number;
  moraleDelta?: number;
  bondDelta?: number;
  satisfactionDelta?: number;
  failureSeverity?: 'minor' | 'moderate' | 'severe' | 'wipeout';
  lostEquipmentName?: string;
  lostEquipmentSlotLabel?: string;
  archetypeDeltaPct?: number;
  archetypeLabel?: string;
  sanctuaryWardSaved?: 'wipeout' | 'equip_loss';
  detailLines: string[];
  equipmentGains?: EquipmentGainEvent[];
  isSiege?: boolean;
  siegeProgressBefore?: number;
  siegeProgressAfter?: number;
  siegeWeeksSpent?: number;
}

export interface SiegeUpdate {
  questId: string;
  questTitle: string;
  difficulty: number;
  partyId?: string;
  partyName?: string;
  progressBefore: number;
  progressGain: number;
  progressAfter: number;
  weeksElapsedAfter: number;
  deadlineWeeks: number;
  combatRatio?: number;
  counterFatigue: number;
  fatigueAfter?: number;
  retreatForced: boolean;
  injuryDaysInflicted: number;
  wipedOut: boolean;
  deadlineFailed: boolean;
  questRemoved: boolean;
  threatDelta: number;
  reputationDelta: number;
  developmentLoss?: { sector: DevelopmentSector; amount: number };
  detailLines: string[];
}

export interface SurveyResolution {
  partyId: string;
  partyName: string;
  partyElement: ElementType;
  regionId: SurveyRegionId;
  regionName: string;
  progressBefore: number;
  progressAfter: number;
  materialsEarned: number;
  goldEarned: number;
  expEarned: number;
  milestoneCompleted: boolean;
  satisfactionDelta?: number;
  equipmentGained?: EquipmentGainEvent | null;
  detailLine: string;
}

export interface OngoingMissionUpdate {
  partyId: string;
  partyName: string;
  partyElement: ElementType;
  quests: Quest[];
  daysRemaining: number;
  totalDays: number;
  detailLine: string;
}

export interface PartyIdleUpdate {
  partyId: string;
  partyName: string;
  fatigueBefore: number;
  fatigueAfter: number;
  moraleBefore: number;
  moraleAfter: number;
  bondGain: number;
  trainingExpGained: number;
  leveledUp?: boolean;
  partyLevelAfter?: number;
}

export interface ReputationDepartureUpdate {
  partyId: string;
  partyName: string;
  partyLevel: number;
  requiredReputation: number;
}

export interface SatisfactionDepartureUpdate {
  partyId: string;
  partyName: string;
  partyLevel: number;
  satisfaction: number;
  departureChancePct: number;
}

export type NpcId = 'merchant' | 'commander' | 'priest' | 'explorers';

export type QuestInterventionKind =
  | 'attribute_shift'
  | 'difficulty_up'
  | 'troubleify'
  | 'designate'
  | 'penalty_contract';

export type QuestSupportKind =
  | 'rally_morale'
  | 'cover_inn'
  | 'debt_negotiate';

export interface QuestInterventionEntry {
  id: string;
  npcId: NpcId;
  factionId: FactionId;
  alignment: FactionAlignment;
  kind: QuestInterventionKind;
  label: string;
}

export type NpcActionKind =
  | 'designate'
  | 'attribute_shift'
  | 'difficulty_up'
  | 'troubleify'
  | 'penalty_contract'
  | 'gear_credit'
  | 'lucrative_contract'
  | 'conscription'
  | 'under_tier_order'
  | 'sanctuary_offering'
  | 'curfew';

export interface NpcActionCard {
  id: string;
  npcId: NpcId;
  npcName: string;
  factionId?: FactionId;
  alignment?: FactionAlignment;
  kind: NpcActionKind;
  title: string;
  summary: string;
  upsideText: string;
  downsideText: string;
  targetPartyId?: string;
  targetPartyName?: string;
  targetQuestId?: string;
  targetQuestTitle?: string;
  blockedFaction?: FactionId;
  gaugeGain: number;
  debtAdded?: number;
  bonusGoldPct?: number;
  bonusPowerPct?: number;
  weakened?: boolean;
}

export interface NpcActorState {
  id: NpcId;
  name: string;
  factionId: FactionId;
  alignment?: FactionAlignment;
  unlockTownLevel: number;
  gaugeName: string;
  gauge: number; // 0..100
  threatLevel: number; // 0..3
  lastActionCard: NpcActionCard | null;
  weakenedThisWeek: boolean;
  lastIntervenedWeek?: number;
}

export interface NpcThreatEvent {
  npcId: NpcId;
  npcName: string;
  threatLevelAfter: number;
  title: string;
  effectSummary: string;
}

export interface FactionDominanceState {
  activeNpcId: NpcId | null;
  startedWeek: number | null;
  pendingCheck: boolean;
}

export interface DominanceEvent {
  npcId: NpcId;
  npcName: string;
  kind: 'started' | 'weekly_penalty' | 'resolved';
  title: string;
  summary: string;
}

export type PlayerCardKind =
  | 'cancel_designation'
  | 'reassign_party'
  | 'purify_trouble'
  | 'shift_attribute'
  | 'wildcard_resolve'
  | 'cover_inn'
  | 'debt_negotiate'
  | 'swap_quest'
  | 'rally_morale'
  | 'cancel_penalty'
  | 'check_npc';

export interface PlayerHandCard {
  instanceId: string;
  kind: PlayerCardKind;
  name: string;
  shortEffect: string;
  goldCost: number;
  targetType: 'quest' | 'party' | 'npc' | 'constraint' | 'quest_party';
  roleLabel: string;
}

export type TurnPhase = 'npc_turn' | 'player_turn';

export interface DebtDisbandUpdate {
  partyId: string;
  partyName: string;
  partyLevel: number;
  debt: number;
}

export interface DebtWarningUpdate {
  partyId: string;
  partyName: string;
  debt: number;
  graceWeeks: number;
  pausedOnMission: boolean;
}

export interface InnFeeEvent {
  partyId: string;
  partyName: string;
  fee: number;
  paid: number;
  debtAdded: number;
  coveredByCard: boolean;
}

export interface PartyPurseUpdate {
  partyId: string;
  partyName: string;
  purseEarned: number;
  debtPaid: number;
  purseAfter: number;
  debtAfter: number;
}

export interface EnemyRaidEvent {
  enemyTitle: string;
  reason: 'ignored' | 'failed';
  prosperityLost: number;
  townLevelDropped: boolean;
  consecutiveDays?: number;
  multiplier?: number;
}

export interface BossAssaultParticipant {
  partyId: string;
  partyName: string;
  partyElement: ElementType;
  levelBefore: number;
  levelAfter: number;
  leveledUp: boolean;
  expEarned: number;
  injuryDaysInflicted: number;
  wipedOut: boolean;
  matchedElement: boolean;
}

export interface BossAssaultReport {
  quest: Quest;
  outcome: DispatchOutcome;
  successRateUsed: number;
  wipeoutRiskPercent: number;
  readyCount: number;
  expectedFullCount: number;
  goldEarned: number;
  prosperityEarned: number;
  materialsEarned?: number;
  reputationDelta: number;
  threatDelta: number;
  participants: BossAssaultParticipant[];
  sanctuaryWardSaved?: 'wipeout';
  detailLines: string[];
  equipmentGains?: EquipmentGainEvent[];
}

export interface BossAssaultAssessment {
  readyParties: AdventurerParty[];
  unavailableParties: AdventurerParty[];
  readyCount: number;
  expectedFullCount: number;
  isFullForce: boolean;
  matchedElementsCount: number;
  effectivePowerLevel: number;
  targetLevel: number;
  successRate: number;
  wipeoutRiskPercent: number;
  estimatedTotalExp: number;
  riskTag: 'safe' | 'moderate' | 'risky' | 'lethal';
  tierLabel: string;
  adviceText: string;
  surveyIntelBonusPct?: number;
  avgGearPower?: number;
  requiredGearPower?: number;
  gearShortfallPenaltyPct?: number;
  keepsakeExemptCount?: number;
}

export interface DayReport {
  day: number;
  receptionistNote: string;
  resolutions: QuestResolution[];
  siegeUpdates?: SiegeUpdate[];
  surveyResolutions?: SurveyResolution[];
  bossAssault?: BossAssaultReport | null;
  ongoingMissions: OngoingMissionUpdate[];
  idleUpdates: PartyIdleUpdate[];
  reputationDepartures: ReputationDepartureUpdate[];
  satisfactionDepartures?: SatisfactionDepartureUpdate[];
  discardedDeskCount: number;
  carriedPersistentCount: number;
  returnedPersistentQuests: Quest[];
  troubleIgnoredCount: number;
  troubleResolvedCount: number;
  unrestReputationPenalty: number;
  securityDeductionGold: number;
  securityUpkeepGold?: number;
  reputationPenaltyGold?: number;
  rankUpGoldBonus?: number;
  rankUpProsperityBonus?: number;
  bankrupt?: boolean;
  bankruptShortfall?: number;
  townCollapsed?: boolean;
  townLevelBefore: number;
  townLevelAfter: number;
  highestTownLevelAfter?: number;
  freeTicketsGained: number;
  reputationBefore: number;
  reputationAfter: number;
  reputationDelta: number;
  reputationNotes: string[];
  scandalEvent?: {
    title: string;
    description: string;
    reputationLoss: number;
  } | null;
  threatBefore: number;
  threatAfter: number;
  threatDelta: number;
  threatNotes: string[];
  totalGoldDelta: number;
  totalProsperityDelta: number;
  materialsBefore?: number;
  materialsAfter?: number;
  materialsDelta?: number;
  factionDeltas?: Partial<Record<FactionId, number>>;
  facilitySummaryLines?: string[];
  sanctuaryWardNotes?: string[];
  overworkedPartyAlerts?: {
    partyId: string;
    partyName: string;
    fatigue: number;
  }[];
  developmentDeltas: TownDevelopment;
  enemyRaidEvents?: EnemyRaidEvent[];
  bossApproachingEvents?: {
    enemyTitle: string;
    threatAdded: number;
    repPenalty: number;
    raidDamageTomorrow: number;
  }[];
  totalProsperityLost?: number;
  completedScenarioTitles?: string[];
  unlockedBossTitle?: string | null;
  lockedScenarioRoute?: ScenarioRoute | null;
  defeatedAttributeRoute?: ScenarioRoute | null;
  dominanceEvents?: DominanceEvent[];
  finalBossDefeated?: boolean;
  defeatedFinalBossTitle?: string | null;
  updatedCarriedDeskQuests?: Quest[];
  escalatedQuests?: {
    title: string;
    sector: DevelopmentSector;
    boardDaysStayed: number;
    threatAdded: number;
    difficultyIncreased: boolean;
  }[];
  expiredRecurringCount?: number;
  debtDisbands?: DebtDisbandUpdate[];
  debtWarnings?: DebtWarningUpdate[];
  innFeeEvents?: InnFeeEvent[];
  npcThreatEvents?: NpcThreatEvent[];
  partyPurseUpdates?: PartyPurseUpdate[];
  contractPenaltyGold?: number;
  contractPenaltyShortfall?: number;
  completedHeroRecruitStage?: 1 | 2 | 3 | null;
  heroLostThisWeek?: boolean;
  heroRecruitNotices?: string[];
}

export interface ChronicleEntry {
  day: number;
  message: string;
  kind: 'info' | 'growth' | 'warning';
}

export interface RiskAssessment {
  combinedDifficulty: number;
  totalDays: number;
  questCount: number;
  matchedElementsCount: number;
  successRate: number;
  wipeoutRiskPercent: number;
  totalGold: number;
  totalProsperity: number;
  estimatedExp: number;
  tierLabel: string;
  riskTag: 'safe' | 'moderate' | 'risky' | 'lethal';
  adviceText: string;
  isLongSynthesis?: boolean;
  longSynthRewardPct?: number;
  longSynthRatePenalty?: number;
  longSynthExtraInjuryDays?: number;
  equipmentBonusPct?: number;
  conditionBonusPct?: number;
  fatiguePenaltyPct?: number;
  bondBonusPct?: number;
  estimatedFatigueGain?: number;
  estimatedSatisfactionDelta?: number;
  satisfactionBondMitigationPct?: number;
  satisfactionReasonLabel?: string;
  partyArchetype?: PartyArchetype;
  questArchetype?: PartyArchetype;
  archetypeBonusPct?: number;
  archetypeMatchLabel?: string;
  projectedFailureTier?: 'minor' | 'moderate' | 'severe' | 'wipeout';
  dangerBadgeLabel?: string;
  dangerTone?: 'safe' | 'warn' | 'severe' | 'lethal';
  equipLossRiskPct?: number;
  injuryWeeksRange?: string;
  avgGearPower?: number;
  requiredGearPower?: number;
  gearShortfallPenaltyPct?: number;
  keepsakeExemptCount?: number;
}
