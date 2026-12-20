import { ArrowRight, HeartPulse } from 'lucide-react';
import type { AdventurerParty } from '../../types/game';

interface PartyInjuryNoticeProps {
  injuredParties: AdventurerParty[];
  healCost: number;
  onOpen: () => void;
  compact?: boolean;
}

export function PartyInjuryNotice({
  injuredParties,
  healCost,
  onOpen,
  compact = false,
}: PartyInjuryNoticeProps) {
  const count = injuredParties.length;
  const minRecoveryDays = Math.max(
    0,
    Math.min(...injuredParties.map((p) => p.recoveryDays))
  );
  const isSingle = count === 1;
  const title = isSingle
    ? `${injuredParties[0].name}が療養中です`
    : `負傷した部隊が${count}組療養中です`;
  const recoveryLabel = isSingle
    ? `あと${minRecoveryDays}週で復帰`
    : `最短あと${minRecoveryDays}週で復帰`;

  return (
    <button
      type="button"
      onClick={onOpen}
      aria-label={`${title}。部隊画面を開く`}
      className={`flex w-full min-h-[44px] items-center gap-2 rounded-xl border border-rose-500/40 bg-[#231315]/95 text-left transition-colors hover:border-rose-400/70 hover:bg-[#2c1719] ${
        compact ? 'px-2.5 py-1.5' : 'px-3 py-2'
      }`}
    >
      <HeartPulse
        size={compact ? 14 : 16}
        className="shrink-0 text-rose-300"
        aria-hidden="true"
      />
      <span className="min-w-0 flex-1">
        <span
          className={`block truncate font-semibold text-rose-200 ${
            compact ? 'text-[11px]' : 'text-xs'
          }`}
        >
          {title}
        </span>
        <span
          className={`mt-0.5 block text-[#c9a9a9] ${
            compact ? 'text-[10px]' : 'text-[11px]'
          }`}
        >
          <span className="font-mono-tabular">{recoveryLabel}</span>
          <span className="font-mono-tabular">
            {' '}
            · 治療薬 -1週（{healCost}G）
          </span>
        </span>
      </span>
      <ArrowRight
        size={compact ? 13 : 15}
        className="shrink-0 text-rose-400"
        aria-hidden="true"
      />
    </button>
  );
}
