import { useState } from 'react';
import {
  Compass,
  Hammer,
  ListChecks,
  Lock,
  ScrollText,
  Shield,
  ShieldAlert,
  Sparkles,
  Swords,
  Users,
  X,
} from 'lucide-react';
import type { getScenarioProgress } from '../../data/scenarioData';
import {
  NEW_BELOW_STANDARD_CAP,
  OVERWORK_FATIGUE_THRESHOLD,
  SURVEY_REGION_META,
  SURVEY_REGION_ORDER,
  getExplorerSurveyRewardMultiplier,
  getReputationStandardDifficulty,
  getSurveyIntelBossBonusPct,
} from '../../data/sevenAxesData';
import {
  AdventurerParty,
  FactionStanding,
  GuildFacilities,
  Quest,
  ScenarioRoute,
  ScenarioTrack,
  SurveyRegionId,
  SurveyRegionState,
} from '../../types/game';
import {
  getSiegeRemainingWeeks,
  getTownStage,
  isSiegeQuest,
} from '../../utils/gameLogic';
import { QuestStatusBadges } from './QuestStatusBadges';
import { DifficultyStars, ElementSymbol } from '../AttributeIcon';
import { ChapterObjectiveCard } from './ChapterObjectiveCard';
import type { ServiceFacilityId } from './FacilityServiceModal';
import { GameButton } from './GameButton';
import { Badge } from './Panel';
import { PartyContractNotice } from './PartyContractNotice';
import { PartyInjuryNotice } from './PartyInjuryNotice';
import { QuestFanDeck } from '../QuestFanDeck';
import { QuestParchment } from './QuestParchment';
import { ScenarioMissionCard } from './ScenarioMissionCard';
import { TutorialTip } from './TutorialTip';

type DeskTab = 'quests' | 'survey';

interface DeskViewProps {
  variant: 'desktop' | 'mobile';
  scenarioProgress: ReturnType<typeof getScenarioProgress>;
  recommendedRoute?: ScenarioRoute;
  activeBossInProgress: boolean;
  scenarioQuest: Quest | null;
  parties: AdventurerParty[];
  partyAssignments: Record<string, Quest[]>;
  townLevel: number;
  reputation?: number;
  facilities: GuildFacilities;
  factions: FactionStanding;
  surveyRegions: SurveyRegionState[];
  surveyAssignments: Record<string, SurveyRegionId>;
  onAssignSurvey: (partyId: string, regionId: SurveyRegionId | null) => void;
  bossAssaultCommitted: boolean;
  onOpenScenarioDetail: (quest: Quest) => void;
  onToggleBossAssault: () => void;
  onLaunchBossAssaultNow: () => void;
  onSwitchScenarioTrack?: (track: ScenarioTrack) => void;
  completedScenarioKeys?: string[];
  dominantNpcId?: import('../../types/game').NpcId | null;
  tutorialTip: { title: string; body: string } | null;
  onDismissTutorial: () => void;
  sortedQuests: Quest[];
  deskQuestCount: number;
  handCapacity: number;
  selectedQuest: Quest | null;
  selectedQuestId: string | null;
  deskDangerCount: number;
  onSelectQuest: (questId: string) => void;
  onOpenQuestDetail: () => void;
  onOpenAssign: () => void;
  canAutoAssign: boolean;
  isAutoAssignUnlocked: boolean;
  onAutoAssign: () => void;
  gold: number;
  openPartySlots: number;
  freeRecruitTickets: number;
  onOpenScout: () => void;
  injuredParties: AdventurerParty[];
  healCost: number;
  onOpenParty: () => void;
  onOpenFacilities?: () => void;
  onOpenFacilityService?: (facilityId: ServiceFacilityId) => void;
  canUpgradeFatigueFacility?: boolean;
}

export function DeskView({
  variant,
  scenarioProgress,
  recommendedRoute = 'fire',
  activeBossInProgress,
  scenarioQuest,
  parties,
  partyAssignments,
  townLevel,
  reputation = 30,
  facilities,
  factions,
  surveyRegions,
  surveyAssignments,
  onAssignSurvey,
  bossAssaultCommitted,
  onOpenScenarioDetail,
  onToggleBossAssault,
  onLaunchBossAssaultNow,
  onSwitchScenarioTrack,
  completedScenarioKeys = [],
  dominantNpcId = null,
  tutorialTip,
  onDismissTutorial,
  sortedQuests,
  deskQuestCount,
  handCapacity,
  selectedQuest,
  selectedQuestId,
  deskDangerCount,
  onSelectQuest,
  onOpenQuestDetail,
  onOpenAssign,
  canAutoAssign,
  isAutoAssignUnlocked,
  onAutoAssign,
  gold,
  openPartySlots,
  freeRecruitTickets,
  onOpenScout,
  injuredParties,
  healCost,
  onOpenParty,
  onOpenFacilities,
  onOpenFacilityService,
  canUpgradeFatigueFacility = false,
}: DeskViewProps) {
  const [deskTab, setDeskTab] = useState<DeskTab>('quests');
  const isMobile = variant === 'mobile';

  const surveyAssignedCount = Object.keys(surveyAssignments).length;
  const totalIntelBonus = getSurveyIntelBossBonusPct(surveyRegions, facilities);
  const readyParties = parties.filter((p) => p.condition === 'ready');
  const overworkedParties = parties.filter(
    (p) => (p.fatigue ?? 0) >= OVERWORK_FATIGUE_THRESHOLD
  );
  const townMaxDiff = getTownStage(townLevel).maxQuestDifficulty;
  const townMinDiff = townLevel >= 5 ? 3 : townLevel >= 4 ? 2 : 1;
  const effectiveStandard = Math.max(
    townMinDiff,
    Math.min(townMaxDiff, getReputationStandardDifficulty(reputation))
  );
  const belowStandardQuests = sortedQuests.filter(
    (q) => !q.isScenario && q.difficulty < effectiveStandard
  );
  const newBelowCount = belowStandardQuests.filter(
    (q) => (q.boardDaysStayed ?? 1) <= 1
  ).length;
  const carriedBelowCount = belowStandardQuests.length - newBelowCount;

  return (
    <div className="flex min-w-0 flex-col gap-3">
      {isMobile && (
        <>
          {injuredParties.length > 0 && (
            <PartyInjuryNotice
              injuredParties={injuredParties}
              healCost={healCost}
              onOpen={onOpenParty}
            />
          )}
          {openPartySlots > 0 && (
            <PartyContractNotice
              openSlots={openPartySlots}
              freeTickets={freeRecruitTickets}
              onOpen={onOpenScout}
            />
          )}
          <ChapterObjectiveCard
            scenarioProgress={scenarioProgress}
            activeBossInProgress={activeBossInProgress}
            bossAssaultCommitted={bossAssaultCommitted}
            recommendedRoute={recommendedRoute}
            compact
          />
          {tutorialTip && (
            <TutorialTip
              tip={tutorialTip}
              onDismiss={onDismissTutorial}
              compact
            />
          )}
        </>
      )}

      {overworkedParties.length > 0 && canUpgradeFatigueFacility && onOpenFacilities && (
        <div
          role="note"
          className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-rose-500/55 bg-rose-950/35 px-3 py-2 text-xs text-rose-100"
        >
          <div className="min-w-0 space-y-0.5">
            <p className="font-semibold text-rose-200">
              過労注意（疲労{OVERWORK_FATIGUE_THRESHOLD}%+）：
              {overworkedParties.map((p) => `${p.name}(${p.fatigue ?? 0}%)`).join('・')}
            </p>
            <p className="text-[11px] text-rose-100/85">
              疲労が高いと成功率が下がり、負傷期間も延びます。救護室・酒場・温泉で対策できます。
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenFacilities}
            className="inline-flex min-h-[34px] shrink-0 items-center gap-1.5 rounded-md border border-amber-400/65 bg-amber-600/25 px-3 text-[11px] font-bold text-amber-100 transition-colors hover:bg-amber-600/40"
          >
            <Hammer size={12} aria-hidden="true" />
            <span>施設を開く</span>
          </button>
        </div>
      )}

      <ScenarioMissionCard
        scenarioProgress={scenarioProgress}
        scenarioQuest={scenarioQuest}
        parties={parties}
        partyAssignments={partyAssignments}
        townLevel={townLevel}
        bossAssaultCommitted={bossAssaultCommitted}
        facilities={facilities}
        factions={factions}
        surveyRegions={surveyRegions}
        onOpenDetail={onOpenScenarioDetail}
        onToggleBossAssault={onToggleBossAssault}
        onLaunchBossAssaultNow={onLaunchBossAssaultNow}
        onSwitchScenarioTrack={onSwitchScenarioTrack}
        completedScenarioKeys={completedScenarioKeys}
        dominantNpcId={dominantNpcId}
      />

      {/* Promoted Party Growth Quick-Bar: Training · Equipment · Vestments · Facilities */}
      {(onOpenFacilityService || onOpenFacilities) && (
        <div
          aria-label="パーティー育成と施設"
          className="flex flex-wrap items-center gap-1.5 rounded-lg border border-[#3a2c22] bg-[#1a130f]/95 px-2.5 py-2"
        >
          <span className="mr-1 text-[11px] font-bold text-[#c2b29f]">
            育成・整備
          </span>
          {onOpenFacilityService && (
            <>
              <button
                type="button"
                onClick={() => onOpenFacilityService('training')}
                className="inline-flex min-h-[36px] shrink-0 items-center gap-1.5 rounded-md border border-amber-500/45 bg-[#261b12] px-2.5 text-xs font-semibold text-amber-100 transition-colors hover:border-amber-400 hover:bg-amber-900/35 whitespace-nowrap"
              >
                <Swords size={13} className="text-amber-300" aria-hidden="true" />
                <span>訓練場</span>
                <span className="font-mono-tabular text-[10px] text-amber-300/90">
                  Lv.{facilities.training ?? 0}
                </span>
              </button>
              <button
                type="button"
                onClick={() => onOpenFacilityService('smithy')}
                className="inline-flex min-h-[36px] shrink-0 items-center gap-1.5 rounded-md border border-[#4a3b2f] bg-[#211813] px-2.5 text-xs font-semibold text-[#f3e8d8] transition-colors hover:border-amber-400/70 hover:bg-[#2c2018] whitespace-nowrap"
              >
                <Hammer size={13} className="text-orange-300" aria-hidden="true" />
                <span>鍛冶</span>
              </button>
              <button
                type="button"
                onClick={() => onOpenFacilityService('armory')}
                className="inline-flex min-h-[36px] shrink-0 items-center gap-1.5 rounded-md border border-[#4a3b2f] bg-[#211813] px-2.5 text-xs font-semibold text-[#f3e8d8] transition-colors hover:border-amber-400/70 hover:bg-[#2c2018] whitespace-nowrap"
              >
                <Shield size={13} className="text-sky-300" aria-hidden="true" />
                <span>防具</span>
              </button>
              <button
                type="button"
                onClick={() => onOpenFacilityService('vestment')}
                className="inline-flex min-h-[36px] shrink-0 items-center gap-1.5 rounded-md border border-[#4a3b2f] bg-[#211813] px-2.5 text-xs font-semibold text-[#f3e8d8] transition-colors hover:border-amber-400/70 hover:bg-[#2c2018] whitespace-nowrap"
              >
                <Sparkles size={13} className="text-violet-300" aria-hidden="true" />
                <span>聖衣</span>
              </button>
            </>
          )}
          {onOpenFacilities && (
            <button
              type="button"
              onClick={onOpenFacilities}
              className={`ml-auto inline-flex min-h-[36px] shrink-0 items-center gap-1.5 rounded-md border px-2.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                canUpgradeFatigueFacility
                  ? 'border-emerald-500/60 bg-emerald-950/35 text-emerald-100 hover:bg-emerald-900/45'
                  : 'border-[#4a3b2f] bg-[#211813] text-[#d8cbb9] hover:border-amber-400/70'
              }`}
            >
              <span>施設強化</span>
            </button>
          )}
        </div>
      )}

      <section
        aria-label="依頼デスクと周辺開拓"
        className="game-panel relative isolate z-0 min-w-0 p-3 sm:p-4"
      >
        <div className="mb-2.5 flex flex-col gap-1.5 border-b border-[#33271e] pb-2">
          <div className="flex flex-nowrap items-center justify-between gap-1.5">
            <div
              className="inline-flex shrink-0 flex-nowrap rounded-lg border border-[#3a2c22] bg-[#16100c] p-0.5"
              role="tablist"
              aria-label="依頼表と周辺開拓の切替"
            >
              <button
                type="button"
                role="tab"
                aria-selected={deskTab === 'quests'}
                onClick={() => setDeskTab('quests')}
                className={`inline-flex min-h-[34px] shrink-0 items-center gap-1 whitespace-nowrap rounded-md text-xs font-semibold transition-colors ${
                  isMobile ? 'px-2 text-[11px]' : 'px-3 gap-1.5'
                } ${
                  deskTab === 'quests'
                    ? 'bg-amber-600/25 text-amber-200 ring-1 ring-amber-500/45'
                    : 'text-[#9c8b78] hover:text-ink'
                }`}
              >
                <ScrollText size={13} aria-hidden="true" />
                <span className="font-mono-tabular">
                  {isMobile
                    ? `依頼表 ${deskQuestCount}/${handCapacity}`
                    : `依頼表（${deskQuestCount}/${handCapacity}）`}
                </span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={deskTab === 'survey'}
                onClick={() => setDeskTab('survey')}
                className={`inline-flex min-h-[34px] shrink-0 items-center gap-1 whitespace-nowrap rounded-md text-xs font-semibold transition-colors ${
                  isMobile ? 'px-2 text-[11px]' : 'px-3 gap-1.5'
                } ${
                  deskTab === 'survey'
                    ? 'bg-sky-600/25 text-sky-200 ring-1 ring-sky-400/45'
                    : 'text-[#9c8b78] hover:text-ink'
                }`}
              >
                <Compass size={13} aria-hidden="true" />
                <span className="font-mono-tabular">
                  周辺開拓{surveyAssignedCount > 0 ? `(${surveyAssignedCount})` : ''}
                </span>
              </button>
            </div>

            {!isMobile && deskTab === 'quests' && (
              <div className="ml-auto flex flex-wrap items-center justify-end gap-2">
                <span className="font-mono-tabular text-[11px] text-[#b8a691]">
                  評判基準{' '}
                  <strong className="text-amber-300">★{effectiveStandard}</strong>
                  {effectiveStandard > townMinDiff && (
                    <>
                      {' · '}格下新規 {newBelowCount}/{NEW_BELOW_STANDARD_CAP}
                      {carriedBelowCount > 0 ? `（持越+${carriedBelowCount}）` : ''}
                    </>
                  )}
                </span>
                {deskDangerCount > 0 && (
                  <Badge tone="danger">
                    <ShieldAlert size={11} aria-hidden="true" />
                    要警戒 {deskDangerCount}件
                  </Badge>
                )}
              </div>
            )}

            {isMobile && deskTab === 'quests' && (
              <GameButton
                size="sm"
                variant="secondary"
                className="min-h-[34px] shrink-0 whitespace-nowrap !px-2.5 !text-[11px]"
                onClick={onAutoAssign}
                disabled={!canAutoAssign}
                title={
                  bossAssaultCommitted
                    ? 'ボス総力戦の予定を解除すると自動割り振りできます'
                    : isAutoAssignUnlocked
                      ? '成功率80%前後を目安に未割当の待機部隊へ通常依頼を自動で割り振ります（攻略依頼は対象外）'
                      : '街Lv.2で解放されます'
                }
              >
                <ListChecks size={12} className="shrink-0 text-amber-400" aria-hidden="true" />
                <span>{isAutoAssignUnlocked ? '自動割振' : '自動Lv.2'}</span>
              </GameButton>
            )}
          </div>

          {isMobile && deskTab === 'quests' && (
            <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1 text-[11px]">
              <span className="font-mono-tabular text-[#b8a691]">
                評判基準{' '}
                <strong className="text-amber-300">★{effectiveStandard}</strong>
                {effectiveStandard > townMinDiff && (
                  <>
                    {' · '}格下新規 {newBelowCount}/{NEW_BELOW_STANDARD_CAP}
                    {carriedBelowCount > 0 ? `（持越+${carriedBelowCount}）` : ''}
                  </>
                )}
              </span>
              {deskDangerCount > 0 && (
                <Badge tone="danger">
                  <ShieldAlert size={11} aria-hidden="true" />
                  要警戒 {deskDangerCount}件
                </Badge>
              )}
            </div>
          )}
        </div>

        {deskTab === 'quests' ? (
          <>
            {bossAssaultCommitted && (
              <div className="mb-2.5 rounded-lg border border-red-800/55 bg-red-950/30 px-3 py-1.5 text-[11px] text-red-200">
                ボス総力戦の予定中（通常依頼の割り振りは停止）
              </div>
            )}

            {sortedQuests.length === 0 ? (
              <div className="space-y-3 rounded-lg border border-dashed border-line bg-[#18120e] px-4 py-6 text-center text-xs text-[#9c8b77]">
                <p>
                  手元の依頼カードはすべてパーティーへ渡されました。そのまま派遣を実行するか、割当を調整できます。
                </p>
                <GameButton
                  size="md"
                  variant="secondary"
                  onClick={onOpenAssign}
                  className="mx-auto"
                >
                  <Users size={14} aria-hidden="true" />
                  <span>割り振り済みを確認・戻す</span>
                </GameButton>
              </div>
            ) : (
              <QuestFanDeck
                quests={sortedQuests}
                selectedQuestId={selectedQuestId}
                onSelectQuest={onSelectQuest}
              />
            )}

            {isMobile && selectedQuest && (
              <div className="mt-2 rounded-lg border border-line bg-[#19130f] p-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <DifficultyStars difficulty={selectedQuest.difficulty} variant="dark" size={10} />
                      <span className="truncate text-[11px] font-semibold text-ink">
                        {selectedQuest.title}
                      </span>
                    </div>
                    <p className="mt-0.5 font-mono-tabular text-[10px] text-ink-muted">
                      {isSiegeQuest(selectedQuest)
                        ? `攻略 累計${Math.round(selectedQuest.siegeProgress ?? 0)}% · 残り${getSiegeRemainingWeeks(selectedQuest)}週`
                        : `所要 ${selectedQuest.durationDays}週`}{' '}
                      · +{selectedQuest.rewardGold}G · 発展+
                      {selectedQuest.rewardProsperity}
                      {(selectedQuest.rewardMaterials ?? 0) > 0
                        ? ` · 資材+${selectedQuest.rewardMaterials}`
                        : ''}
                    </p>
                    <QuestStatusBadges
                      quest={selectedQuest}
                      variant="dark"
                      className="mt-1"
                    />
                    {selectedQuest.rewardEquipment && (
                      <p className="mt-0.5 inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-300">
                        <Shield size={10} aria-hidden="true" />
                        <span>
                          装備報酬: {selectedQuest.rewardEquipment.name}（+{selectedQuest.rewardEquipment.power}）
                        </span>
                      </p>
                    )}
                  </div>
                  <span className="shrink-0 rounded border border-line-strong px-1.5 py-0.5 text-[9px] text-[#c8b9a6]">
                    選択中
                  </span>
                </div>
                <div className="mt-2 grid grid-cols-2 gap-1.5">
                  <GameButton size="md" variant="secondary" onClick={onOpenQuestDetail}>
                    <ScrollText size={12} aria-hidden="true" />
                    <span>明細</span>
                  </GameButton>
                  <GameButton
                    size="md"
                    variant="primary"
                    disabled={bossAssaultCommitted}
                    onClick={onOpenAssign}
                  >
                    <Users size={12} aria-hidden="true" />
                    <span>{bossAssaultCommitted ? '総力戦予定中' : '割り振る'}</span>
                  </GameButton>
                </div>
              </div>
            )}
          </>
        ) : (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#352920] bg-[#1a130f] px-3 py-2 text-xs">
              <div className="space-y-0.5">
                <p className="font-semibold text-sky-200">
                  周辺地域の調査・開拓（1週派遣）
                </p>
                <p className="text-[11px] text-[#b4a28c]">
                  待機部隊を派遣すると開拓資材と報酬金を持ち帰り、100%踏破でボス総力戦の弱点解析が進みます。
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3 font-mono-tabular text-xs font-bold">
                {(() => {
                  const mult = getExplorerSurveyRewardMultiplier(
                    Math.round(factions.explorers ?? 50)
                  );
                  return (
                    <span
                      className={
                        mult >= 1.5
                          ? 'text-emerald-300'
                          : mult < 1
                            ? 'text-rose-300'
                            : 'text-[#cbb89e]'
                      }
                    >
                      連盟報酬倍率 ×{mult.toFixed(mult % 1 === 0 ? 1 : 2)}
                    </span>
                  );
                })()}
                <span className="text-amber-300">
                  ボス解析 +{totalIntelBonus}%
                </span>
              </div>
            </div>

            {bossAssaultCommitted && (
              <div className="rounded-lg border border-red-800/55 bg-red-950/30 px-3 py-1.5 text-[11px] text-red-200">
                ※ ボス総力戦の予定中は開拓調査へ派遣できません。
              </div>
            )}

            <div className="grid gap-2.5 sm:grid-cols-2">
              {SURVEY_REGION_ORDER.map((regionId) => {
                const meta = SURVEY_REGION_META[regionId];
                const state = surveyRegions.find((r) => r.id === regionId) ?? {
                  id: regionId,
                  progress: 0,
                  dangerAlert: 10,
                  completedCount: 0,
                };
                const unlocked = townLevel >= meta.unlockTownLevel;
                const assignedHere = readyParties.filter(
                  (p) => surveyAssignments[p.id] === regionId
                );

                return (
                  <div
                    key={regionId}
                    className={`rounded-lg border p-3 ${
                      unlocked
                        ? 'border-[#3a2d24] bg-[#1c1510]'
                        : 'border-[#2c221b] bg-[#16100c] opacity-75'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          {!unlocked && (
                            <Lock size={12} className="shrink-0 text-[#9c8b78]" aria-hidden="true" />
                          )}
                          <h3 className="truncate text-sm font-bold text-ink">
                            {meta.name}
                          </h3>
                        </div>
                        <p className="mt-0.5 text-[11px] text-[#9e8c77]">
                          {meta.subtitle}
                        </p>
                      </div>
                      <span className="shrink-0 font-mono-tabular text-[11px] font-semibold text-amber-300">
                        推奨Lv.{meta.recommendedLevel}
                      </span>
                    </div>

                    <div className="mt-2 flex flex-wrap items-center gap-2 text-[11px] text-[#cbb89e]">
                      <span className="inline-flex items-center gap-1">
                        適性:
                        {meta.elements.map((el) => (
                          <ElementSymbol key={el} element={el} size={11} showLabel={false} />
                        ))}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono-tabular text-sky-300">
                        資材+{meta.baseMaterialsYield}〜
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono-tabular text-amber-300">
                        +{meta.baseGoldYield}G
                      </span>
                    </div>

                    <div className="mt-2">
                      <div className="flex items-center justify-between text-[10px]">
                        <span className="text-[#9e8c77]">
                          調査進捗{' '}
                          {state.completedCount > 0 && (
                            <strong className="text-emerald-300">
                              （踏破{state.completedCount}回済）
                            </strong>
                          )}
                        </span>
                        <span className="font-mono-tabular font-semibold text-sky-200">
                          {state.progress}%
                        </span>
                      </div>
                      <div className="gauge-track mt-1 h-1.5 w-full">
                        <div
                          className="h-full bg-sky-400 transition-[width] duration-200"
                          style={{ width: `${Math.min(100, state.progress)}%` }}
                        />
                      </div>
                      <p className="mt-1 text-[10px] text-[#9e8c77]">{meta.bossBonusNote}</p>
                    </div>

                    {unlocked ? (
                      <div className="mt-2.5 space-y-1.5 border-t border-[#2d231b] pt-2">
                        {assignedHere.length > 0 && (
                          <div className="flex flex-wrap gap-1.5">
                            {assignedHere.map((p) => (
                              <button
                                key={p.id}
                                type="button"
                                onClick={() => onAssignSurvey(p.id, null)}
                                className="inline-flex min-h-[32px] items-center gap-1 rounded border border-sky-400/50 bg-sky-950/40 px-2 text-[11px] font-semibold text-sky-100 hover:bg-sky-900/50"
                                title="開拓派遣を取り消す"
                              >
                                <ElementSymbol element={p.element} size={11} showLabel={false} />
                                <span>{p.name}</span>
                                <X size={11} aria-hidden="true" />
                              </button>
                            ))}
                          </div>
                        )}
                        <div className="flex items-center gap-2">
                          <select
                            aria-label={`${meta.name}に派遣する部隊を選択`}
                            disabled={bossAssaultCommitted || readyParties.length === 0}
                            value=""
                            onChange={(e) => {
                              const pid = e.target.value;
                              if (pid) onAssignSurvey(pid, regionId);
                            }}
                            className="min-h-[38px] w-full rounded-md border border-[#44352a] bg-[#16100c] px-2.5 text-xs text-ink focus:border-sky-400 focus:outline-none disabled:opacity-45"
                          >
                            <option value="">
                              {readyParties.length === 0
                                ? '待機中の部隊がありません'
                                : '+ 待機部隊を開拓へ派遣する…'}
                            </option>
                            {readyParties
                              .filter((p) => surveyAssignments[p.id] !== regionId)
                              .map((p) => {
                                const hasQuests = (partyAssignments[p.id]?.length ?? 0) > 0;
                                const otherSurvey = surveyAssignments[p.id];
                                const isMatch = meta.elements.includes(p.element);
                                const note = hasQuests
                                  ? '（依頼割当中→切替）'
                                  : otherSurvey
                                    ? `（${SURVEY_REGION_META[otherSurvey].name}から移動）`
                                    : '';
                                return (
                                  <option key={p.id} value={p.id}>
                                    {p.name} Lv.{p.level}
                                    {isMatch ? ' ★適性' : ''} · 疲労{p.fatigue ?? 0}% {note}
                                  </option>
                                );
                              })}
                          </select>
                        </div>
                      </div>
                    ) : (
                      <p className="mt-2 border-t border-[#2d231b] pt-2 text-[11px] text-[#9e8c77]">
                        街Lv.{meta.unlockTownLevel}に到達すると開拓可能になります
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </section>

      {!isMobile && deskTab === 'quests' && selectedQuest && (
        <QuestParchment
          quest={selectedQuest}
          bossAssaultCommitted={bossAssaultCommitted}
          onOpenAssign={onOpenAssign}
        />
      )}
    </div>
  );
}
