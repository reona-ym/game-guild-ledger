import { useState } from 'react';
import {
  ArrowRight,
  Building2,
  Coins,
  Flag,
  Sparkles,
  Ticket,
  UserPlus,
  X,
} from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { DEVELOPMENT_SECTOR_META } from '../data/guildData';
import { ATTRIBUTE_TRIAL_THRESHOLD, SCENARIO_ROUTES } from '../data/scenarioData';
import { ScenarioRoute } from '../types/game';
import { getBaseInvestCost, getTownStage } from '../utils/gameLogic';
import { ElementSymbol } from './AttributeIcon';

export interface TownRankUpEvent {
  fromLevel: number;
  toLevel: number;
  gainedTickets: number;
  gainedGoldBonus?: number;
  gainedProsperityBonus?: number;
  lockedScenarioRoute?: ScenarioRoute | null;
}

interface TownRankUpModalProps {
  event: TownRankUpEvent | null;
  onOpenScout: () => void;
  onClose: () => void;
}

export function TownRankUpModal({
  event,
  onOpenScout,
  onClose,
}: TownRankUpModalProps) {
  const reduceMotion = useReducedMotion();
  const [imgError, setImgError] = useState(false);

  if (!event) return null;

  const newStage = getTownStage(event.toLevel);
  const nextBaseCost = getBaseInvestCost(event.toLevel);

  return (
    <div
      className="fixed inset-0 z-[75] flex items-center justify-center overscroll-contain bg-black/80 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="town-rankup-title"
    >
      <motion.div
        initial={reduceMotion ? false : { opacity: 0, scale: 0.9, y: 16 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: reduceMotion ? 0 : 0.28, ease: 'easeOut' }}
        className="relative w-full max-w-md overflow-hidden rounded-xl border-2 border-amber-400/75 bg-[#211A15] text-[#F5EFE6] shadow-[0_24px_60px_rgba(0,0,0,0.85)]"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-[radial-gradient(ellipse_at_50%_0%,rgba(245,158,11,0.28)_0%,transparent_75%)]"
        />

        {/* Town Stage Hero Banner */}
        <div className="relative h-36 w-full overflow-hidden border-b border-amber-500/35 bg-[#16110E] sm:h-40">
          {!imgError ? (
            <img
              src={newStage.imagePath}
              alt={newStage.title}
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#2B2118] to-[#18120D]">
              <Building2 size={40} className="text-amber-300" aria-hidden="true" />
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-[#211A15] via-black/35 to-black/25" />

          <button
            type="button"
            onClick={onClose}
            aria-label="閉じる"
            className="absolute top-3 right-3 inline-flex h-10 w-10 items-center justify-center rounded-lg border border-rose-400/80 bg-rose-700 text-white shadow-md transition-colors hover:bg-rose-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-300"
          >
            <X size={18} aria-hidden="true" />
          </button>

          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: reduceMotion ? 0 : 0.3,
              delay: reduceMotion ? 0 : 0.08,
            }}
            className="absolute inset-x-0 bottom-3 px-5"
          >
            <span className="inline-flex items-center gap-1.5 rounded border border-amber-400/60 bg-amber-500/20 px-2 py-0.5 text-[11px] font-bold tracking-wider text-amber-200 backdrop-blur-xs">
              <Sparkles size={12} aria-hidden="true" />
              <span>TOWN RANK UP</span>
            </span>
          </motion.div>
        </div>

        <div className="relative space-y-4 p-5 pt-2">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 font-mono-tabular text-sm font-bold text-amber-300">
              <span>Lv.{event.fromLevel}</span>
              <ArrowRight size={15} className="text-amber-400" aria-hidden="true" />
              <motion.span
                initial={reduceMotion ? false : { scale: 1.35, color: '#FDE68A' }}
                animate={{ scale: 1, color: '#FCD34D' }}
                transition={{
                  duration: reduceMotion ? 0 : 0.45,
                  delay: reduceMotion ? 0 : 0.14,
                }}
                className="text-lg font-extrabold"
              >
                Lv.{event.toLevel}
              </motion.span>
            </div>

            <h2
              id="town-rankup-title"
              className="font-display text-xl font-bold text-white sm:text-2xl"
            >
              「{newStage.title}」へ発展！
            </h2>
            <p className="text-xs leading-relaxed text-[#D8CBB9]">
              {newStage.subtitle}
            </p>
          </div>

          <div className="space-y-2 rounded-lg border border-amber-500/35 bg-[#19130F] p-3.5 text-xs">
            <p className="font-semibold text-amber-200">{newStage.unlockNote}</p>
            {event.gainedTickets > 0 && (
              <p className="flex items-center gap-1.5 font-semibold text-emerald-300">
                <Ticket size={14} className="shrink-0" aria-hidden="true" />
                <span>
                  発展記念として「パーティー無料招待枠 +{event.gainedTickets}」を獲得！
                </span>
              </p>
            )}
            {(event.gainedGoldBonus ?? 0) > 0 && (
              <p className="flex items-center gap-1.5 font-semibold text-amber-300">
                <Coins size={14} className="shrink-0" aria-hidden="true" />
                <span>
                  発展祝金として +{event.gainedGoldBonus} G をギルドへ支給！
                </span>
              </p>
            )}
            {(event.gainedProsperityBonus ?? 0) > 0 && (
              <p className="flex items-center gap-1.5 font-semibold text-emerald-300">
                <Sparkles size={14} className="shrink-0" aria-hidden="true" />
                <span>
                  発展記念の基盤整備として街の発展度 +{event.gainedProsperityBonus} を獲得！
                </span>
              </p>
            )}
            {event.toLevel === 3 && (
              <p className="flex items-center gap-1.5 font-semibold text-amber-200">
                <Flag size={13} className="shrink-0" aria-hidden="true" />
                <span>
                  いずれかの属性を{ATTRIBUTE_TRIAL_THRESHOLD}以上に育てると、属性試練へ進めます。
                </span>
              </p>
            )}
            {event.lockedScenarioRoute && (
              <div className="space-y-1 rounded-md border border-emerald-500/40 bg-emerald-950/30 p-2.5">
                <p className="flex flex-wrap items-center gap-1.5 font-semibold text-emerald-200">
                  <Flag size={13} className="shrink-0" aria-hidden="true" />
                  <span>主軸ルート確定：</span>
                  <ElementSymbol
                    element={event.lockedScenarioRoute}
                    size={13}
                    showLabel={false}
                  />
                  <span>
                    {SCENARIO_ROUTES[event.lockedScenarioRoute].routeTitle}
                  </span>
                  <span className="text-[11px] font-normal text-emerald-300/90">
                    （{DEVELOPMENT_SECTOR_META[event.lockedScenarioRoute].label}）
                  </span>
                </p>
                <p className="text-[11px] leading-relaxed text-[#D8CBB9]">
                  {SCENARIO_ROUTES[event.lockedScenarioRoute].routeShortDesc}
                </p>
              </div>
            )}
            <p className="text-[11px] text-[#BBA993]">
              街ランク上昇に伴い、分野別投資の回数がリセットされ、Lv.{event.toLevel}の初期額（{nextBaseCost}G）から再スタートします。
            </p>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row sm:justify-end">
            {event.gainedTickets > 0 && (
              <button
                type="button"
                onClick={onOpenScout}
                className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg bg-emerald-600 px-4 text-xs font-semibold text-white transition-colors hover:bg-emerald-500 sm:h-10 sm:min-h-0 whitespace-nowrap"
              >
                <UserPlus size={14} aria-hidden="true" />
                <span>パーティーを招集する</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-amber-600 px-5 text-xs font-semibold text-white transition-colors hover:bg-amber-500 sm:h-10 sm:min-h-0 whitespace-nowrap"
            >
              続ける
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
