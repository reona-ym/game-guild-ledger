import { useState } from 'react';
import { X, Building2, ScrollText, Coins } from 'lucide-react';
import { TOWN_STAGES } from '../data/guildData';
import { ChronicleEntry } from '../types/game';
import { getReputationRank, getThreatStage, getTownStage } from '../utils/gameLogic';

interface TownModalProps {
  isOpen: boolean;
  onClose: () => void;
  townLevel: number;
  prosperity: number;
  reputation: number;
  threat: number;
  freeTickets: number;
  day: number;
  gold: number;
  partyCount: number;
  chronicle: ChronicleEntry[];
  investCost: number;
  investProsperityGain: number;
  onInvestTown: () => void;
}

export function TownModal({
  isOpen,
  onClose,
  townLevel,
  prosperity,
  reputation,
  threat,
  freeTickets,
  day,
  gold,
  partyCount,
  chronicle,
  investCost,
  investProsperityGain,
  onInvestTown,
}: TownModalProps) {
  const [imgError, setImgError] = useState(false);

  if (!isOpen) return null;

  const currentStage = getTownStage(townLevel);
  const repRank = getReputationRank(reputation);
  const threatStage = getThreatStage(threat);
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

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="town-modal-title"
    >
      <div className="relative w-full max-w-4xl overflow-hidden rounded-xl border border-[#4A3B2F] bg-[#211A15] text-[#F5EFE6] shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#3A2E24] px-6 py-4">
          <div className="flex items-center gap-3">
            <Building2 size={20} className="text-amber-400" aria-hidden="true" />
            <h2 id="town-modal-title" className="font-display text-xl font-bold">
              村の発展状況 · {currentStage.title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-[#4A3B2F] px-3.5 text-sm font-medium text-[#E5D7C6] transition-colors hover:bg-[#31261E] whitespace-nowrap shrink-0"
          >
            <X size={16} aria-hidden="true" />
            <span>閉じる</span>
          </button>
        </div>

        <div className="grid max-h-[82vh] grid-cols-1 gap-6 overflow-y-auto p-6 md:grid-cols-5 desk-scroll">
          <div className="space-y-4 md:col-span-3">
            <div className="relative aspect-video w-full overflow-hidden rounded-lg border border-[#3E3126] bg-[#16110E]">
              {!imgError ? (
                <img
                  src={currentStage.imagePath}
                  alt={currentStage.title}
                  referrerPolicy="no-referrer"
                  onError={() => setImgError(true)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#2B2118] to-[#18120D] p-6 text-center">
                  <Building2 size={36} className="mb-2 text-amber-400" />
                  <p className="font-display text-lg font-bold">{currentStage.title}</p>
                </div>
              )}
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/45 to-transparent p-4">
                <p className="text-xs text-amber-300 font-mono-tabular">
                  街ランク Lv.{townLevel} · {day}日目
                </p>
                <p className="font-display text-lg font-bold text-white">
                  {currentStage.title}
                </p>
                <p className="text-xs text-[#DDD0BF]">{currentStage.subtitle}</p>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3 rounded-lg border border-[#3A2E24] bg-[#19130F] p-3 text-xs font-mono-tabular">
              <div>
                <p className="text-[#9E8C77]">ギルドの評判</p>
                <p className={`mt-0.5 font-bold ${repRank.colorClass}`}>
                  {reputation} · {repRank.label}
                </p>
              </div>
              <div className="border-x border-[#2E241C] px-3">
                <p className="text-[#9E8C77]">地域の脅威度</p>
                <p className={`mt-0.5 font-bold ${threatStage.colorClass}`}>
                  {threat}% · {threatStage.label}
                </p>
              </div>
              <div className="pl-1">
                <p className="text-[#9E8C77]">無料招待枠</p>
                <p className="mt-0.5 font-bold text-emerald-300">
                  残り {freeTickets}回
                </p>
              </div>
            </div>

            <div className="rounded-lg border border-[#3A2E24] bg-[#19130F] p-4 space-y-3">
              <div className="flex items-center justify-between text-sm">
                <span className="font-medium text-[#E8DBC9]">
                  発展度進捗（不可逆）
                </span>
                <span className="font-mono-tabular text-amber-300">
                  {nextStage
                    ? `${prosperity} / ${stageTarget}（次ランクまで残り ${Math.max(0, stageTarget - prosperity)}）`
                    : `${prosperity} · 最高発展段階に到達`}
                </span>
              </div>
              <div className="h-2.5 w-full overflow-hidden rounded-sm bg-[#2E241C]">
                <div
                  className="h-full bg-amber-500 transition-transform duration-300"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#BBA993]">
                  <span>{currentStage.unlockNote}</span>
                  <span>·</span>
                  <span>資金: {gold} G</span>
                  <span>·</span>
                  <span>パーティー: {partyCount}/{currentStage.partyCap}組</span>
                </div>
                <button
                  type="button"
                  disabled={gold < investCost}
                  onClick={onInvestTown}
                  className="inline-flex h-9 items-center gap-1.5 rounded-md bg-amber-600 px-3.5 text-xs font-semibold text-white transition-colors hover:bg-amber-500 disabled:cursor-not-allowed disabled:bg-[#352A21] disabled:text-[#8E7D6A] whitespace-nowrap shrink-0"
                >
                  <Coins size={13} aria-hidden="true" />
                  <span>
                    街へ投資（{investCost}G → 発展+{investProsperityGain}）
                  </span>
                </button>
              </div>
            </div>

            <div className="space-y-2">
              <h3 className="text-sm font-semibold text-[#E8DBC9]">
                発展段階一覧
              </h3>
              <div className="space-y-1.5">
                {TOWN_STAGES.map((stage) => {
                  const unlocked = townLevel >= stage.level;
                  return (
                    <div
                      key={stage.level}
                      className={`flex items-center justify-between rounded-md border px-3 py-2 text-xs ${
                        unlocked
                          ? 'border-amber-700/40 bg-amber-950/20 text-[#F5EFE6]'
                          : 'border-[#332820] bg-[#18120E] text-[#8E7D6A]'
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <span className="font-mono-tabular font-semibold">
                          Lv.{stage.level}
                        </span>
                        <span className="font-medium">{stage.title}</span>
                      </div>
                      <span className="text-right">{stage.unlockNote}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="flex flex-col rounded-lg border border-[#3A2E24] bg-[#19130F] p-4 md:col-span-2">
            <div className="mb-3 flex items-center gap-2 border-b border-[#332820] pb-2.5">
              <ScrollText size={16} className="text-amber-400" aria-hidden="true" />
              <h3 className="text-sm font-semibold text-[#F5EFE6]">
                ギルド日誌（これまでの記録）
              </h3>
            </div>
            {chronicle.length === 0 ? (
              <p className="py-8 text-center text-xs text-[#9C8B77]">
                まだ記録がありません。最初の依頼を割り振って業務を始めましょう。
              </p>
            ) : (
              <ul className="space-y-2.5 overflow-y-auto pr-1 text-xs desk-scroll max-h-[420px]">
                {chronicle.map((entry, idx) => (
                  <li
                    key={`${entry.day}-${idx}`}
                    className="border-b border-[#2D231B] pb-2 last:border-none"
                  >
                    <div className="mb-0.5 flex items-center gap-2 font-mono-tabular text-[11px] text-[#9E8C77]">
                      <span>{entry.day}日目</span>
                      <span>·</span>
                      <span
                        className={
                          entry.kind === 'growth'
                            ? 'text-emerald-400'
                            : entry.kind === 'warning'
                              ? 'text-rose-400'
                              : 'text-[#B5A38D]'
                        }
                      >
                        {entry.kind === 'growth'
                          ? '発展・成長'
                          : entry.kind === 'warning'
                            ? '損害・警告'
                            : '業務記録'}
                      </span>
                    </div>
                    <p className="leading-relaxed text-[#E5D8C7]">{entry.message}</p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
