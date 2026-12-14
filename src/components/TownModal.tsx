import { useState } from 'react';
import {
  ArrowLeft,
  Building2,
  CheckCircle2,
  ChevronRight,
  Coins,
  X,
} from 'lucide-react';
import {
  DEVELOPMENT_SECTOR_META,
  ELEMENT_INFO,
  TOWN_STAGES,
} from '../data/guildData';
import { DevelopmentSector, TownDevelopment } from '../types/game';
import {
  getBaseInvestCost,
  getQuestCategoryWeights,
  getSectorInvestCost,
  getTownSettlementLabel,
  getTownStage,
} from '../utils/gameLogic';
import { ElementSymbol } from './AttributeIcon';
import { SubModalKey, SubModalTabs } from './GuildStatusModals';

interface TownModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSwitchTab: (tab: SubModalKey) => void;
  townLevel: number;
  prosperity: number;
  development: TownDevelopment;
  sectorInvestCounts: TownDevelopment;
  day: number;
  gold: number;
  investProsperityGain: number;
  onInvestSector: (sector: DevelopmentSector) => void;
}

const SECTOR_ORDER: DevelopmentSector[] = [
  'fire',
  'water',
  'wind',
  'earth',
  'light',
  'dark',
];

export function TownModal({
  isOpen,
  onClose,
  onSwitchTab,
  townLevel,
  prosperity,
  development,
  sectorInvestCounts,
  day,
  gold,
  investProsperityGain,
  onInvestSector,
}: TownModalProps) {
  const [imgError, setImgError] = useState(false);
  const [view, setView] = useState<'overview' | 'stages'>('overview');

  if (!isOpen) return null;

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

  const handleClose = () => {
    setView('overview');
    onClose();
  };

  const handleSwitchTab = (tab: SubModalKey) => {
    setView('overview');
    if (tab !== 'town') {
      onSwitchTab(tab);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center overscroll-contain bg-black/80 p-0 backdrop-blur-xs sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="town-modal-title"
    >
      <div className="relative flex h-dvh w-full max-w-2xl flex-col overflow-hidden bg-[#211A15] text-[#F5EFE6] shadow-2xl sm:h-auto sm:max-h-[90dvh] sm:rounded-xl sm:border sm:border-[#4A3B2F]">
        {/* Header */}
        <div className="flex shrink-0 items-center justify-between gap-2 border-b border-[#3A2E24] px-3.5 py-2 sm:px-6 sm:py-3">
          {view === 'stages' ? (
            <div className="flex min-w-0 items-center gap-2">
              <button
                type="button"
                onClick={() => setView('overview')}
                className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-[#4A3B2F] bg-[#282019] px-2.5 text-xs font-semibold text-[#F5EFE6] transition-colors hover:bg-[#332820] whitespace-nowrap shrink-0"
              >
                <ArrowLeft size={14} aria-hidden="true" />
                <span>戻る</span>
              </button>
              <h2
                id="town-modal-title"
                className="truncate font-display text-base font-bold sm:text-lg"
              >
                発展段階一覧
              </h2>
            </div>
          ) : (
            <div className="flex min-w-0 items-center gap-2 sm:gap-2.5">
              <Building2 size={18} className="shrink-0 text-amber-400" aria-hidden="true" />
              <h2
                id="town-modal-title"
                className="truncate font-display text-base font-bold sm:text-xl"
              >
                {getTownSettlementLabel(townLevel)}の様子
              </h2>
            </div>
          )}

          <button
            type="button"
            onClick={handleClose}
            className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-[#4A3B2F] px-3 text-xs font-medium text-[#E5D7C6] transition-colors hover:bg-[#31261E] sm:h-10 sm:text-sm whitespace-nowrap shrink-0"
          >
            <X size={15} aria-hidden="true" />
            <span>閉じる</span>
          </button>
        </div>

        <SubModalTabs active="town" onSwitch={handleSwitchTab} townLevel={townLevel} />

        {view === 'overview' ? (
          <div className="flex-1 space-y-1.5 overflow-y-auto overscroll-contain p-2.5 pb-[max(0.5rem,env(safe-area-inset-bottom))] sm:space-y-3.5 sm:p-5 desk-scroll">
            {/* Compact Village Banner */}
            <div className="relative h-20 w-full overflow-hidden rounded-lg border border-[#3E3126] bg-[#16110E] sm:h-36">
              {!imgError ? (
                <img
                  src={currentStage.imagePath}
                  alt={currentStage.title}
                  referrerPolicy="no-referrer"
                  onError={() => setImgError(true)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#2B2118] to-[#18120D] p-3 text-center">
                  <Building2 size={22} className="mb-0.5 text-amber-400" />
                  <p className="font-display text-sm font-bold">{currentStage.title}</p>
                </div>
              )}
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/55 to-transparent px-3 py-1.5 sm:px-4 sm:py-2.5">
                <p className="font-display text-sm font-bold leading-snug text-white sm:text-lg">
                  Lv.{townLevel} {currentStage.title} · {day}日目
                </p>
                <p className="truncate text-[11px] text-[#DDD0BF] sm:text-xs">
                  {currentStage.subtitle}
                </p>
              </div>
            </div>

            {/* Overall Town Level Progress + Compact 6-Sector Gauge Graph */}
            {(() => {
              const maxSectorValue = Math.max(
                100,
                ...SECTOR_ORDER.map((s) => development[s])
              );
              const avgSectorValue = Math.round(
                SECTOR_ORDER.reduce((sum, s) => sum + development[s], 0) /
                  SECTOR_ORDER.length
              );
              const avgMarkerPct = Math.min(
                98,
                Math.max(2, Math.round((avgSectorValue / maxSectorValue) * 100))
              );

              return (
                <>
                  <div className="rounded-lg border border-[#3A2E24] bg-[#19130F] p-2.5 space-y-2 sm:p-3.5 sm:space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-[10px] text-[#9E8C77] sm:text-[11px]">
                          {getTownSettlementLabel(townLevel)}の総合発展度
                        </p>
                        <p className="font-mono-tabular text-xs font-bold text-amber-300 sm:text-sm">
                          {nextStage
                            ? `${prosperity} / ${stageTarget} (${Math.max(0, stageTarget - prosperity)})`
                            : `${prosperity} · 最高発展段階`}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setView('stages')}
                        className="inline-flex min-h-[36px] items-center gap-1 rounded-md border border-[#4A3B2F] bg-[#241C16] px-2.5 text-[11px] font-semibold text-[#F5EFE6] transition-colors hover:border-amber-500/60 hover:bg-[#2F241C] whitespace-nowrap shrink-0"
                      >
                        <span>発展段階一覧</span>
                        <ChevronRight size={13} className="text-amber-400" aria-hidden="true" />
                      </button>
                    </div>

                    <div className="h-1.5 w-full overflow-hidden rounded-sm bg-[#2E241C] sm:h-2">
                      <div
                        className="h-full bg-amber-500 transition-[width] duration-200"
                        style={{ width: `${progressPct}%` }}
                      />
                    </div>

                    <p className="truncate text-[10px] text-[#BBA993] sm:text-[11px]">
                      {currentStage.unlockNote}
                    </p>

                    {/* Gauge-only 6-sector horizontal bar chart: left = icon only, right = gauge only */}
                    <div
                      className="space-y-1.5 border-t border-[#2D231B] pt-2"
                      aria-label="分野別発展度グラフ"
                    >
                      {SECTOR_ORDER.map((sector) => {
                        const meta = DEVELOPMENT_SECTOR_META[sector];
                        const elemInfo = ELEMENT_INFO[sector];
                        const value = development[sector];
                        const questShare = sharesPct[meta.targetCategory];
                        const barPct = Math.max(
                          3,
                          Math.min(100, Math.round((value / maxSectorValue) * 100))
                        );

                        return (
                          <div
                            key={sector}
                            className="flex items-center gap-2.5"
                            title={`${meta.label}: ${value}（平均 ${avgSectorValue} · 依頼率 ${questShare}%）`}
                          >
                            <span className="flex w-5 shrink-0 items-center justify-center">
                              <ElementSymbol
                                element={sector}
                                size={15}
                                showLabel={false}
                              />
                            </span>
                            <div
                              className="relative h-3 flex-1 overflow-hidden rounded-sm border border-[#32261C] bg-[#241B14] sm:h-3.5"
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
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Sector Investment Buttons Below the Gauges */}
                  <div className="rounded-lg border border-[#3A2E24] bg-[#19130F] p-2.5 space-y-2 sm:p-3.5">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                      <span className="font-semibold text-[#E8DBC9]">
                        分野別投資（各 +{investProsperityGain}）
                      </span>
                      <span className="inline-flex items-center gap-1 font-mono-tabular font-semibold text-amber-300 shrink-0">
                        <Coins size={12} aria-hidden="true" />
                        <span>所持 {gold} G</span>
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3 sm:gap-2">
                      {SECTOR_ORDER.map((sector) => {
                        const meta = DEVELOPMENT_SECTOR_META[sector];
                        const value = development[sector];
                        const sectorCost = getSectorInvestCost(
                          sectorInvestCounts[sector] ?? 0,
                          townLevel
                        );
                        const questShare = sharesPct[meta.targetCategory];

                        return (
                          <button
                            key={sector}
                            type="button"
                            disabled={gold < sectorCost}
                            onClick={() => onInvestSector(sector)}
                            title={`${meta.label}（現在 ${value} · 依頼率 ${questShare}% · 次回 ${sectorCost}G）· ${meta.effectText}`}
                            className="inline-flex min-h-[40px] items-center justify-between gap-1.5 rounded-md border border-amber-500/35 bg-amber-600 px-2.5 text-xs font-semibold text-white transition-colors hover:bg-amber-500 disabled:cursor-not-allowed disabled:border-[#3A2E24] disabled:bg-[#2A211A] disabled:text-[#8E7D6A] sm:min-h-[38px] whitespace-nowrap"
                          >
                            <span className="inline-flex min-w-0 items-center gap-1.5">
                              <ElementSymbol
                                element={sector}
                                size={13}
                                showLabel={false}
                              />
                              <span className="truncate">{meta.investLabel}</span>
                            </span>
                            <span className="font-mono-tabular text-[11px] opacity-90 shrink-0">
                              {sectorCost}G
                            </span>
                          </button>
                        );
                      })}
                    </div>

                    <p className="text-[10px] leading-relaxed text-[#9E8C77]">
                      各分野へ投資するたびにその分野の必要資金が上昇します（街のランクアップ時に段階別の初期額へリセット・現在Lv.{townLevel}は{currentBaseCost}G）。縦線は6分野の平均で、伸ばした分野ほど正規依頼・報酬が増え、平均未満の分野ほど厄介ごとが湧きやすくなります。
                    </p>
                  </div>
                </>
              );
            })()}
          </div>
        ) : (
          <div className="flex-1 space-y-3 overflow-y-auto overscroll-contain p-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] desk-scroll sm:p-5">
            <div className="rounded-lg border border-[#3A2E24] bg-[#19130F] p-3 text-xs text-[#D8CBB9]">
              現在：<strong className="text-amber-300">Lv.{townLevel} {currentStage.title}</strong>（総合発展度 {prosperity}）
              <p className="mt-1 text-[11px] text-[#9E8C77]">
                6分野（武備・討伐拠点／学術・観測院／街道・駅伝網／開墾・鉱山組合／神殿・救護院／諜報・治安局）の合計発展度が節目に達すると街ランクが上がります。ただしボス等の強敵を放置・失敗すると発展度や街ランクが低下することがあります。
              </p>
            </div>

            <div className="space-y-2">
              {TOWN_STAGES.map((stage) => {
                const unlocked = townLevel >= stage.level;
                const isCurrent = townLevel === stage.level;
                return (
                  <div
                    key={stage.level}
                    className={`rounded-lg border p-3.5 text-xs ${
                      isCurrent
                        ? 'border-amber-500/70 bg-amber-950/30 text-[#F5EFE6]'
                        : unlocked
                          ? 'border-amber-700/40 bg-[#1B1510] text-[#F5EFE6]'
                          : 'border-[#332820] bg-[#16110D] text-[#8E7D6A]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        {unlocked && (
                          <CheckCircle2
                            size={14}
                            className={isCurrent ? 'text-amber-300' : 'text-emerald-400'}
                            aria-hidden="true"
                          />
                        )}
                        <span className="font-mono-tabular font-bold text-amber-300">
                          Lv.{stage.level}
                        </span>
                        <span className="font-display text-sm font-bold">
                          {stage.title}
                        </span>
                      </div>
                      <span className="font-mono-tabular text-[11px]">
                        {stage.minProsperity === 0
                          ? '初期段階'
                          : `必要発展度 ${stage.minProsperity}`}
                      </span>
                    </div>
                    <p className="mt-1 text-[11px] text-[#CBBAA5]">{stage.subtitle}</p>
                    <p className="mt-1 text-[11px] font-medium text-amber-200/90">
                      {stage.unlockNote}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
