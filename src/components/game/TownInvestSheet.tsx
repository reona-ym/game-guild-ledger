import { Coins, Flag, Star } from 'lucide-react';
import { DEVELOPMENT_SECTOR_META } from '../../data/guildData';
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
} from '../../utils/gameLogic';
import { ElementSymbol } from '../AttributeIcon';
import { InfoHint } from './Panel';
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
  onOpenHelp: () => void;
}

export const SECTOR_ORDER: DevelopmentSector[] = [
  'fire',
  'water',
  'wind',
  'earth',
  'light',
  'dark',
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
  onOpenHelp,
}: TownInvestSheetProps) {
  const { sharesPct } = getQuestCategoryWeights(development);
  const baseCost = getBaseInvestCost(townLevel);
  const activeRouteDef = scenarioRoute ? SCENARIO_ROUTES[scenarioRoute] : null;
  const forecastRouteDef = SCENARIO_ROUTES[recommendedRoute];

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
        <div className="flex items-center justify-between gap-2 text-[11px]">
          <span className="text-ink-muted">
            投資ごとに必要資金が上昇（Lv.{townLevel}の起点 {baseCost}G）
          </span>
          <InfoHint onOpenHelp={onOpenHelp} />
        </div>

        <div className="flex items-center gap-2 rounded-lg border border-amber-500/30 bg-amber-950/20 px-3 py-2 text-[11px] text-[#e8dbc9]">
          <Flag size={13} className="shrink-0 text-amber-300" aria-hidden="true" />
          {activeRouteDef ? (
            <span>
              主軸ルート確定：
              <strong className="ml-1 text-amber-200">
                {activeRouteDef.routeTitle}
              </strong>
              （{DEVELOPMENT_SECTOR_META[activeRouteDef.route].label} · 未討伐の最高属性が{ATTRIBUTE_TRIAL_THRESHOLD}以上なら追加の属性試練にも挑戦可）
            </span>
          ) : townLevel >= 3 ? (
            <span>
              街Lv.3達成！ 単一属性を{ATTRIBUTE_TRIAL_THRESHOLD}以上にすると第3章（★4前提→属性ボス）が解放（現在最上位：
              <strong className="text-amber-200">
                {DEVELOPMENT_SECTOR_META[recommendedRoute].label}{' '}
                {development[recommendedRoute]}/{ATTRIBUTE_TRIAL_THRESHOLD}
              </strong>
              ）
            </span>
          ) : (
            <span>
              第2章まで共通シナリオ。街Lv.3＆単一属性{ATTRIBUTE_TRIAL_THRESHOLD}以上で属性試練へ（現在最上位：
              <strong className="text-amber-200">
                {DEVELOPMENT_SECTOR_META[recommendedRoute].label} →{' '}
                {forecastRouteDef.routeTitle}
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
            const isLocked = scenarioRoute === sector;
            const isTrialReady = !isLocked && value >= ATTRIBUTE_TRIAL_THRESHOLD;
            const isLeading = !scenarioRoute && !isTrialReady && sector === recommendedRoute;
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
                      {(isLocked || isTrialReady || isLeading) && (
                        <span className="inline-flex shrink-0 items-center gap-0.5 rounded bg-black/25 px-1.5 py-0.5 text-[9px] font-semibold text-amber-200">
                          <Star size={9} className="fill-amber-200" aria-hidden="true" />
                          {isLocked ? '主軸' : isTrialReady ? '250達成' : '現最上位'}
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

        <p className="rounded-lg border border-[#3a2e24] bg-[#19130f] p-3 text-[11px] leading-relaxed text-ink-muted">
          伸ばした分野ほど正規依頼と報酬が増え、平均未満の分野ほど厄介ごとが湧きやすくなります。詳細は手引きを参照してください。
        </p>
      </div>
    </SheetFrame>
  );
}
