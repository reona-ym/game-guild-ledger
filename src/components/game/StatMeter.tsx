import type { ReactNode } from 'react';

type StatTone = 'brass' | 'positive' | 'warning' | 'danger' | 'muted';

const TONE_BAR: Record<StatTone, string> = {
  brass: 'bg-amber-500',
  positive: 'bg-emerald-500',
  warning: 'bg-orange-500',
  danger: 'bg-rose-500',
  muted: 'bg-[#8d765f]',
};

interface StatMeterProps {
  label: string;
  value: ReactNode;
  pct?: number;
  tone?: StatTone;
  icon?: ReactNode;
  bar?: boolean;
  detail?: ReactNode;
  onClick?: () => void;
  ariaLabel?: string;
  title?: string;
  className?: string;
  compact?: boolean;
}

export function StatMeter({
  label,
  value,
  pct,
  tone = 'brass',
  icon,
  bar = true,
  detail,
  onClick,
  ariaLabel,
  title,
  className = '',
  compact = false,
}: StatMeterProps) {
  const clampedPct = Math.max(0, Math.min(100, Math.round(pct ?? 0)));
  const content = (
    <>
      <span className="flex min-w-0 items-center gap-1 text-[10px] font-medium text-ink-muted">
        {icon}
        <span className="truncate">{label}</span>
      </span>
      <span
        className={`flex min-w-0 items-baseline gap-1 font-mono-tabular font-bold text-ink ${
          compact ? 'text-[11px]' : 'text-xs'
        }`}
      >
        <span className="truncate">{value}</span>
        {detail}
      </span>
      {bar && (
        <span
          className="gauge-track mt-1 block h-1.5 w-full"
          role="progressbar"
          aria-label={ariaLabel ?? label}
          aria-valuenow={clampedPct}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <span
            className={`block h-full transition-[width] duration-200 ${TONE_BAR[tone]}`}
            style={{ width: `${clampedPct}%` }}
          />
        </span>
      )}
    </>
  );

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        title={title}
        aria-label={ariaLabel}
        className={`flex min-h-[44px] min-w-0 flex-col rounded-md px-1 py-0.5 text-left transition-colors hover:bg-panel-raised ${className}`}
      >
        {content}
      </button>
    );
  }

  return (
    <div title={title} className={`flex min-w-0 flex-col ${className}`}>
      {content}
    </div>
  );
}
