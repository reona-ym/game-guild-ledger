import { AlertTriangle, Coins, RefreshCw, Ticket, UserPlus, Users, X } from 'lucide-react';
import { ELEMENT_INFO } from '../data/guildData';
import { ScoutCandidate } from '../types/game';
import { getReputationRank } from '../utils/gameLogic';
import { ElementSymbol, PartyEmblem } from './AttributeIcon';

interface ScoutModalProps {
  isOpen: boolean;
  candidates: ScoutCandidate[];
  reputation: number;
  gold: number;
  freeTickets: number;
  partyCount: number;
  partyCap: number;
  rerollCost: number;
  onSelectCandidate: (candidate: ScoutCandidate) => void;
  onRerollCandidates: () => void;
  onClose: () => void;
}

export function ScoutModal({
  isOpen,
  candidates,
  reputation,
  gold,
  freeTickets,
  partyCount,
  partyCap,
  rerollCost,
  onSelectCandidate,
  onRerollCandidates,
  onClose,
}: ScoutModalProps) {
  if (!isOpen) return null;

  const repRank = getReputationRank(reputation);
  const isRosterFull = partyCount >= partyCap;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center overscroll-contain bg-black/80 p-0 backdrop-blur-xs sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="scout-modal-title"
    >
      <div className="flex h-dvh w-full max-w-4xl flex-col overflow-hidden bg-[#211A15] text-[#F5EFE6] shadow-2xl sm:h-auto sm:max-h-[90dvh] sm:rounded-xl sm:border sm:border-[#4A3B2F]">
        <div className="flex shrink-0 items-center justify-between gap-3 border-b border-[#3A2E24] px-4 py-3.5 sm:px-6 sm:py-4">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] sm:text-xs text-[#BBA993] font-mono-tabular">
              <span className={repRank.colorClass}>
                ギルド評判 {reputation}（{repRank.label}）
              </span>
              <span>·</span>
              <span>所持資金 {gold} G</span>
              <span>·</span>
              <span>
                在籍枠 {partyCount}/{partyCap}組
              </span>
            </div>
            <h2 id="scout-modal-title" className="mt-0.5 font-display text-lg font-bold sm:text-xl">
              冒険者パーティーの招集
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-[#4A3B2F] px-3.5 text-sm font-medium text-[#E5D7C6] transition-colors hover:bg-[#31261E] sm:h-10 sm:min-h-0 whitespace-nowrap shrink-0"
          >
            <X size={16} aria-hidden="true" />
            <span>閉じる</span>
          </button>
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto overscroll-contain p-4 desk-scroll sm:p-6">
          {freeTickets > 0 && (
            <div className="flex items-center gap-2 rounded-lg border border-emerald-700/50 bg-emerald-950/25 px-4 py-2.5 text-xs font-semibold text-emerald-300">
              <Ticket size={14} aria-hidden="true" />
              <span>無料招待枠 残り {freeTickets}回（0Gで契約可能）</span>
            </div>
          )}

          {isRosterFull && (
            <div className="flex items-center gap-2 rounded-lg border border-orange-700/50 bg-orange-950/25 px-4 py-2.5 text-xs text-orange-200">
              <AlertTriangle size={14} className="shrink-0 text-orange-300" aria-hidden="true" />
              <span>
                在籍上限（{partyCap}組）に達しています。契約するには既存のパーティーと契約解除して空きを作ってください。
              </span>
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {candidates.map((cand) => {
              const p = cand.party;
              const effectiveCost = freeTickets > 0 ? 0 : cand.hireCost;
              const canAfford = gold >= effectiveCost;
              const repInsufficient = reputation < p.requiredReputation;
              const canHire = !isRosterFull && canAfford;

              return (
                <div
                  key={cand.id}
                  className="flex flex-col justify-between rounded-lg border border-[#3B2F25] bg-[#1A1410] p-4"
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex min-w-0 items-center gap-3">
                        <PartyEmblem element={p.element} size={40} />
                        <div className="min-w-0">
                          <p className="text-[11px] text-[#B8A792]">
                            {cand.tierLabel} · {p.originTag} · {p.classTitle}
                          </p>
                          <h3 className="truncate font-display text-base font-bold text-[#F7EFE4]">
                            {p.name}
                          </h3>
                        </div>
                      </div>
                      <span className="font-mono-tabular text-sm font-bold text-amber-300 shrink-0">
                        Lv.{p.level}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 border-y border-[#2E241C] py-2 text-xs text-[#D8CBB9]">
                      <ElementSymbol element={p.element} size={13} />
                      <span>·</span>
                      <span className="inline-flex items-center gap-1 font-mono-tabular">
                        <Users size={12} aria-hidden="true" />
                        <span>{p.memberCount}名</span>
                      </span>
                      <span>·</span>
                      <span className="font-mono-tabular">
                        待機 {p.maxPatienceDays}日
                      </span>
                      <span>·</span>
                      <span
                        className={`font-mono-tabular ${
                          repInsufficient
                            ? 'font-semibold text-orange-300'
                            : 'text-[#CFC0AE]'
                        }`}
                      >
                        要求評判 {p.requiredReputation}
                      </span>
                    </div>

                    <div className="space-y-1 text-xs">
                      <p className="text-[#C7B7A3]">
                        構成: {p.membersNote}（{ELEMENT_INFO[p.element].specialty}）
                      </p>
                      <p className="leading-relaxed text-[#A89681]">
                        {p.backstory}
                      </p>
                    </div>

                    {repInsufficient && (
                      <p className="text-[11px] text-orange-300">
                        ※ 現在の評判（{reputation}）が要求値に届いていないため、契約後に離脱リスクがあります。
                      </p>
                    )}
                  </div>

                  <div className="mt-4 flex items-center justify-between gap-2 border-t border-[#2E241C] pt-3">
                    <div className="font-mono-tabular text-xs">
                      {freeTickets > 0 ? (
                        <span className="font-semibold text-emerald-300">
                          無料招待枠適用（通常 {cand.hireCost}G → 0G）
                        </span>
                      ) : (
                        <span
                          className={
                            canAfford ? 'font-semibold text-amber-300' : 'text-rose-400'
                          }
                        >
                          契約金: {cand.hireCost} G
                        </span>
                      )}
                    </div>

                    <button
                      type="button"
                      disabled={!canHire}
                      onClick={() => onSelectCandidate(cand)}
                      className="inline-flex min-h-[44px] items-center gap-1.5 rounded-md bg-amber-600 px-3.5 text-xs font-semibold text-white transition-colors hover:bg-amber-500 disabled:cursor-not-allowed disabled:bg-[#352A21] disabled:text-[#8E7D6A] sm:h-9 sm:min-h-0 whitespace-nowrap shrink-0"
                    >
                      <UserPlus size={13} aria-hidden="true" />
                      <span>
                        {freeTickets > 0
                          ? '無料枠で招集'
                          : `契約する（${cand.hireCost}G）`}
                      </span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="flex shrink-0 flex-col gap-2.5 border-t border-[#3A2E24] bg-[#1B1511] px-4 pt-3 pb-[max(0.875rem,env(safe-area-inset-bottom))] sm:flex-row sm:items-center sm:justify-between sm:px-6 sm:py-4">
          <span className="text-xs text-[#A89681]">
            候補の顔ぶれを入れ替えたい場合は再募集できます
          </span>
          <button
            type="button"
            disabled={gold < rerollCost}
            onClick={onRerollCandidates}
            className="inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-lg border border-[#4A3B2F] bg-[#251D17] px-4 text-xs font-semibold text-[#E5D7C6] transition-colors hover:bg-[#32271E] disabled:cursor-not-allowed disabled:opacity-45 sm:h-10 sm:min-h-0 sm:w-auto whitespace-nowrap shrink-0"
          >
            <RefreshCw size={13} aria-hidden="true" />
            <span>候補を入れ替える（{rerollCost}G）</span>
          </button>
        </div>
      </div>
    </div>
  );
}
