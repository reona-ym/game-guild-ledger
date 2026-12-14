import { Crown, Flag, Swords } from 'lucide-react';
import type { getScenarioProgress } from '../../data/scenarioData';

type ScenarioProgress = ReturnType<typeof getScenarioProgress>;

interface ChapterObjectiveCardProps {
  scenarioProgress: ScenarioProgress;
  activeBossInProgress: boolean;
  compact?: boolean;
  className?: string;
}

export function ChapterObjectiveCard({
  scenarioProgress,
  activeBossInProgress,
  compact = false,
  className = '',
}: ChapterObjectiveCardProps) {
  return (
    <div
      className={`rounded-xl border ${
        activeBossInProgress
          ? 'border-red-500/60 bg-[#271515]/95'
          : 'border-line bg-[#1e1712]/95'
      } ${compact ? 'px-3 py-2' : 'p-3.5'} ${className}`}
    >
      <div
        className={`flex items-center justify-between gap-2 ${
          compact ? '' : 'border-b border-[#33271e] pb-2'
        }`}
      >
        <span className="inline-flex min-w-0 items-center gap-1.5 font-display text-sm font-bold text-ink">
          {activeBossInProgress ? (
            <Swords size={15} className="shrink-0 text-red-400" aria-hidden="true" />
          ) : scenarioProgress.isCampaignCompleted ? (
            <Crown size={15} className="shrink-0 text-amber-300" aria-hidden="true" />
          ) : (
            <Flag size={15} className="shrink-0 text-emerald-400" aria-hidden="true" />
          )}
          <span className={compact ? 'truncate' : ''}>
            {compact
              ? scenarioProgress.currentChapterDef.title
              : '現在の目標'}
          </span>
        </span>
        <span className="shrink-0 font-mono-tabular text-[11px] font-semibold text-amber-300">
          {scenarioProgress.isCampaignCompleted
            ? '全章制覇'
            : compact
              ? scenarioProgress.waitingForTownLevel
                ? `街Lv.${scenarioProgress.waitingForTownLevel}待ち`
                : scenarioProgress.isBossUnlocked
                  ? '討伐目標'
                  : `${scenarioProgress.completedPrereqCount}/${scenarioProgress.totalPrereqCount}`
              : `第${scenarioProgress.currentChapterDef.chapter}章 / 全5章`}
        </span>
      </div>

      {!compact && (
        <>
          <p className="mt-2 text-xs font-bold leading-snug text-ink">
            {scenarioProgress.currentChapterDef.title}
          </p>
          <p className="mt-1 text-[11px] leading-relaxed text-[#c7b6a1]">
            {scenarioProgress.currentChapterDef.goalSummary}
          </p>
        </>
      )}

      <div
        className={`rounded-lg border border-line bg-[#16110d] px-2.5 text-[11px] leading-snug ${
          compact ? 'mt-1 py-1' : 'mt-2.5 py-2'
        }`}
      >
        {scenarioProgress.isCampaignCompleted ? (
          <span className="font-semibold text-amber-300">
            災厄の古龍を討伐済み · 自由運営中
          </span>
        ) : scenarioProgress.waitingForTownLevel ? (
          <span className="font-semibold text-amber-300">
            次の章：街Lv.{scenarioProgress.waitingForTownLevel} に発展させる
          </span>
        ) : scenarioProgress.isBossUnlocked ? (
          <span className="font-semibold text-red-300">
            討伐目標出現中：{scenarioProgress.currentChapterDef.enemyName}
          </span>
        ) : (
          <span className="text-emerald-300">
            連続任務 {scenarioProgress.completedPrereqCount}/
            {scenarioProgress.totalPrereqCount} ·{' '}
            {scenarioProgress.activeQuestTemplate?.title}
          </span>
        )}
      </div>
    </div>
  );
}
