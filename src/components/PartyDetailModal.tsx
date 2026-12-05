import { useState } from 'react';
import { Award, Clock, Coins, Compass, UserMinus, Users, X } from 'lucide-react';
import {
  ELEMENT_INFO,
  getGrowthMultiplierForMembers,
} from '../data/guildData';
import { AdventurerParty } from '../types/game';
import { getDismissSeveranceCost } from '../utils/gameLogic';
import { ElementSymbol, PartyEmblem } from './AttributeIcon';

interface PartyDetailModalProps {
  party: AdventurerParty | null;
  currentReputation: number;
  gold: number;
  canDismiss: boolean;
  freeDismissPenalty: number;
  onDismiss: (partyId: string, freeFallback: boolean) => void;
  onClose: () => void;
}

export function PartyDetailModal({
  party,
  currentReputation,
  gold,
  canDismiss,
  freeDismissPenalty,
  onDismiss,
  onClose,
}: PartyDetailModalProps) {
  const [confirmPartyId, setConfirmPartyId] = useState<string | null>(null);

  if (!party) return null;

  const repShort = currentReputation < party.requiredReputation;
  const elementMeta = ELEMENT_INFO[party.element];
  const growthMult = getGrowthMultiplierForMembers(party.memberCount);
  const expPct = Math.min(100, Math.round((party.exp / party.nextExp) * 100));
  const severanceCost = getDismissSeveranceCost(party);
  const canPaySeverance = gold >= severanceCost;
  const isConfirming = confirmPartyId === party.id;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="party-detail-title"
    >
      <div className="w-full max-w-xl overflow-hidden rounded-xl border border-[#4A3B2F] bg-[#211A15] text-[#F5EFE6] shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#3A2E24] px-6 py-4">
          <div className="flex items-center gap-3">
            <PartyEmblem element={party.element} size={42} />
            <div>
              <p className="text-xs text-amber-300">
                {party.originTag} · {party.classTitle}
              </p>
              <h2 id="party-detail-title" className="font-display text-xl font-bold">
                {party.name}
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              setConfirmPartyId(null);
              onClose();
            }}
            className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-[#4A3B2F] px-3.5 text-sm font-medium text-[#E5D7C6] transition-colors hover:bg-[#31261E] whitespace-nowrap shrink-0"
          >
            <X size={16} aria-hidden="true" />
            <span>閉じる</span>
          </button>
        </div>

        <div className="max-h-[68vh] space-y-5 overflow-y-auto p-6 desk-scroll">
          {/* Core stats */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 rounded-lg border border-[#3A2E24] bg-[#19130F] p-3.5 text-xs">
            <div>
              <p className="text-[#9E8C77]">現在レベル</p>
              <p className="mt-1 font-mono-tabular text-base font-bold text-amber-300">
                Lv.{party.level}
              </p>
            </div>
            <div>
              <p className="text-[#9E8C77]">人数・成長補正</p>
              <p className="mt-1 font-mono-tabular text-base font-bold text-[#F5EFE6]">
                {party.memberCount}名（{growthMult.toFixed(2)}x）
              </p>
            </div>
            <div>
              <p className="text-[#9E8C77]">要求評判 / 達成数</p>
              <p
                className={`mt-1 font-mono-tabular text-base font-bold ${
                  repShort ? 'text-orange-300' : 'text-emerald-300'
                }`}
              >
                評判 {party.requiredReputation} · {party.completedQuests}件
              </p>
            </div>
            <div>
              <p className="text-[#9E8C77]">現在の状態</p>
              <p className="mt-1 text-sm font-semibold text-[#F5EFE6]">
                {party.condition === 'on_mission' && party.activeMission
                  ? `遠征中（あと${party.activeMission.daysRemaining}日）`
                  : party.condition === 'injured'
                    ? `療養中（あと${party.recoveryDays}日）`
                    : repShort
                      ? '評判不足で不満'
                      : '待機中'}
              </p>
            </div>
          </div>

          {/* Temperament & Specialty */}
          <div className="rounded-lg border border-[#3A2E24] bg-[#19130F] p-4 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="inline-flex items-center gap-1.5 font-semibold text-[#E8DBC9]">
                <Compass size={14} className="text-amber-400" aria-hidden="true" />
                <span>パーティーの気質・性格</span>
              </span>
              <ElementSymbol element={party.element} size={15} variant="dark" />
            </div>
            <p className="text-xs leading-relaxed text-[#CFC0AE]">
              {elementMeta.specialty}。{party.trait}。
            </p>
          </div>

          {/* Composition & Living Runway */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="rounded-lg border border-[#3A2E24] bg-[#19130F] p-3.5 space-y-1">
              <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#E8DBC9]">
                <Users size={14} className="text-amber-400" aria-hidden="true" />
                <span>構成メンバー</span>
              </p>
              <p className="text-xs leading-relaxed text-[#CFC0AE]">
                {party.membersNote}
              </p>
            </div>
            <div className="rounded-lg border border-[#3A2E24] bg-[#19130F] p-3.5 space-y-1">
              <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#E8DBC9]">
                <Coins size={14} className="text-amber-400" aria-hidden="true" />
                <span>暮らしの余裕（待機限界）</span>
              </p>
              <p className="text-xs leading-relaxed text-[#CFC0AE]">
                仕事をせずともあと{' '}
                <strong
                  className={
                    party.patienceDays <= 1 ? 'text-rose-400' : 'text-amber-300'
                  }
                >
                  {party.patienceDays}日
                </strong>{' '}
                は暮らせる（最大 {party.maxPatienceDays}日）
              </p>
            </div>
          </div>

          {/* EXP bar */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="inline-flex items-center gap-1.5 text-[#D8CBB9]">
                <Award size={14} className="text-amber-400" aria-hidden="true" />
                <span>次のレベルまでの経験値</span>
              </span>
              <span className="font-mono-tabular text-[#BBA993]">
                {party.exp} / {party.nextExp} EXP
              </span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-sm bg-[#16110E]">
              <div
                className="h-full bg-amber-500"
                style={{ width: `${expPct}%` }}
              />
            </div>
          </div>

          {/* Narrative Backstory */}
          <div className="rounded-lg border border-[#3A2E24] bg-[#1A1410] p-4 space-y-1.5">
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-300">
              <Clock size={14} aria-hidden="true" />
              <span>ギルド登録時の聞き取りメモ</span>
            </p>
            <p className="text-sm leading-relaxed text-[#E5D7C6]">
              {party.backstory}
            </p>
          </div>

          {party.condition === 'on_mission' && party.activeMission && (
            <div className="rounded-lg border border-sky-700/40 bg-sky-950/25 p-3.5 text-xs text-sky-200">
              現在、{party.activeMission.quests.map((q) => `「${q.title}」`).join('・')}を遂行中（帰還まであと {party.activeMission.daysRemaining}日）。
            </div>
          )}
        </div>

        {/* Bottom Dismissal Area (safely separated from main roster cards) */}
        <div className="border-t border-[#3A2E24] bg-[#19130F] px-6 py-4">
          {party.condition === 'on_mission' ? (
            <p className="text-xs text-[#8E7D6A]">
              ※ 遠征中のため追放できません。帰還後に契約を見直せます。
            </p>
          ) : !canDismiss ? (
            <p className="text-xs text-[#8E7D6A]">
              ※ 最後の1組であり、新しい部隊を呼ぶ余力がないため追放できません。
            </p>
          ) : isConfirming ? (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs font-medium text-rose-200">
                {canPaySeverance
                  ? `本当に「${party.name}」を追放しますか？（手切れ金 ${severanceCost}G · 評判低下なし）`
                  : `資金不足のため無償追放となります（ギルド評判 -${freeDismissPenalty}）`}
              </p>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    setConfirmPartyId(null);
                    onDismiss(party.id, !canPaySeverance);
                  }}
                  className="inline-flex h-9 items-center gap-1.5 rounded-md bg-rose-700 px-3.5 text-xs font-semibold text-white transition-colors hover:bg-rose-600 whitespace-nowrap shrink-0"
                >
                  <UserMinus size={13} aria-hidden="true" />
                  <span>
                    {canPaySeverance
                      ? `手切れ金 ${severanceCost}G で追放`
                      : `無償追放（評判-${freeDismissPenalty}）`}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmPartyId(null)}
                  className="inline-flex h-9 items-center rounded-md border border-[#4A3B2F] px-3 text-xs font-medium text-[#E5D7C6] hover:bg-[#2E241C] whitespace-nowrap shrink-0"
                >
                  やめる
                </button>
              </div>
            </div>
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs text-[#9E8C77]">
                {canPaySeverance
                  ? `契約を解消して枠を空けられます（手切れ金 ${severanceCost}G · 評判維持）`
                  : `手切れ金 ${severanceCost}G が不足しています（無償追放時は評判 -${freeDismissPenalty}）`}
              </span>
              <button
                type="button"
                onClick={() => setConfirmPartyId(party.id)}
                className="inline-flex h-9 items-center gap-1.5 rounded-md border border-rose-700/60 bg-rose-950/25 px-3.5 text-xs font-semibold text-rose-300 transition-colors hover:bg-rose-950/50 whitespace-nowrap shrink-0"
              >
                <UserMinus size={13} aria-hidden="true" />
                <span>パーティーを追放する</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
