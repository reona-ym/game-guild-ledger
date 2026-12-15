import { ListChecks, RefreshCw, ScrollText, ShieldAlert, Users } from 'lucide-react';
import type { getScenarioProgress } from '../../data/scenarioData';
import { AdventurerParty, Quest, ScenarioRoute, ScenarioTrack } from '../../types/game';
import { DifficultyStars } from '../AttributeIcon';
import { ChapterObjectiveCard } from './ChapterObjectiveCard';
import { GameButton } from './GameButton';
import { Badge } from './Panel';
import { PartyContractNotice } from './PartyContractNotice';
import { PartyInjuryNotice } from './PartyInjuryNotice';
import { QuestFanDeck } from '../QuestFanDeck';
import { QuestParchment } from './QuestParchment';
import { ScenarioMissionCard } from './ScenarioMissionCard';
import { TutorialTip } from './TutorialTip';

interface DeskViewProps {
  variant: 'desktop' | 'mobile';
  scenarioProgress: ReturnType<typeof getScenarioProgress>;
  recommendedRoute?: ScenarioRoute;
  activeBossInProgress: boolean;
  scenarioQuest: Quest | null;
  parties: AdventurerParty[];
  partyAssignments: Record<string, Quest[]>;
  townLevel: number;
  bossAssaultCommitted: boolean;
  onOpenScenarioDetail: (quest: Quest) => void;
  onToggleBossAssault: () => void;
  onLaunchBossAssaultNow: () => void;
  onSwitchScenarioTrack?: (track: ScenarioTrack) => void;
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
  swapCost: number;
  dailySwapCount: number;
  onSwapQuest: () => void;
  openPartySlots: number;
  freeRecruitTickets: number;
  onOpenScout: () => void;
  injuredParties: AdventurerParty[];
  healCost: number;
  onOpenParty: () => void;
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
  bossAssaultCommitted,
  onOpenScenarioDetail,
  onToggleBossAssault,
  onLaunchBossAssaultNow,
  onSwitchScenarioTrack,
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
  swapCost,
  dailySwapCount,
  onSwapQuest,
  openPartySlots,
  freeRecruitTickets,
  onOpenScout,
  injuredParties,
  healCost,
  onOpenParty,
}: DeskViewProps) {
  const isMobile = variant === 'mobile';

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

      <ScenarioMissionCard
        scenarioProgress={scenarioProgress}
        scenarioQuest={scenarioQuest}
        parties={parties}
        partyAssignments={partyAssignments}
        townLevel={townLevel}
        bossAssaultCommitted={bossAssaultCommitted}
        onOpenDetail={onOpenScenarioDetail}
        onToggleBossAssault={onToggleBossAssault}
        onLaunchBossAssaultNow={onLaunchBossAssaultNow}
        onSwitchScenarioTrack={onSwitchScenarioTrack}
      />

      <section
        aria-label="手元の依頼カード"
        className="game-panel min-w-0 p-3 sm:p-4"
      >
        <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2 border-b border-[#33271e] pb-2">
          <div className="flex min-w-0 basis-full flex-wrap items-center gap-x-2 gap-y-1 sm:basis-auto sm:flex-1 sm:gap-x-3">
            <h2 className="font-display text-sm font-bold text-ink sm:text-base whitespace-nowrap">
              手元の依頼表（{deskQuestCount}/{handCapacity}枚）
            </h2>
            <Badge tone="neutral">重要度順</Badge>
            {deskDangerCount > 0 && (
              <Badge tone="danger">
                <ShieldAlert size={11} aria-hidden="true" />
                要警戒 {deskDangerCount}件
              </Badge>
            )}
          </div>

          {isMobile && (
            <GameButton
              size="md"
              variant="secondary"
              className="ml-auto"
              onClick={onAutoAssign}
              disabled={!canAutoAssign}
              title={
                bossAssaultCommitted
                  ? 'ボス総力戦の予定を解除すると自動割り振りできます'
                  : isAutoAssignUnlocked
                    ? '成功率80%前後を目安に未割当の待機部隊へ自動で割り振ります'
                    : '街Lv.2で解放されます'
              }
            >
              <ListChecks size={12} className="text-amber-400" aria-hidden="true" />
              <span>{isAutoAssignUnlocked ? '自動割り振り' : '自動（Lv.2〜）'}</span>
            </GameButton>
          )}
        </div>

        {bossAssaultCommitted && (
          <div className="mb-2.5 rounded-lg border border-red-800/55 bg-red-950/30 px-3 py-1.5 text-[11px] text-red-200">
            ※ ボス総力戦の予定中です。通常依頼への割り振りは停止中ですが、厄介ごとの処理や依頼の差し替えは実行できます。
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
                  所要 {selectedQuest.durationDays}日 · +{selectedQuest.rewardGold}G · 発展+
                  {selectedQuest.rewardProsperity}
                  {selectedQuest.designatedPartyName ? ` · ${selectedQuest.designatedPartyName}専用` : ''}
                </p>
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
            {!selectedQuest.isScenario && (
              <button
                type="button"
                disabled={gold < swapCost}
                onClick={onSwapQuest}
                className={`mt-1.5 inline-flex min-h-[38px] w-full items-center justify-center gap-1.5 rounded-md border px-2.5 text-[11px] font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-45 ${
                  selectedQuest.isTrouble
                    ? 'border-orange-500/55 bg-orange-950/35 text-orange-200 hover:bg-orange-950/55'
                    : selectedQuest.designatedPartyId
                      ? 'border-purple-500/50 bg-purple-950/30 text-purple-200 hover:bg-purple-950/50'
                      : 'border-line bg-[#241b15] text-[#d8cbb9] hover:border-amber-500/50'
                }`}
              >
                <RefreshCw size={11} aria-hidden="true" />
                <span>
                  {selectedQuest.isTrouble
                    ? `報酬を上乗せして他にまわす（${swapCost}G）`
                    : selectedQuest.designatedPartyId
                      ? `キャンセル料を払って断る（${swapCost}G）`
                      : `他の依頼を探す（${swapCost}G）`}
                </span>
              </button>
            )}
          </div>
        )}
      </section>

      {!isMobile && selectedQuest && (
        <QuestParchment
          quest={selectedQuest}
          gold={gold}
          swapCost={swapCost}
          dailySwapCount={dailySwapCount}
          bossAssaultCommitted={bossAssaultCommitted}
          onOpenAssign={onOpenAssign}
          onSwapQuest={onSwapQuest}
        />
      )}
    </div>
  );
}
