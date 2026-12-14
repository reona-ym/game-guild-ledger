import { useState } from 'react';
import { Award, Clock, Coins, Compass, UserMinus, Users } from 'lucide-react';
import {
  ELEMENT_INFO,
  getGrowthMultiplierForMembers,
  getMaxLevelForParty,
} from '../data/guildData';
import { AdventurerParty } from '../types/game';
import { getDismissSeveranceCost } from '../utils/gameLogic';
import { ElementSymbol, PartyEmblem } from './AttributeIcon';
import { SheetFrame } from './game/SheetFrame';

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
  const maxPartyLv = getMaxLevelForParty(Boolean(party.isHeroParty));
  const isAtMaxLv = party.level >= maxPartyLv;
  const expPct = isAtMaxLv
    ? 100
    : Math.min(100, Math.round((party.exp / party.nextExp) * 100));
  const severanceCost = getDismissSeveranceCost(party);
  const canPaySeverance = gold >= severanceCost;
  const isConfirming = confirmPartyId === party.id;

  const footer =
    party.condition === 'on_mission' ? (
      <p className="text-xs text-[#8e7d6a]">
        ※ 遠征中のため契約解除できません。帰還後に見直せます。
      </p>
    ) : !canDismiss ? (
      <p className="text-xs text-[#8e7d6a]">
        ※ 最後の1組であり、新しい部隊を呼ぶ余力がないため契約解除できません。
      </p>
    ) : isConfirming ? (
      <div className="flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
        <div className="space-y-1 text-xs font-medium text-rose-200">
          <p>
            {canPaySeverance
              ? `本当に「${party.name}」の契約を解除しますか？（手切れ金 ${severanceCost}G · 評判低下なし）`
              : `資金不足のため手切れ金なしの契約解除となります（ギルド評判 -${freeDismissPenalty}）`}
          </p>
          {party.isHeroParty && (
            <p className="font-bold text-rose-300">
              ※ 勇者パーティーは一度契約解除すると、二度と募集には現れません。
            </p>
          )}
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setConfirmPartyId(null);
              onDismiss(party.id, !canPaySeverance);
            }}
            className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-md bg-rose-700 px-3.5 text-xs font-semibold text-white transition-colors hover:bg-rose-600 sm:h-9 sm:min-h-0 sm:flex-none whitespace-nowrap shrink-0"
          >
            <UserMinus size={13} aria-hidden="true" />
            <span>
              {canPaySeverance
                ? `手切れ金 ${severanceCost}G で契約解除`
                : `無償で契約解除（評判-${freeDismissPenalty}）`}
            </span>
          </button>
          <button
            type="button"
            onClick={() => setConfirmPartyId(null)}
            className="inline-flex min-h-[44px] items-center justify-center rounded-md border border-[#4a3b2f] px-3.5 text-xs font-medium text-[#e5d7c6] hover:bg-[#2e241c] sm:h-9 sm:min-h-0 whitespace-nowrap shrink-0"
          >
            やめる
          </button>
        </div>
      </div>
    ) : (
      <div className="flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
        <span className="text-xs text-[#9e8c77]">
          {canPaySeverance
            ? `契約を解除して枠を空けられます（手切れ金 ${severanceCost}G · 評判維持）`
            : `手切れ金 ${severanceCost}G が不足しています（無償での契約解除は評判 -${freeDismissPenalty}）`}
        </span>
        <button
          type="button"
          onClick={() => setConfirmPartyId(party.id)}
          className="inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-md border border-rose-700/60 bg-rose-950/25 px-3.5 text-xs font-semibold text-rose-300 transition-colors hover:bg-rose-950/50 sm:h-9 sm:min-h-0 sm:w-auto whitespace-nowrap shrink-0"
        >
          <UserMinus size={13} aria-hidden="true" />
          <span>契約解除</span>
        </button>
      </div>
    );

  return (
    <SheetFrame
      open
      onClose={() => {
        setConfirmPartyId(null);
        onClose();
      }}
      size="lg"
      zClassName="z-[70]"
      titleId="party-detail-title"
      headerContent={
        <div className="flex min-w-0 items-center gap-3">
          <PartyEmblem element={party.element} size={40} />
          <div className="min-w-0">
            <p className="truncate text-xs text-amber-300">
              {party.originTag} · {party.classTitle}
            </p>
            <h2
              id="party-detail-title"
              className="truncate font-display text-lg font-bold sm:text-xl"
            >
              {party.name}
            </h2>
          </div>
        </div>
      }
      footer={footer}
    >
      <div className="space-y-4 p-4 sm:space-y-5 sm:p-6">
        <div className="grid grid-cols-2 gap-3 rounded-lg border border-[#3a2e24] bg-[#19130f] p-3.5 text-xs sm:grid-cols-4">
          <div>
            <p className="text-[#9e8c77]">現在レベル</p>
            <p className="mt-1 font-mono-tabular text-base font-bold text-amber-300">
              Lv.{party.level}/{maxPartyLv}
              {party.isHeroParty ? ' · 勇者' : ''}
            </p>
          </div>
          <div>
            <p className="text-[#9e8c77]">人数・成長補正</p>
            <p className="mt-1 font-mono-tabular text-base font-bold text-[#f5efe6]">
              {party.memberCount}名（{growthMult.toFixed(2)}x）
            </p>
          </div>
          <div>
            <p className="text-[#9e8c77]">要求評判 / 達成数</p>
            <p
              className={`mt-1 font-mono-tabular text-base font-bold ${
                repShort ? 'text-orange-300' : 'text-emerald-300'
              }`}
            >
              評判 {party.requiredReputation} · {party.completedQuests}件
            </p>
          </div>
          <div>
            <p className="text-[#9e8c77]">現在の状態</p>
            <p className="mt-1 text-sm font-semibold text-[#f5efe6]">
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

        <div className="space-y-2 rounded-lg border border-[#3a2e24] bg-[#19130f] p-4">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="inline-flex items-center gap-1.5 font-semibold text-[#e8dbc9]">
              <Compass size={14} className="text-amber-400" aria-hidden="true" />
              <span>パーティーの気質・性格</span>
            </span>
            <ElementSymbol element={party.element} size={15} variant="dark" />
          </div>
          <p className="text-xs leading-relaxed text-[#cfc0ae]">
            {elementMeta.specialty}。{party.trait}。
          </p>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="space-y-1 rounded-lg border border-[#3a2e24] bg-[#19130f] p-3.5">
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#e8dbc9]">
              <Users size={14} className="text-amber-400" aria-hidden="true" />
              <span>構成メンバー</span>
            </p>
            <p className="text-xs leading-relaxed text-[#cfc0ae]">
              {party.membersNote}
            </p>
          </div>
          <div className="space-y-1 rounded-lg border border-[#3a2e24] bg-[#19130f] p-3.5">
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#e8dbc9]">
              <Coins size={14} className="text-amber-400" aria-hidden="true" />
              <span>暮らしの余裕（待機限界）</span>
            </p>
            <p className="text-xs leading-relaxed text-[#cfc0ae]">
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

        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="inline-flex items-center gap-1.5 text-[#d8cbb9]">
              <Award size={14} className="text-amber-400" aria-hidden="true" />
              <span>次のレベルまでの経験値</span>
            </span>
            <span className="font-mono-tabular text-[#bba993]">
              {isAtMaxLv ? '最大レベル到達（MAX）' : `${party.exp} / ${party.nextExp} EXP`}
            </span>
          </div>
          <div className="gauge-track h-2 w-full">
            <div className="h-full bg-amber-500" style={{ width: `${expPct}%` }} />
          </div>
        </div>

        <div className="space-y-1.5 rounded-lg border border-[#3a2e24] bg-[#1a1410] p-4">
          <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-300">
            <Clock size={14} aria-hidden="true" />
            <span>ギルド登録時の聞き取りメモ</span>
          </p>
          <p className="text-sm leading-relaxed text-[#e5d7c6]">{party.backstory}</p>
        </div>

        {party.condition === 'on_mission' && party.activeMission && (
          <div className="rounded-lg border border-sky-700/40 bg-sky-950/25 p-3.5 text-xs text-sky-200">
            現在、
            {party.activeMission.quests.map((q) => `「${q.title}」`).join('・')}
            を遂行中（帰還まであと {party.activeMission.daysRemaining}日）。
          </div>
        )}
      </div>
    </SheetFrame>
  );
}
