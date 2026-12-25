import { Coins, Flag, Star } from 'lucide-react';
import {
  DEVELOPMENT_SECTOR_META,
  QUEST_CATEGORY_DEVELOPMENT_SECTORS,
  DEV_SECTOR_LABELS,
} from '../../data/guildData';
import {
  getScenarioRouteScore,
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
} from '../../utils/gameLogic';
import { ElementSymbol } from '../AttributeIcon';
import { SheetFrame } from './SheetFrame';

interface TownInvestSheetProps {
  open: boolean;
  onClose: () => void;
  townLevel: number;
  gold: number;
  development: TownDevelopment;
  sectorInvestCounts: TownDevelopment;
  scenarioRoute?: ScenarioRoute | null;
  recommendedRoute?: ScenarioRoute;
  investProsperityGain: number;
  onInvestSector: (sector: DevelopmentSector) => void;
}

export const SECTOR_ORDER: DevelopmentSector[] = [
  'fire',
  'water',
  'wind',
  'earth',
];

export function TownInvestSheet({
  open,
  onClose,
  townLevel,
  gold,
  development,
  sectorInvestCounts,
  scenarioRoute = null,
  recommendedRoute = 'fire',
  investProsperityGain,
  onInvestSector,
}: TownInvestSheetProps) {
  const { sharesPct } = getQuestCategoryWeights(development);
  const baseCost = getBaseInvestCost(townLevel);
  const activeRouteDef = scenarioRoute ? SCENARIO_ROUTES[scenarioRoute] : null;
  const forecastRouteDef = SCENARIO_ROUTES[recommendedRoute];
  const recommendedRouteScore = getScenarioRouteScore(
    recommendedRoute,
    development
  );
  const recommendedRouteScoreLabel = Number.isInteger(recommendedRouteScore)
    ? String(recommendedRouteScore)
    : recommendedRouteScore.toFixed(1);
  const lightAllocation = QUEST_CATEGORY_DEVELOPMENT_SECTORS.light
    .map((sector) => DEV_SECTOR_LABELS[sector])
    .join('・');
  const darkAllocation = QUEST_CATEGORY_DEVELOPMENT_SECTORS.dark
    .map((sector) => DEV_SECTOR_LABELS[sector])
    .join('・');

  return (
    <SheetFrame
      open={open}
      onClose={onClose}
      size="lg"
      title="分野別投資"
      titleId="town-invest-title"
      icon={<Coins size={18} className="shrink-0 text-amber-400" aria-hidden="true" />}
      subtitle={`各分野 +${investProsperityGain} · 所持 ${gold} G`}
    >
      <div className="space-y-3 p-4 sm:p-6">
        <div className="text-[11px]">
          <span className="text-ink-muted">
            投資先は4属性（火・水・風・土）。投資ごとに必要資金が上昇（Lv.{townLevel}の起点 {baseCost}G）
          </span>
        </div>

        <div className="rounded-lg border border-[#3a2e24] bg-[#19130f] px-3 py-2 text-[10px] leading-relaxed text-[#bba993]">
          依頼カテゴリごとの発展先：火=火 / 水=水 / 風=風 / 土=土。
          光（護衛・浄化）は{lightAllocation}へ、闇（治安・回収）は{darkAllocation}へ均等配分されます。
        </div>

        <div className="flex items-center gap-2 rounded-lg border border-amber-500/30 bg-amber-950/20 px-3 py-2 text-[11px] text-[#e8dbc9]">
          <Flag size={13} className="shrink-0 text-amber-300" aria-hidden="true" />
          {activeRouteDef ? (
            <span>
              属性試練中：
              <strong className="ml-1 text-amber-200">
                {activeRouteDef.routeTitle}
              </strong>
            </span>
          ) : townLevel >= 3 ? (
            <span>
              メインストーリー第3章と属性試練（全6属性）が解放中（現在の最上位：
              <strong className="text-amber-200">
                {forecastRouteDef.routeTitle}（{recommendedRouteScoreLabel}）
              </strong>
              ）
            </span>
          ) : (
            <span>
              属性試練と第3章は街Lv.3で解放（現在の最上位：
              <strong className="text-amber-200">
                {forecastRouteDef.routeTitle}（{recommendedRouteScoreLabel}）
              </strong>
              ）
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {SECTOR_ORDER.map((sector) => {
            const meta = DEVELOPMENT_SECTOR_META[sector];
            const value = development[sector];
            const cost = getSectorInvestCost(sectorInvestCounts[sector] ?? 0, townLevel);
            const questShare = sharesPct[meta.targetCategory];
            const affordable = gold >= cost;
            const isTrial = scenarioRoute === sector;
            const isLeading = !scenarioRoute && sector === recommendedRoute;
            return (
              <button
                key={sector}
                type="button"
                disabled={!affordable}
                onClick={() => onInvestSector(sector)}
                className={`flex min-h-[56px] items-center justify-between gap-2 rounded-lg border px-3 py-2 text-left transition-colors active:translate-y-px ${
                  affordable
                    ? 'border-amber-500/35 bg-brass text-white hover:bg-brass-soft'
                    : 'cursor-not-allowed border-[#3a2e24] bg-[#2a211a] text-[#8e7d6a]'
                }`}
              >
                <span className="flex min-w-0 items-center gap-2">
                  <ElementSymbol element={sector} size={16} showLabel={false} />
                  <span className="min-w-0">
                    <span className="flex items-center gap-1.5 text-xs font-bold">
                      <span className="truncate">{meta.investLabel}</span>
                      {(isTrial || isLeading) && (
                        <span className="inline-flex shrink-0 items-center gap-0.5 rounded bg-black/25 px-1.5 py-0.5 text-[9px] font-semibold text-amber-200">
                          <Star size={9} className="fill-amber-200" aria-hidden="true" />
                          {isTrial ? '試練中' : '最上位'}
                        </span>
                      )}
                    </span>
                    <span
                      className={`block truncate text-[10px] ${
                        affordable ? 'text-white/80' : 'text-[#8e7d6a]'
                      }`}
                    >
                      発展 {value} · 依頼率 {questShare}%
                    </span>
                  </span>
                </span>
                <span className="shrink-0 font-mono-tabular text-xs font-bold">
                  {cost}G
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </SheetFrame>
  );
}
