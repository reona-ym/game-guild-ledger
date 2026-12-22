import {
  AlertTriangle,
  ArrowLeftRight,
  Building2,
  CheckCircle2,
  Crown,
  ScrollText,
  ShieldAlert,
  Swords,
  X,
} from 'lucide-react';
import { DEVELOPMENT_SECTOR_META } from '../../data/guildData';
import {
  ROUTE_ORDER,
  SCENARIO_ROUTES,
  type getScenarioProgress,
} from '../../data/scenarioData';
import {
  AdventurerParty,
  FactionStanding,
  GuildFacilities,
  Quest,
  ScenarioRoute,
  ScenarioTrack,
  SurveyRegionState,
} from '../../types/game';
import {
  evaluateBossAssault,
  getBossRaidDamageForQuest,
} from '../../utils/gameLogic';
import { DifficultyStars, ElementSymbol } from '../AttributeIcon';
import { GameButton } from './GameButton';
import { Badge } from './Panel';

interface ScenarioMissionCardProps {
  scenarioProgress: ReturnType<typeof getScenarioProgress>;
  scenarioQuest: Quest | null;
  parties: AdventurerParty[];
  partyAssignments: Record<string, Quest[]>;
  townLevel: number;
  bossAssaultCommitted: boolean;
  facilities?: GuildFacilities;
  factions?: FactionStanding;
  surveyRegions?: SurveyRegionState[];
  onOpenDetail: (quest: Quest) => void;
  onToggleBossAssault: () => void;
  onLaunchBossAssaultNow: () => void;
  onSwitchScenarioTrack?: (track: ScenarioTrack) => void;
  clearedRoutes?: Partial<Record<ScenarioRoute, unknown>>;
  onStartNextScenarioRoute?: (route: ScenarioRoute) => void;
}

export function ScenarioMissionCard({
  scenarioProgress,
  scenarioQuest,
  parties,
  partyAssignments,
  townLevel,
  bossAssaultCommitted,
  facilities,
  factions,
  surveyRegions,
  onOpenDetail,
  onToggleBossAssault,
  onLaunchBossAssaultNow,
  onSwitchScenarioTrack,
  clearedRoutes = {},
  onStartNextScenarioRoute,
}: ScenarioMissionCardProps) {
  if (scenarioProgress.isCampaignCompleted) {
    const remainingRoutes = ROUTE_ORDER.filter((r) => !clearedRoutes[r]);
    return (
      <section
        aria-label="メインシナリオ"
        className="space-y-2.5 rounded-xl border border-amber-500/45 bg-gradient-to-r from-[#241b12]/95 to-[#1b140f]/95 px-3.5 py-3 shadow-md"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-bold text-amber-200">
            <Crown size={15} className="shrink-0 text-amber-300" aria-hidden="true" />
            <span>
              シナリオ制覇 ·{' '}
              {scenarioProgress.routeDef?.routeTitle ?? '全5章'}
            </span>
          </div>
          <Badge tone="brass">
            制覇 {ROUTE_ORDER.length - remainingRoutes.length}/{ROUTE_ORDER.length}
          </Badge>
        </div>

        {remainingRoutes.length > 0 && onStartNextScenarioRoute ? (
          <div className="space-y-1.5 border-t border-amber-900/45 pt-2">
            <p className="text-[11px] text-[#d8cbb9]">
              現在のギルド・部隊・施設・人脈を引き継いで、別のシナリオルートを開始できます：
            </p>
            <div className="flex flex-wrap gap-1.5">
              {ROUTE_ORDER.map((route) => {
                const isCleared = Boolean(clearedRoutes[route]);
                const def = SCENARIO_ROUTES[route];
                return (
                  <button
                    key={route}
                    type="button"
                    disabled={isCleared}
                    onClick={() => onStartNextScenarioRoute(route)}
                    className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-md border px-2.5 text-[11px] font-semibold transition-colors disabled:cursor-default disabled:opacity-50 ${
                      isCleared
                        ? 'border-emerald-700/45 bg-emerald-950/25 text-emerald-300'
                        : 'border-amber-400/55 bg-amber-600/20 text-amber-100 hover:bg-amber-600/35'
                    }`}
                  >
                    <ElementSymbol element={route} size={12} showLabel={false} />
                    <span>{def.routeTitle}</span>
                    {isCleared && (
                      <span className="text-[10px] text-emerald-300">済</span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          <p className="text-[11px] text-emerald-300">
            全6ルートのシナリオを制覇しました！引き続きギルド運営を楽しめます。
          </p>
        )}
      </section>
    );
  }

  // Check if the current prerequisite scenario quest is currently assigned to a party or on mission
  const activeKey = scenarioProgress.activeQuestTemplate?.scenarioKey;
  const isPrereqInProgress = Boolean(
    !scenarioQuest &&
      activeKey &&
      (Object.values(partyAssignments)
        .flat()
        .some((q) => q.scenarioKey === activeKey) ||
        parties.some(
          (p) =>
            p.condition === 'on_mission' &&
            p.activeMission?.quests.some((q) => q.scenarioKey === activeKey)
        ))
  );

  if (scenarioQuest?.isBoss) {
    const assessment = evaluateBossAssault(parties, scenarioQuest, townLevel, {
      facilities,
      factions,
      surveyRegions,
    });
    const raid = getBossRaidDamageForQuest(scenarioQuest);
    const rateColor =
      assessment.successRate >= 85
        ? 'text-emerald-300'
        : assessment.successRate >= 65
          ? 'text-amber-300'
          : 'text-rose-300';

    return (
      <section
        aria-label="メインシナリオ・討伐決戦"
        className={`rounded-xl border p-3.5 shadow-lg sm:p-4 ${
          bossAssaultCommitted
            ? 'border-red-400 bg-gradient-to-br from-[#341616]/95 via-[#251313]/95 to-[#1b1110]/95 ring-1 ring-red-400/50'
            : 'border-red-500/65 bg-gradient-to-br from-[#2a1515]/95 via-[#211313]/95 to-[#191110]/95'
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-red-900/55 pb-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 font-display text-sm font-bold text-red-100 sm:text-base">
              <Swords size={16} className="shrink-0 text-red-400" aria-hidden="true" />
              <span>
                {scenarioProgress.isShowingAttributeChallenge
                  ? '属性試練 · 討伐決戦（1週総力戦）'
                  : 'メインシナリオ · 討伐決戦（1週総力戦）'}
              </span>
            </span>
            <Badge tone="danger">
              第{scenarioProgress.currentChapterDef.chapter}章 ボス
            </Badge>
            {bossAssaultCommitted && (
              <Badge tone="brass">
                <CheckCircle2 size={11} aria-hidden="true" />
                出撃セット済み
              </Badge>
            )}
          </div>
          <div className="flex items-center gap-2 font-mono-tabular text-[11px] text-red-200/90">
            <DifficultyStars difficulty={scenarioQuest.difficulty} variant="dark" size={11} />
            <span>推奨Lv.{scenarioQuest.bossTargetLevel ?? 2}</span>
            <span>·</span>
            <span>所要 1週</span>
          </div>
        </div>

        <div className="mt-2.5 flex flex-col gap-2.5 lg:flex-row lg:items-start lg:justify-between">
          <div className="min-w-0 flex-1 space-y-1.5">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
              <h3 className="font-display text-base font-bold text-white sm:text-lg">
                {scenarioQuest.title}
              </h3>
              <span className="inline-flex items-center gap-1 rounded border border-red-800/70 bg-[#1a0e0e] px-1.5 py-0.5 text-[11px] text-red-100">
                弱点:
                <ElementSymbol element={scenarioQuest.weakness} size={12} />
              </span>
            </div>
            <p className="text-xs leading-relaxed text-[#e8d6d0]">
              {scenarioQuest.description}
            </p>
            <p className="font-mono-tabular text-[11px] text-amber-200/90">
              報酬: +{scenarioQuest.rewardGold}G · 発展+{scenarioQuest.rewardProsperity} ·
              総経験値+{scenarioQuest.rewardExp}（参戦部隊で分配）
            </p>
          </div>

          <div className="shrink-0 rounded-lg border border-red-900/60 bg-[#160d0d]/95 p-2.5 lg:w-[290px]">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="font-semibold text-[#e6d6d2]">
                参戦待機: <strong className="font-mono-tabular text-white">{assessment.readyCount}/{assessment.expectedFullCount}組</strong>
              </span>
              <span className={`font-mono-tabular text-sm font-bold ${rateColor}`}>
                討伐率 {assessment.successRate}%
              </span>
            </div>

            <div className="mt-1.5 flex flex-wrap gap-1">
              {parties.map((p) => {
                const isReady = p.condition === 'ready';
                const matched = p.element === scenarioQuest.weakness;
                return (
                  <span
                    key={p.id}
                    className={`inline-flex items-center gap-1 rounded border px-1.5 py-0.5 text-[10px] font-medium ${
                      isReady
                        ? matched
                          ? 'border-amber-400/60 bg-amber-950/50 text-amber-100'
                          : 'border-emerald-700/60 bg-emerald-950/35 text-emerald-100'
                        : 'border-[#3c2b29] bg-[#1e1515] text-[#9b8682] opacity-75'
                    }`}
                  >
                    <ElementSymbol element={p.element} size={10} showLabel={false} />
                    <span className="max-w-[96px] truncate">{p.name}</span>
                    <span className="font-mono-tabular">
                      {isReady
                        ? `Lv.${p.level}${matched ? '★' : ''}`
                        : p.condition === 'on_mission'
                          ? `遠征(${p.activeMission?.daysRemaining ?? 1}週)`
                          : `療養(${p.recoveryDays}週)`}
                    </span>
                  </span>
                );
              })}
            </div>

            {(assessment.requiredGearPower ?? 0) > 0 && (
              <div
                className={`mt-1.5 flex items-center justify-between gap-2 rounded border px-2 py-1 font-mono-tabular text-[10px] ${
                  (assessment.gearShortfallPenaltyPct ?? 0) > 0
                    ? 'border-rose-500/45 bg-rose-950/35 text-rose-200'
                    : 'border-emerald-500/40 bg-emerald-950/30 text-emerald-200'
                }`}
              >
                <span>
                  装備平均 {assessment.avgGearPower ?? 0} / 目標 {assessment.requiredGearPower}
                  {(assessment.keepsakeExemptCount ?? 0) > 0 ? '（思い出免除）' : ''}
                </span>
                <span className="font-bold">
                  {(assessment.gearShortfallPenaltyPct ?? 0) > 0
                    ? `不足 -${assessment.gearShortfallPenaltyPct}%`
                    : '達成'}
                </span>
              </div>
            )}

            <p className="mt-1.5 text-[10px] leading-snug text-[#d6c2bc]">
              {assessment.adviceText}
              {(assessment.surveyIntelBonusPct ?? 0) > 0 && (
                <span className="ml-1 font-mono-tabular font-semibold text-sky-300">
                  （開拓・情報解析 +{assessment.surveyIntelBonusPct}%）
                </span>
              )}
              {assessment.wipeoutRiskPercent > 0 && (
                <span className="ml-1 font-semibold text-rose-300">
                  （敗退時 全滅危険 {assessment.wipeoutRiskPercent}%）
                </span>
              )}
            </p>
          </div>
        </div>

        <div
          className={`mt-2.5 flex flex-wrap items-center justify-between gap-2 rounded-lg border px-2.5 py-1.5 text-[11px] ${
            raid.isApproaching
              ? 'border-orange-600/55 bg-orange-950/40 text-orange-200'
              : 'border-red-700/65 bg-red-950/55 text-red-100'
          }`}
        >
          <span className="inline-flex items-center gap-1.5 font-semibold">
            {raid.isApproaching ? (
              <AlertTriangle size={13} className="shrink-0 text-orange-300" aria-hidden="true" />
            ) : (
              <ShieldAlert size={13} className="shrink-0 text-red-300" aria-hidden="true" />
            )}
            <span>
              {raid.isApproaching
                ? `接近警告（第1週）: 今週挑まないと脅威+${raid.threatAdded}%・評判-${raid.repPenalty}（翌週から発展-${raid.tomorrowDamage}の襲撃）`
                : `襲撃中（${raid.raidDays}週目 · ${raid.multiplier}倍）: 放置・敗退で街発展-${raid.damage}＆脅威+${raid.threatAdded}%＆評判-${raid.repPenalty}`}
            </span>
          </span>
        </div>

        <div className="mt-2.5 flex flex-wrap items-center justify-end gap-2">
          <GameButton
            size="md"
            variant="secondary"
            onClick={() => onOpenDetail(scenarioQuest)}
          >
            <ScrollText size={13} aria-hidden="true" />
            <span>詳細</span>
          </GameButton>

          {bossAssaultCommitted ? (
            <>
              <GameButton
                size="md"
                variant="secondary"
                onClick={onToggleBossAssault}
              >
                <X size={13} aria-hidden="true" />
                <span>出撃予定を取り消す</span>
              </GameButton>
              <GameButton
                size="md"
                variant="danger"
                disabled={assessment.readyCount === 0}
                onClick={onLaunchBossAssaultNow}
              >
                <Swords size={14} aria-hidden="true" />
                <span>今すぐ総力戦に出撃（{assessment.readyCount}組）</span>
              </GameButton>
            </>
          ) : (
            <GameButton
              size="md"
              variant="danger"
              disabled={assessment.readyCount === 0}
              onClick={onToggleBossAssault}
            >
              <Swords size={14} aria-hidden="true" />
              <span>
                {assessment.readyCount === 0
                  ? '待機部隊なし（帰還・回復待ち）'
                  : `全待機PTで討伐へセット（${assessment.readyCount}/${assessment.expectedFullCount}組 · 1週）`}
              </span>
            </GameButton>
          )}
        </div>
      </section>
    );
  }

  if (
    !isPrereqInProgress &&
    onSwitchScenarioTrack &&
    scenarioProgress.canSwitchToAttributeChallenge &&
    scenarioProgress.highestUndefeatedAttributeOffer
  ) {
    return (
      <section
        aria-label="属性試練の切替"
        className="rounded-xl border border-amber-500/45 bg-[#1c1612]/90 px-3.5 py-2"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="text-amber-200/90">
            未討伐の最高属性「
            {
              DEVELOPMENT_SECTOR_META[
                scenarioProgress.highestUndefeatedAttributeOffer.route
              ].label
            }
            （
            <span className="font-mono-tabular">
              {scenarioProgress.highestUndefeatedAttributeOffer.currentValue}
            </span>
            ）」の★4試練を手元の依頼表へ受け取れます
          </span>
          <button
            type="button"
            onClick={() =>
              onSwitchScenarioTrack(
                scenarioProgress.highestUndefeatedAttributeOffer!.route
              )
            }
            className="inline-flex items-center gap-1 rounded border border-amber-500/45 bg-amber-950/35 px-2.5 py-1 text-[11px] font-semibold text-amber-200 transition-colors hover:bg-amber-900/45"
          >
            <ArrowLeftRight size={11} aria-hidden="true" />
            <span>
              {
                scenarioProgress.highestUndefeatedAttributeOffer.routeDef
                  .routeTitle
              }
              （★4）へ切替
            </span>
          </button>
        </div>
      </section>
    );
  }

  if (
    !isPrereqInProgress &&
    onSwitchScenarioTrack &&
    scenarioProgress.canSwitchToMainStory
  ) {
    return (
      <section
        aria-label="主目標への切替"
        className="rounded-xl border border-emerald-500/45 bg-[#151e18]/90 px-3.5 py-2"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="text-emerald-200/90">
            他属性の第3章試練（★4）を手元の依頼表に配っています
          </span>
          <button
            type="button"
            onClick={() => onSwitchScenarioTrack('main')}
            className="inline-flex items-center gap-1 rounded border border-emerald-500/45 bg-emerald-950/35 px-2.5 py-1 text-[11px] font-semibold text-emerald-200 transition-colors hover:bg-emerald-900/45"
          >
            <ArrowLeftRight size={11} aria-hidden="true" />
            <span>主目標（第4・最終章）へ戻る</span>
          </button>
        </div>
      </section>
    );
  }

  if (scenarioProgress.waitingForTownLevel) {
    const nextChapterNum = Math.min(5, scenarioProgress.currentChapterDef.chapter + 1);
    return (
      <section
        aria-label="メインシナリオ・開放待ち"
        className="rounded-xl border border-line bg-[#1c1612]/90 px-3.5 py-2.5"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2 font-semibold text-amber-200">
            <Building2 size={14} className="shrink-0 text-amber-400" aria-hidden="true" />
            <span>
              次のメインシナリオ（第{nextChapterNum}章{nextChapterNum === 3 ? ' · 属性試練' : ''}）：
              街Lv.{scenarioProgress.waitingForTownLevel} 到達で解放
            </span>
          </div>
          <span className="text-[11px] text-[#bba993]">
            通常の依頼達成や街への投資で発展度を高めましょう
          </span>
        </div>
      </section>
    );
  }

  if (scenarioProgress.waitingForAttributeThreshold) {
    const { topSector, currentValue, requiredValue } =
      scenarioProgress.waitingForAttributeThreshold;
    const topLabel = DEVELOPMENT_SECTOR_META[topSector].label;
    return (
      <section
        aria-label="メインシナリオ・属性試練開放条件"
        className="rounded-xl border border-amber-500/45 bg-[#1e1712]/95 px-3.5 py-2.5"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex flex-wrap items-center gap-2 font-semibold text-amber-200">
            <ElementSymbol element={topSector} size={14} showLabel={false} />
            <span>
              第3章（属性試練）解放条件：いずれかの属性を{' '}
              <span className="font-mono-tabular">{requiredValue}</span> 以上に育成（現在最高：{topLabel}{' '}
              <span className="font-mono-tabular">{currentValue}/{requiredValue}</span>）
            </span>
          </div>
          <span className="text-[11px] text-[#bba993]">
            街への投資や対象分野の依頼達成で★4前提任務が届きます
          </span>
        </div>
      </section>
    );
  }

  return null;
}
