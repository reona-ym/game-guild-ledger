import { ArrowRight, Ticket, UserPlus } from 'lucide-react';

interface PartyContractNoticeProps {
  openSlots: number;
  freeTickets: number;
  onOpen: () => void;
  compact?: boolean;
}

export function PartyContractNotice({
  openSlots,
  freeTickets,
  onOpen,
  compact = false,
}: PartyContractNoticeProps) {
  return (
    <button
      type="button"
      onClick={onOpen}
      aria-label="パーティーの契約が可能です。招集画面を開く"
      className={`flex w-full min-h-[46px] items-center gap-2 rounded-xl border text-left transition-colors ${
        freeTickets > 0
          ? 'border-emerald-400/75 bg-emerald-950/60 shadow-md shadow-emerald-950/40 hover:border-emerald-300 hover:bg-emerald-900/55'
          : 'border-amber-500/40 bg-[#231b13]/95 hover:border-amber-400/70 hover:bg-[#2c2117]'
      } ${compact ? 'px-2.5 py-2' : 'px-3.5 py-2.5'}`}
    >
      <UserPlus
        size={compact ? 15 : 17}
        className={`shrink-0 ${freeTickets > 0 ? 'text-emerald-300' : 'text-amber-300'}`}
        aria-hidden="true"
      />
      <span className="min-w-0 flex-1">
        <span
          className={`block font-bold ${
            freeTickets > 0 ? 'text-emerald-100' : 'text-amber-200'
          } ${compact ? 'text-[11px]' : 'text-xs'}`}
        >
          {freeTickets > 0
            ? '新しいパーティーを無料で雇えます'
            : 'パーティーの契約が可能です'}
        </span>
        <span
          className={`mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[#cbbca8] ${
            compact ? 'text-[10px]' : 'text-[11px]'
          }`}
        >
          <span className="font-mono-tabular">空き枠 残り{openSlots}組</span>
          {freeTickets > 0 && (
            <span className="inline-flex items-center gap-0.5 font-semibold text-emerald-300">
              <Ticket size={10} aria-hidden="true" />
              <span>無料招待 {freeTickets}回</span>
            </span>
          )}
        </span>
      </span>
      <ArrowRight
        size={compact ? 13 : 15}
        className={`shrink-0 ${freeTickets > 0 ? 'text-emerald-300' : 'text-amber-400'}`}
        aria-hidden="true"
      />
    </button>
  );
}
