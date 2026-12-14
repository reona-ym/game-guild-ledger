import { X } from 'lucide-react';

interface TutorialTipProps {
  tip: { title: string; body: string };
  onDismiss: () => void;
  compact?: boolean;
}

export function TutorialTip({ tip, onDismiss, compact = false }: TutorialTipProps) {
  return (
    <div
      className={`rounded-xl border border-amber-500/40 bg-[#231b13]/95 ${
        compact ? 'px-3 py-1.5' : 'p-3'
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <p className="text-xs font-bold text-amber-300">{tip.title}</p>
        <button
          type="button"
          onClick={onDismiss}
          aria-label="ヒントを閉じる"
          className="shrink-0 rounded p-0.5 text-[#9c8b77] hover:bg-[#31261e] hover:text-white"
        >
          <X size={compact ? 12 : 13} aria-hidden="true" />
        </button>
      </div>
      <p
        className={`mt-1 leading-relaxed text-[#d8cbb9] ${
          compact ? 'line-clamp-2 text-[11px]' : 'text-[11px]'
        }`}
      >
        {tip.body}
      </p>
    </div>
  );
}
