import {
  AlertTriangle,
  CalendarDays,
  Compass,
  Crown,
  Flag,
  Flame,
  RefreshCw,
  Repeat,
  ScrollText,
  Swords,
  Users,
  X,
} from 'lucide-react';
import {
  DEVELOPMENT_SECTOR_META,
  ELEMENT_INFO,
  QUEST_CATEGORY_META,
} from '../data/guildData';
import { Quest } from '../types/game';
import { getBossRaidDamageForQuest } from '../utils/gameLogic';
import { DifficultyStars, ElementSymbol } from './AttributeIcon';

interface QuestDetailModalProps {
  quest: Quest | null;
  isOpen: boolean;
  gold: number;
  swapCost: number;
  dailySwapCount: number;
  onOpenAssign: () => void;
  onSwapQuest: () => void;
  onClose: () => void;
}

export function QuestDetailModal({
  quest,
  isOpen,
  gold,
  swapCost,
  dailySwapCount,
  onOpenAssign,
  onSwapQuest,
  onClose,
}: QuestDetailModalProps) {
  if (!isOpen || !quest) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center overscroll-contain bg-black/80 p-0 backdrop-blur-xs sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="quest-detail-modal-title"
    >
      <div className="flex h-dvh w-full max-w-xl flex-col overflow-hidden bg-[#211A15] text-[#F5EFE6] shadow-2xl sm:h-auto sm:max-h-[90dvh] sm:rounded-xl sm:border sm:border-[#4A3B2F]">
        <div className="flex shrink-0 items-center justify-between gap-3 border-b border-[#3A2E24] px-4 py-3 sm:px-6 sm:py-4">
          <div className="flex min-w-0 items-center gap-2.5">
            <ScrollText size={19} className="shrink-0 text-amber-400" aria-hidden="true" />
            <h2
              id="quest-detail-modal-title"
              className="truncate font-display text-lg font-bold sm:text-xl"
            >
              依頼書の詳細
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#4A3B2F] px-3 text-xs font-medium text-[#E5D7C6] transition-colors hover:bg-[#31261E] sm:h-10 sm:text-sm whitespace-nowrap shrink-0"
          >
            <X size={15} aria-hidden="true" />
            <span>閉じる</span>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto overscroll-contain p-3.5 pb-[max(1rem,env(safe-area-inset-bottom))] desk-scroll sm:p-5">
          <div className="parchment-sheet rounded-xl border border-[#C6B193] p-4 shadow-lg sm:p-6">
            <div className="space-y-3 sm:space-y-4">
              {quest.isBoss && (() => {
                const raid = getBossRaidDamageForQuest(quest);
                return (
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-red-700/60 bg-red-900/15 px-3 py-2 text-xs font-semibold text-red-950">
                    <span className="inline-flex items-center gap-1.5">
                      <Swords size={14} className="text-red-700" aria-hidden="true" />
                      <span>
                        【最重要・必須】{quest.scenarioStepLabel ?? '討伐目標（ボス）'}
                        {quest.bossTargetLevel ? ` · 推奨Lv.${quest.bossTargetLevel}` : ''}
                      </span>
                    </span>
                    <span className="font-mono-tabular font-normal text-red-950">
                      放置・失敗で街発展 -{raid.damage}
                      {raid.days >= 2 ? `（連日${raid.days}日目 · ${raid.multiplier}倍）` : ''}
                      ＆脅威+{raid.threatAdded}%
                    </span>
                  </div>
                );
              })()}

              {quest.isScenario && !quest.isBoss && (
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-emerald-700/50 bg-emerald-900/10 px-3 py-2 text-xs font-semibold text-emerald-950">
                  <span className="inline-flex items-center gap-1.5">
                    <Flag size={14} className="text-emerald-700" aria-hidden="true" />
                    <span>【必須任務】{quest.scenarioStepLabel ?? '連続任務'}</span>
                  </span>
                  <span className="font-normal text-emerald-950/90">
                    差替不可 · 達成で章の討伐目標が近づきます
                  </span>
                </div>
              )}

              {!quest.isScenario && quest.isPersistent && (() => {
                const sector = quest.persistenceSector ?? QUEST_CATEGORY_META[quest.category].sector;
                const sectorMeta = DEVELOPMENT_SECTOR_META[sector];
                const kind = quest.persistenceKind ?? 'patron';
                const bannerStyle =
                  kind === 'escalating'
                    ? 'border-rose-700/55 bg-rose-900/15 text-rose-950'
                    : kind === 'recurring'
                      ? 'border-sky-700/45 bg-sky-900/10 text-sky-950'
                      : 'border-purple-700/45 bg-purple-900/10 text-purple-950';
                const reasonText =
                  quest.persistenceReason ??
                  (kind === 'escalating'
                    ? sectorMeta.escalatingReason
                    : kind === 'recurring'
                      ? sectorMeta.recurringReason
                      : sectorMeta.patronReason);
                return (
                  <div className={`space-y-1 rounded-md border px-3 py-2 text-xs ${bannerStyle}`}>
                    <div className="flex flex-wrap items-center justify-between gap-2 font-semibold">
                      <span className="inline-flex items-center gap-1.5">
                        {kind === 'escalating' ? (
                          <Flame size={14} className="text-rose-700" aria-hidden="true" />
                        ) : kind === 'recurring' ? (
                          <Repeat size={14} className="text-sky-700" aria-hidden="true" />
                        ) : (
                          <Crown size={14} className="text-purple-700" aria-hidden="true" />
                        )}
                        <span>
                          {kind === 'escalating'
                            ? `放置悪化 · ${quest.boardDaysStayed ?? 1}日目（${sectorMeta.label}）`
                            : kind === 'recurring'
                              ? `連日再掲 · ${quest.boardDaysStayed ?? 1}/${quest.maxBoardDays ?? 3}日目（${sectorMeta.label}）`
                              : `有力者からの依頼（${sectorMeta.label}）`}
                        </span>
                      </span>
                      <span className="font-mono-tabular font-normal opacity-90">
                        {kind === 'escalating'
                          ? `放置で脅威度+${3 + Math.min(4, quest.boardDaysStayed ?? 1)}% · 発展-2`
                          : kind === 'recurring'
                            ? `最大${quest.maxBoardDays ?? 3}日間掲示`
                            : '完了・差替まで継続'}
                      </span>
                    </div>
                    <p className="text-[11px] leading-snug opacity-90">{reasonText}</p>
                  </div>
                );
              })()}

              {quest.isTrouble && (
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-orange-700/50 bg-orange-900/15 px-3 py-2 text-xs font-semibold text-orange-950">
                  <span className="inline-flex items-center gap-1.5">
                    <AlertTriangle size={14} className="text-orange-700" aria-hidden="true" />
                    <span>【治安悪化の原因】町の厄介ごと</span>
                  </span>
                  <span className="font-mono-tabular font-normal text-orange-950">
                    放置・失敗で脅威度 +{quest.troubleThreatValue ?? 14}%
                  </span>
                </div>
              )}

              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#5E4D3E]">
                <span className="inline-flex items-center gap-1.5 font-semibold text-[#3B2C20]">
                  単体難易度{' '}
                  <DifficultyStars difficulty={quest.difficulty} variant="parchment" />
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-semibold text-[#4A3828]">
                  {QUEST_CATEGORY_META[quest.category].label}
                </span>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1 font-mono-tabular font-semibold text-[#3B2C20]">
                  <CalendarDays size={13} aria-hidden="true" />
                  <span>所要 {quest.durationDays}日</span>
                </span>
                <span aria-hidden="true">·</span>
                <span>依頼主: {quest.client}</span>
              </div>

              <div>
                <p className="text-xs text-[#6B5847]">現場: {quest.location}</p>
                <h3 className="mt-1 font-display text-xl font-bold leading-snug text-[#1E1610] sm:text-2xl [text-wrap:balance]">
                  {quest.title}
                </h3>
              </div>

              <p className="text-sm leading-relaxed text-[#33271D]">
                {quest.description}
              </p>

              <div className="rounded-lg border border-[#CBB89C] bg-[#EDE2CE]/80 p-3 sm:p-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#4A3828]">
                    <Compass size={14} aria-hidden="true" />
                    <span>現地の調査メモ</span>
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#2E2218]">
                    向いている性格:{' '}
                    <ElementSymbol
                      element={quest.weakness}
                      size={14}
                      variant="parchment"
                    />
                  </span>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-[#463628]">
                  {quest.hint}（{ELEMENT_INFO[quest.weakness].specialty}）
                </p>
                {(() => {
                  const primarySector = QUEST_CATEGORY_META[quest.category].sector;
                  const meta = DEVELOPMENT_SECTOR_META[primarySector];
                  const boostMeta = DEVELOPMENT_SECTOR_META[meta.rippleBoostSector];
                  const strainMeta = DEVELOPMENT_SECTOR_META[meta.rippleStrainSector];
                  return (
                    <p className="mt-1.5 border-t border-[#D3C2A8]/80 pt-1.5 text-[11px] text-[#5E4D3E]">
                      発展波及: <strong className="text-[#2E2218]">{meta.label}++</strong>
                      {' · '}
                      <span className="text-emerald-800">{boostMeta.label}+</span>
                      {' · '}
                      <span className="text-rose-800">{strainMeta.label}-</span>
                    </p>
                  );
                })()}
              </div>

              <div className="grid grid-cols-3 gap-2 border-y border-[#D3C2A8] py-2.5 text-center sm:gap-3 sm:py-3">
                <div>
                  <p className="text-[11px] text-[#6B5847]">ギルドの取り分</p>
                  <p className="font-mono-tabular text-base font-bold text-[#2B1F16]">
                    +{quest.rewardGold} G
                  </p>
                </div>
                <div className="border-x border-[#D3C2A8]">
                  <p className="text-[11px] text-[#6B5847]">街の発展度</p>
                  <p className="font-mono-tabular text-base font-bold text-[#2B1F16]">
                    +{quest.rewardProsperity}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-[#6B5847]">基本経験値</p>
                  <p className="font-mono-tabular text-base font-bold text-[#2B1F16]">
                    +{quest.rewardExp} EXP
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-4 border-t border-[#D3C2A8] pt-3">
              <div className="flex flex-col gap-2">
                <button
                  type="button"
                  onClick={onOpenAssign}
                  className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-lg bg-amber-600 px-4 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-amber-500 whitespace-nowrap"
                >
                  <Users size={16} aria-hidden="true" />
                  <span>契約パーティーに依頼する</span>
                </button>
                <button
                  type="button"
                  disabled={Boolean(quest.isScenario) || gold < swapCost}
                  onClick={onSwapQuest}
                  className={`inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-md border px-3 text-xs font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-45 sm:h-10 sm:min-h-0 whitespace-nowrap ${
                    quest.isTrouble
                      ? 'border-orange-700/70 bg-orange-900/15 text-orange-950 hover:bg-orange-900/25'
                      : 'border-[#9E876A] bg-[#EDE2CE] text-[#2E2218] hover:bg-[#E2D2B7]'
                  }`}
                >
                  <RefreshCw size={13} aria-hidden="true" />
                  <span>
                    {quest.isScenario
                      ? '重要任務のため差し替え不可'
                      : quest.isTrouble
                        ? `もみ消し費で別件へ（${swapCost}G）`
                        : dailySwapCount > 0
                          ? `他の依頼を探す（${swapCost}G · 本日${dailySwapCount + 1}回目）`
                          : `他の依頼を探す（${swapCost}G · 同日内は段階値上げ）`}
                  </span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
