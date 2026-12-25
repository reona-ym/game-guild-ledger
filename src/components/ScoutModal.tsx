import { AlertTriangle, RefreshCw, Ticket, UserPlus, Users } from 'lucide-react';
import { getPartyEquipmentBonus } from '../data/equipmentData';
import { ELEMENT_INFO } from '../data/guildData';
import { ScoutCandidate } from '../types/game';
import { getReputationRank } from '../utils/gameLogic';
import { ElementSymbol, PartyEmblem } from './AttributeIcon';
import { SheetFrame } from './game/SheetFrame';

interface ScoutModalProps {
  isOpen: boolean;
  candidates: ScoutCandidate[];
  reputation: number;
  gold: number;
  freeTickets: number;
  heroCandidate?: ScoutCandidate | null;
  heroCandidateRemainingWeeks?: number;
  onSelectHeroCandidate?: () => void;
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
  heroCandidate = null,
  heroCandidateRemainingWeeks = 0,
  onSelectHeroCandidate,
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
    <SheetFrame
      open
      onClose={onClose}
      size="2xl"
      titleId="scout-modal-title"
      headerContent={
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 font-mono-tabular text-[11px] text-[#bba993] sm:text-xs">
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
          <h2
            id="scout-modal-title"
            className="mt-0.5 truncate font-display text-lg font-bold sm:text-xl"
          >
            冒険者パーティーの招集
          </h2>
        </div>
      }
      footer={
        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
          <span className="text-xs text-[#a89681]">
            候補の顔ぶれを入れ替えたい場合は再募集できます
          </span>
          <button
            type="button"
            disabled={gold < rerollCost}
            onClick={onRerollCandidates}
            className="inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-lg border border-[#4a3b2f] bg-[#251d17] px-4 text-xs font-semibold text-[#e5d7c6] transition-colors hover:bg-[#32271e] disabled:cursor-not-allowed disabled:opacity-45 sm:h-10 sm:min-h-0 sm:w-auto whitespace-nowrap shrink-0"
          >
            <RefreshCw size={13} aria-hidden="true" />
            <span>候補を入れ替える（{rerollCost}G）</span>
          </button>
        </div>
      }
    >
      <div className="space-y-4 p-4 sm:p-6">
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

          {heroCandidate && onSelectHeroCandidate && (
            <section
              aria-label="特別招集：新たな勇者候補"
              className="rounded-lg border border-amber-500/55 bg-[#23190f] p-4 shadow-[0_6px_18px_rgba(0,0,0,0.4)]"
            >
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-amber-500/25 pb-2">
                <p className="font-display text-sm font-bold text-amber-200">
                  特別招集 · 新たな勇者候補
                </p>
                <span className="font-mono-tabular text-[11px] font-semibold text-amber-300">
                  滞在 残り{heroCandidateRemainingWeeks}週 · 入れ替え対象外
                </span>
              </div>

              <div className="flex flex-col gap-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <PartyEmblem element={heroCandidate.party.element} size={42} />
                    <div className="min-w-0">
                      <p className="text-[11px] text-amber-200/80">
                        {heroCandidate.party.originTag} · {heroCandidate.party.classTitle}
                      </p>
                      <h3 className="truncate font-display text-base font-bold text-[#FAF2E6]">
                        {heroCandidate.party.name}
                      </h3>
                    </div>
                  </div>
                  <span className="shrink-0 font-mono-tabular text-sm font-bold text-amber-300">
                    Lv.{heroCandidate.party.level}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#E5D7C6]">
                  <ElementSymbol element={heroCandidate.party.element} size={13} />
                  <span>·</span>
                  <span className="inline-flex items-center gap-1 font-mono-tabular">
                    <Users size={12} aria-hidden="true" />
                    <span>{heroCandidate.party.memberCount}名</span>
                  </span>
                  <span>·</span>
                  <span className="font-mono-tabular">
                    初期装備戦力計 {getPartyEquipmentBonus(heroCandidate.party).totalGearPower}
                  </span>
                  <span>·</span>
                  <span className="text-amber-200/90">最大Lv.8</span>
                </div>

                <p className="text-xs leading-relaxed text-[#D0C0AC]">
                  {heroCandidate.party.backstory}
                </p>

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-amber-500/20 pt-3">
                  <span className="font-mono-tabular text-xs font-semibold text-emerald-300">
                    契約金: 0 G（無料 · 招待枠消費なし）
                  </span>
                  <button
                    type="button"
                    disabled={isRosterFull}
                    onClick={onSelectHeroCandidate}
                    className="inline-flex min-h-[44px] items-center gap-1.5 rounded-md bg-amber-600 px-4 text-xs font-semibold text-white transition-colors hover:bg-amber-500 disabled:cursor-not-allowed disabled:bg-[#352A21] disabled:text-[#8E7D6A] sm:h-9 sm:min-h-0 whitespace-nowrap shrink-0"
                  >
                    <UserPlus size={13} aria-hidden="true" />
                    <span>
                      {isRosterFull ? '在籍上限のため契約不可' : '勇者候補を迎える（0G）'}
                    </span>
                  </button>
                </div>
              </div>
            </section>
          )}

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {candidates.map((cand) => {
              const p = cand.party;
              const useFreeTicket = freeTickets > 0 && cand.hireCost > 0;
              const effectiveCost = useFreeTicket ? 0 : cand.hireCost;
              const canAfford = gold >= effectiveCost;
              const repInsufficient = p.level > 1 && reputation < p.requiredReputation;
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
                        満足 {p.satisfaction ?? 70} · 士気 {p.morale ?? 68} · 絆 {Math.floor(p.bondLevel ?? 15)}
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
                      {(() => {
                        const gearSummary = getPartyEquipmentBonus(p);
                        return (
                          <p className="font-mono-tabular text-[11px] text-[#bba993]">
                            初期装備戦力計 {gearSummary.totalGearPower}
                            {gearSummary.keepsakeCount > 0
                              ? ` · 思い出の品 ${gearSummary.keepsakeCount}点所持（更新不可）`
                              : ''}
                          </p>
                        );
                      })()}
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
                      {useFreeTicket ? (
                        <span className="font-semibold text-emerald-300">
                          無料招待枠適用（通常 {cand.hireCost}G → 0G）
                        </span>
                      ) : cand.hireCost === 0 ? (
                        <span className="font-semibold text-emerald-300">
                          契約金: 0 G（無料）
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
                        {useFreeTicket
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
    </SheetFrame>
  );
}
