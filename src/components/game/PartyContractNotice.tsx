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
      className={`flex w-full min-h-[44px] items-center gap-2 rounded-xl border border-amber-500/40 bg-[#231b13]/95 text-left transition-colors hover:border-amber-400/70 hover:bg-[#2c2117] ${
        compact ? 'px-2.5 py-1.5' : 'px-3 py-2'
      }`}
    >
      <UserPlus
        size={compact ? 14 : 16}
        className="shrink-0 text-amber-300"
        aria-hidden="true"
      />
      <span className="min-w-0 flex-1">
        <span
          className={`block font-semibold text-amber-200 ${
            compact ? 'text-[11px]' : 'text-xs'
          }`}
        >
          パーティーの契約が可能です
        </span>
        <span
          className={`mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[#bba993] ${
            compact ? 'text-[10px]' : 'text-[11px]'
          }`}
        >
          <span className="font-mono-tabular">空き枠 残り{openSlots}組</span>
          {freeTickets > 0 && (
            <span className="inline-flex items-center gap-0.5 font-semibold text-emerald-300">
              <Ticket size={10} aria-hidden="true" />
              <span>無料招待枠あり</span>
            </span>
          )}
        </span>
      </span>
      <ArrowRight
        size={compact ? 13 : 15}
        className="shrink-0 text-amber-400"
        aria-hidden="true"
      />
    </button>
  );
}
