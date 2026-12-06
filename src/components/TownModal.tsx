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
  TOWN_STAGES,
} from '../data/guildData';
import { DevelopmentSector, TownDevelopment } from '../types/game';
import { getQuestCategoryWeights, getTownStage } from '../utils/gameLogic';
import { ElementSymbol } from './AttributeIcon';
import { SubModalKey, SubModalTabs } from './GuildStatusModals';

interface TownModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSwitchTab: (tab: SubModalKey) => void;
  townLevel: number;
  prosperity: number;
  development: TownDevelopment;
  day: number;
  gold: number;
  investCost: number;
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
  day,
  gold,
  investCost,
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
                村の様子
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

        <SubModalTabs active="town" onSwitch={handleSwitchTab} />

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

            {/* Overall Town Level Progress + Drill-down Button */}
            <div className="rounded-lg border border-[#3A2E24] bg-[#19130F] p-2 space-y-1.5 sm:p-3 sm:space-y-2">
              <div className="flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-[10px] text-[#9E8C77] sm:text-[11px]">村の総合発展度</p>
                  <p className="font-mono-tabular text-xs font-bold text-amber-300 sm:text-sm">
                    {nextStage
                      ? `${prosperity} / ${stageTarget} (${Math.max(0, stageTarget - prosperity)})`
                      : `${prosperity} · 最高発展段階`}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setView('stages')}
                  className="inline-flex min-h-[34px] items-center gap-1 rounded-md border border-[#4A3B2F] bg-[#241C16] px-2.5 text-[11px] font-semibold text-[#F5EFE6] transition-colors hover:border-amber-500/60 hover:bg-[#2F241C] whitespace-nowrap shrink-0"
                >
                  <span>発展段階一覧</span>
                  <ChevronRight size={13} className="text-amber-400" aria-hidden="true" />
                </button>
              </div>

              <div className="h-1.5 w-full overflow-hidden rounded-sm bg-[#2E241C] sm:h-2">
                <div
                  className="h-full bg-amber-500 transition-transform duration-300"
                  style={{ width: `${progressPct}%` }}
                />
              </div>

              <p className="truncate text-[10px] text-[#BBA993] sm:text-[11px]">
                {currentStage.unlockNote}
              </p>
            </div>

            {/* Subdivided 6 Element-Linked Development Axes (2x3 Compact Mobile Grid) */}
            <div className="rounded-lg border border-[#3A2E24] bg-[#19130F] p-2 space-y-1.5 sm:p-3 sm:space-y-2">
              <div className="flex items-center justify-between gap-2 border-b border-[#2D231B] pb-1 text-[11px]">
                <span className="font-semibold text-[#E8DBC9]">
                  分野別発展と投資（各+{investProsperityGain}）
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
                  const questShare = sharesPct[meta.targetCategory];

                  return (
                    <div
                      key={sector}
                      className="flex flex-col justify-between gap-1 rounded-md border border-[#2D231B] bg-[#140F0C] p-1.5 sm:p-2"
                    >
                      <div className="space-y-0.5">
                        <div className="flex items-center justify-between gap-1">
                          <span className="inline-flex min-w-0 items-center gap-1">
                            <ElementSymbol element={sector} size={13} showLabel={false} />
                            <span className="truncate text-[11px] font-semibold text-[#F5EFE6]">
                              {meta.label}
                            </span>
                          </span>
                          <span className="font-mono-tabular text-xs font-bold text-amber-300 shrink-0">
                            {value}
                          </span>
                        </div>
                        <div className="flex items-center justify-between gap-1 text-[10px] text-[#A89681]">
                          <span className="truncate">{meta.effectShort}</span>
                          <span className="font-mono-tabular shrink-0">
                            {questShare}%
                          </span>
                        </div>
                      </div>

                      <button
                        type="button"
                        disabled={gold < investCost}
                        onClick={() => onInvestSector(sector)}
                        title={meta.effectText}
                        className="inline-flex h-7 w-full items-center justify-center rounded-md bg-amber-600 px-2 text-[11px] font-semibold text-white transition-colors hover:bg-amber-500 disabled:cursor-not-allowed disabled:bg-[#352A21] disabled:text-[#8E7D6A] sm:h-8 whitespace-nowrap"
                      >
                        {meta.investLabel} {investCost}G
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        ) : (
          <div className="flex-1 space-y-3 overflow-y-auto overscroll-contain p-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] desk-scroll sm:p-5">
            <div className="rounded-lg border border-[#3A2E24] bg-[#19130F] p-3 text-xs text-[#D8CBB9]">
              現在：<strong className="text-amber-300">Lv.{townLevel} {currentStage.title}</strong>（総合発展度 {prosperity}）
              <p className="mt-1 text-[11px] text-[#9E8C77]">
                6分野（防衛・城壁／学術・観測／街道・駅伝／開墾・作物／神殿・救護／治安・衛兵）の合計発展度が節目に達すると街ランクが上がり、パーティー無料招待枠が+1されます。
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
