import { Crown, Flag, Swords } from 'lucide-react';
import { DEVELOPMENT_SECTOR_META } from '../../data/guildData';
import {
  ATTRIBUTE_TRIAL_THRESHOLD,
  getScenarioProgress,
  SCENARIO_ROUTES,
} from '../../data/scenarioData';
import { ScenarioRoute, TownDevelopment } from '../../types/game';
import { ElementSymbol } from '../AttributeIcon';

type ScenarioProgress = ReturnType<typeof getScenarioProgress>;

interface ChapterObjectiveCardProps {
  scenarioProgress: ScenarioProgress;
  activeBossInProgress: boolean;
  bossAssaultCommitted?: boolean;
  recommendedRoute?: ScenarioRoute;
  development?: TownDevelopment;
  compact?: boolean;
  className?: string;
}

export function ChapterObjectiveCard({
  scenarioProgress,
  activeBossInProgress,
  bossAssaultCommitted = false,
  recommendedRoute = 'fire',
  development,
  compact = false,
  className = '',
}: ChapterObjectiveCardProps) {
  const activeRouteDef = scenarioProgress.routeDef;
  const displayRoute = scenarioProgress.activeDisplayRoute ?? recommendedRoute;
  const displayRouteDef = SCENARIO_ROUTES[displayRoute];
  const topSectorValue = development?.[recommendedRoute] ?? 0;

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
                : scenarioProgress.waitingForAttributeThreshold
                  ? `属性${scenarioProgress.waitingForAttributeThreshold.currentValue}/${scenarioProgress.waitingForAttributeThreshold.requiredValue}`
                  : scenarioProgress.waitingForPrereqPower
                    ? `前提戦力${scenarioProgress.waitingForPrereqPower.current}/${scenarioProgress.waitingForPrereqPower.required}`
                    : scenarioProgress.waitingForPrereqInterval
                      ? `あと${scenarioProgress.waitingForPrereqInterval.weeksRemaining}週`
                      : scenarioProgress.waitingForBossInterval
                        ? `ボスあと${scenarioProgress.waitingForBossInterval.weeksRemaining}週`
                        : scenarioProgress.isBossUnlocked
                          ? bossAssaultCommitted
                            ? '総力戦予定'
                            : '討伐目標'
                          : `${scenarioProgress.completedPrereqCount}/${scenarioProgress.totalPrereqCount}`
              : `第${scenarioProgress.currentChapterDef.chapter}章 / 全5章`}
        </span>
      </div>

      {activeRouteDef ? (
        <div
          className={`flex flex-wrap items-center justify-between gap-1.5 text-[11px] font-semibold text-amber-200 ${
            compact ? 'mt-1' : 'mt-2'
          }`}
        >
          <span className="inline-flex min-w-0 items-center gap-1.5">
            <ElementSymbol element={activeRouteDef.route} size={12} showLabel={false} />
            <span className="truncate">{activeRouteDef.routeTitle}</span>
            {scenarioProgress.isShowingAttributeChallenge &&
              scenarioProgress.activeDisplayRoute &&
              scenarioProgress.activeDisplayRoute !== activeRouteDef.route && (
                <span className="shrink-0 text-[10px] font-normal text-emerald-300">
                  （試練中：{DEVELOPMENT_SECTOR_META[scenarioProgress.activeDisplayRoute].label}）
                </span>
              )}
          </span>
          <span className="shrink-0 font-mono-tabular text-[10px] font-normal text-[#bba993]">
            属性ボス {scenarioProgress.defeatedAttributeRoutes.length}/6
          </span>
        </div>
      ) : (
        <div
          className={`flex items-center gap-1.5 text-[10px] text-[#c7b6a1] ${
            compact ? 'mt-1' : 'mt-2'
          }`}
        >
          <ElementSymbol element={displayRoute} size={11} showLabel={false} />
          <span className="truncate">
            {scenarioProgress.isShowingAttributeChallenge
              ? `第3章属性試練：${displayRouteDef.routeTitle}`
              : scenarioProgress.waitingForAttributeThreshold
                ? `Lv.3達成 · 現最高 ${DEVELOPMENT_SECTOR_META[recommendedRoute].label} ${scenarioProgress.waitingForAttributeThreshold.currentValue}/${ATTRIBUTE_TRIAL_THRESHOLD}`
                : compact
                  ? `第2章まで共通 · 街Lv.3＆属性${ATTRIBUTE_TRIAL_THRESHOLD}で試練へ`
                  : `第2章まで共通 · 街Lv.3＆属性${ATTRIBUTE_TRIAL_THRESHOLD}以上で属性試練（現最高：${DEVELOPMENT_SECTOR_META[recommendedRoute].label}${development ? ` ${topSectorValue}` : ''}）`}
          </span>
        </div>
      )}

      {!compact && (
        <>
          <p className="mt-1.5 text-xs font-bold leading-snug text-ink">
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
            {activeRouteDef?.routeTitle ?? '最終章'} 制覇済み
          </span>
        ) : scenarioProgress.waitingForTownLevel ? (
          <span className="font-semibold text-amber-300">
            次の章：街Lv.{scenarioProgress.waitingForTownLevel} に発展させる
          </span>
        ) : scenarioProgress.waitingForAttributeThreshold ? (
          <span className="font-semibold text-amber-300">
            第3章解放：いずれかの属性を {scenarioProgress.waitingForAttributeThreshold.requiredValue} 以上にする
          </span>
        ) : scenarioProgress.waitingForPrereqPower ? (
          <div className="space-y-1">
            <div className="flex flex-wrap items-center justify-between gap-1 font-semibold text-sky-300">
              <span>育成フェーズ · 必須任務の解放待ち</span>
              <span className="font-mono-tabular">
                前提戦力 {scenarioProgress.waitingForPrereqPower.current} / {scenarioProgress.waitingForPrereqPower.required}
              </span>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-sm bg-[#251d17]">
              <div
                className="h-full bg-sky-400 transition-all"
                style={{
                  width: `${Math.min(
                    100,
                    Math.round(
                      (scenarioProgress.waitingForPrereqPower.current /
                        Math.max(1, scenarioProgress.waitingForPrereqPower.required)) *
                        100
                    )
                  )}%`,
                }}
              />
            </div>
            <p className="font-mono-tabular text-[10px] text-[#bba993]">
              換算Lv {scenarioProgress.waitingForPrereqPower.countedLevelSum}/{scenarioProgress.waitingForPrereqPower.maxCountedLevelSum}（各PT上限Lv.4） · 装備戦力 {scenarioProgress.waitingForPrereqPower.totalAvgGearPower}
            </p>
          </div>
        ) : scenarioProgress.waitingForPrereqInterval ? (
          <span className="font-semibold text-emerald-300">
            {scenarioProgress.currentChapterDef.chapter === 1 &&
            scenarioProgress.completedPrereqCount === 0
              ? `最初の必須依頼まであと ${scenarioProgress.waitingForPrereqInterval.weeksRemaining}週`
              : `次の必須依頼まであと ${scenarioProgress.waitingForPrereqInterval.weeksRemaining}週（準備・育成期間）`}
          </span>
        ) : scenarioProgress.waitingForBossInterval ? (
          <span className="font-semibold text-amber-300">
            討伐目標の出現まであと {scenarioProgress.waitingForBossInterval.weeksRemaining}週（準備期間）
          </span>
        ) : scenarioProgress.isBossUnlocked ? (
          <span className="font-semibold text-red-300">
            {bossAssaultCommitted ? '総力戦出撃予定：' : '討伐目標出現中：'}
            {scenarioProgress.currentChapterDef.enemyName}
          </span>
        ) : (
          <span className="text-emerald-300">
            前提任務 {scenarioProgress.completedPrereqCount}/
            {scenarioProgress.totalPrereqCount} ·{' '}
            {scenarioProgress.activeQuestTemplate?.title}
          </span>
        )}
      </div>
    </div>
  );
}
