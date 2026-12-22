export type ElementType = 'fire' | 'water' | 'wind' | 'earth' | 'light' | 'dark';

export type PartyArchetype =
  | 'vanguard'
  | 'arcane'
  | 'balanced'
  | 'skirmisher'
  | 'guardian';

export type QuestCategory = ElementType;

export type DevelopmentSector = ElementType;

export type ScenarioRoute = DevelopmentSector;

export type ScenarioTrack = 'main' | ScenarioRoute;

export type TownDevelopment = Record<ElementType, number>;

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
  scenarioChapter?: number;
  scenarioKey?: string;
  scenarioStepLabel?: string;
  isBoss?: boolean;
  isFinalBoss?: boolean;
  bossTargetLevel?: number;
  bossTownDamage?: number;
  rewardEquipment?: EquipmentItem;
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
  members: PartyMember[];
}

export interface ScoutCandidate {
  id: string;
  party: AdventurerParty;
  hireCost: number;
  tierLabel: string;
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
