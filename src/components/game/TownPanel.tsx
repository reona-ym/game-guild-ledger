import { useEffect, useState } from 'react';
import {
  Building2,
  ChevronRight,
  Coins,
  Flag,
  ListOrdered,
  MapPinned,
  Star,
} from 'lucide-react';
import {
  DEVELOPMENT_SECTOR_META,
  ELEMENT_INFO,
  TOWN_STAGES,
} from '../../data/guildData';
import {
  ATTRIBUTE_TRIAL_THRESHOLD,
  SCENARIO_ROUTES,
} from '../../data/scenarioData';
import {
  DevelopmentSector,
  ScenarioRoute,
  TownDevelopment,
} from '../../types/game';
import {
  getBaseInvestCost,
  getQuestCategoryWeights,
  getSectorInvestCost,
  getTownSettlementLabel,
  getTownStage,
} from '../../utils/gameLogic';
import { ElementSymbol } from '../AttributeIcon';
import { GameButton } from './GameButton';
import { Panel } from './Panel';
import { StageListSheet } from './StageListSheet';
import { SECTOR_ORDER, TownInvestSheet } from './TownInvestSheet';

interface TownPanelProps {
  townLevel: number;
  prosperity: number;
  development: TownDevelopment;
  sectorInvestCounts: TownDevelopment;
  scenarioRoute?: ScenarioRoute | null;
  recommendedRoute?: ScenarioRoute;
  day: number;
  gold: number;
  investProsperityGain: number;
  onInvestSector: (sector: DevelopmentSector) => void;
  onOpenHelp: () => void;
  onModalOpenChange?: (open: boolean) => void;
}

export function TownPanel({
  townLevel,
  prosperity,
  development,
  sectorInvestCounts,
  scenarioRoute = null,
  recommendedRoute = 'fire',
  day,
  gold,
  investProsperityGain,
  onInvestSector,
  onOpenHelp,
  onModalOpenChange,
}: TownPanelProps) {
  const [imgError, setImgError] = useState(false);
  const [isInvestOpen, setIsInvestOpen] = useState(false);
  const [isStagesOpen, setIsStagesOpen] = useState(false);

  useEffect(() => {
    onModalOpenChange?.(isInvestOpen || isStagesOpen);
    return () => onModalOpenChange?.(false);
  }, [isInvestOpen, isStagesOpen, onModalOpenChange]);

  const currentStage = getTownStage(townLevel);
  const nextStage = TOWN_STAGES.find((s) => s.level === townLevel + 1) ?? null;
  const stageBase = currentStage.minProsperity;
  const stageTarget = currentStage.nextProsperity ?? currentStage.minProsperity + 200;
  const progressPct = nextStage
    ? Math.max(
        0,
        Math.min(
          100,
          Math.round(((prosperity - stageBase) / (stageTarget - stageBase)) * 100)
        )
      )
    : 100;

  const { sharesPct } = getQuestCategoryWeights(development);
  const currentBaseCost = getBaseInvestCost(townLevel);
  const maxSectorValue = Math.max(100, ...SECTOR_ORDER.map((s) => development[s]));
  const avgSectorValue = Math.round(
    SECTOR_ORDER.reduce((sum, s) => sum + development[s], 0) / SECTOR_ORDER.length
  );
  const avgMarkerPct = Math.min(
    98,
    Math.max(2, Math.round((avgSectorValue / maxSectorValue) * 100))
  );
  const affordableSectorCount = SECTOR_ORDER.filter(
    (sector) => gold >= getSectorInvestCost(sectorInvestCounts[sector] ?? 0, townLevel)
  ).length;
  const activeRouteDef = scenarioRoute ? SCENARIO_ROUTES[scenarioRoute] : null;
  const forecastRouteDef = SCENARIO_ROUTES[recommendedRoute];

  return (
    <>
      <Panel
        className="overflow-hidden"
        bodyClassName="p-0"
        title={`${getTownSettlementLabel(townLevel)}の様子`}
        icon={<Building2 size={15} className="text-amber-400" aria-hidden="true" />}
        actions={
          <span className="font-mono-tabular text-[11px] font-semibold text-amber-300">
            Lv.{townLevel}
          </span>
        }
      >
        <div className="relative h-24 w-full overflow-hidden border-b border-[#33271e] bg-frame sm:h-32 lg:h-24">
          {!imgError ? (
            <img
              src={currentStage.imagePath}
              alt={currentStage.title}
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#2b2118] to-[#18120d] p-3 text-center">
              <Building2 size={22} className="mb-0.5 text-amber-400" />
              <p className="font-display text-sm font-bold">{currentStage.title}</p>
            </div>
          )}
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/55 to-transparent px-3 py-1.5">
            <p className="font-display text-sm font-bold leading-snug text-white">
              {currentStage.title}
            </p>
            <p className="truncate text-[11px] text-[#ddd0bf]">
              {currentStage.subtitle} · {day}日目
            </p>
          </div>
        </div>

        <div className="space-y-2.5 p-3">
          <div>
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="text-[10px] text-[#9e8c77]">
                  {getTownSettlementLabel(townLevel)}の総合発展度
                </p>
                <p className="font-mono-tabular text-xs font-bold text-amber-300">
                  {nextStage
                    ? `${prosperity} / ${stageTarget}（あと${Math.max(0, stageTarget - prosperity)}）`
                    : `${prosperity} · 最高発展段階`}
                </p>
              </div>
              <span className="shrink-0 rounded border border-line-strong bg-panel-raised px-1.5 py-0.5 font-mono-tabular text-[10px] font-semibold text-[#d8cbb9]">
                {progressPct}%
              </span>
            </div>
            <div className="gauge-track mt-1.5 h-2 w-full">
              <div
                className="h-full bg-amber-500 transition-[width] duration-200"
                style={{ width: `${progressPct}%` }}
              />
            </div>
            <p className="mt-1 line-clamp-2 text-[10px] leading-snug text-ink-muted">
              {currentStage.unlockNote}
            </p>
          </div>

          <div className="space-y-1.5 border-t border-[#2d231b] pt-2" aria-label="分野別発展度グラフ">
            {SECTOR_ORDER.map((sector) => {
              const meta = DEVELOPMENT_SECTOR_META[sector];
              const elemInfo = ELEMENT_INFO[sector];
              const value = development[sector];
              const questShare = sharesPct[meta.targetCategory];
              const barPct = Math.max(
                3,
                Math.min(100, Math.round((value / maxSectorValue) * 100))
              );
              const isEligibleTrial =
                value >= ATTRIBUTE_TRIAL_THRESHOLD && scenarioRoute !== sector;
              const isLockedRoute = scenarioRoute === sector;
              return (
                <div
                  key={sector}
                  className="flex items-center gap-2"
                  title={`${meta.label}: ${value}（平均 ${avgSectorValue} · 依頼率 ${questShare}%）`}
                >
                  <span className="relative inline-flex shrink-0 items-center">
                    <ElementSymbol element={sector} size={13} showLabel={false} />
                  </span>
                  <div
                    className={`gauge-track relative h-2.5 flex-1 ${
                      isLockedRoute || (townLevel >= 3 && isEligibleTrial)
                        ? 'ring-1 ring-amber-400/45'
                        : ''
                    }`}
                    role="progressbar"
                    aria-label={`${meta.label}の発展度 ${value}`}
                    aria-valuenow={value}
                    aria-valuemin={0}
                    aria-valuemax={maxSectorValue}
                  >
                    <div
                      className="h-full transition-[width] duration-200"
                      style={{
                        width: `${barPct}%`,
                        backgroundColor: elemInfo.colorHex,
                      }}
                    />
                    <div
                      className="pointer-events-none absolute inset-y-0 w-px bg-amber-200/75"
                      style={{ left: `${avgMarkerPct}%` }}
                    />
                  </div>
                  {(isLockedRoute || (townLevel >= 3 && isEligibleTrial)) && (
                    <Star
                      size={10}
                      className="shrink-0 fill-amber-300 text-amber-300"
                      aria-hidden="true"
                    />
                  )}
                  <span className="w-7 shrink-0 text-right font-mono-tabular text-[10px] text-ink-muted">
                    {value}
                  </span>
                </div>
              );
            })}
            <p className="flex items-center gap-1.5 pt-0.5 text-[10px] text-[#cbb89e]">
              <Flag size={10} className="shrink-0 text-amber-300" aria-hidden="true" />
              <span className="truncate">
                {activeRouteDef
                  ? `主軸ルート：${activeRouteDef.routeTitle}`
                  : townLevel >= 3
                    ? development[recommendedRoute] >= ATTRIBUTE_TRIAL_THRESHOLD
                      ? `第3章試練解放：${DEVELOPMENT_SECTOR_META[recommendedRoute].label} → ${forecastRouteDef.routeTitle}`
                      : `第3章解放まで：現最高 ${DEVELOPMENT_SECTOR_META[recommendedRoute].label} ${development[recommendedRoute]}/${ATTRIBUTE_TRIAL_THRESHOLD}`
                    : `街Lv.3＆属性${ATTRIBUTE_TRIAL_THRESHOLD}以上で属性試練（現最高：${DEVELOPMENT_SECTOR_META[recommendedRoute].label} ${development[recommendedRoute]}）`}
              </span>
            </p>
          </div>

          <div className="flex items-center justify-between gap-2 border-t border-[#2d231b] pt-2 text-[10px] text-[#9e8c77]">
            <span className="inline-flex items-center gap-1">
              <Coins size={11} aria-hidden="true" />
              <span className="font-mono-tabular font-semibold text-amber-300">
                {gold} G
              </span>
              <span>· 投資 +{investProsperityGain}</span>
            </span>
            <span className="font-mono-tabular">投資可 {affordableSectorCount}/6分野</span>
          </div>

          <div className="grid grid-cols-2 gap-1.5">
            <GameButton
              size="md"
              variant={affordableSectorCount > 0 ? 'primary' : 'secondary'}
              onClick={() => setIsInvestOpen(true)}
            >
              <MapPinned size={12} aria-hidden="true" />
              <span>分野別投資</span>
            </GameButton>
            <GameButton
              size="md"
              variant="secondary"
              onClick={() => setIsStagesOpen(true)}
            >
              <ListOrdered size={12} aria-hidden="true" />
              <span>発展段階</span>
              <ChevronRight size={11} aria-hidden="true" />
            </GameButton>
          </div>

          <p className="text-[10px] leading-snug text-[#8e7d6a]">
            投資額は分野ごとに上昇（現在Lv.{townLevel}は{currentBaseCost}G起点）。
          </p>
        </div>
      </Panel>

      <TownInvestSheet
        open={isInvestOpen}
        onClose={() => setIsInvestOpen(false)}
        townLevel={townLevel}
        gold={gold}
        development={development}
        sectorInvestCounts={sectorInvestCounts}
        scenarioRoute={scenarioRoute}
        recommendedRoute={recommendedRoute}
        investProsperityGain={investProsperityGain}
        onInvestSector={onInvestSector}
        onOpenHelp={onOpenHelp}
      />

      <StageListSheet
        open={isStagesOpen}
        onClose={() => setIsStagesOpen(false)}
        townLevel={townLevel}
        prosperity={prosperity}
        onOpenHelp={onOpenHelp}
      />
    </>
  );
}
