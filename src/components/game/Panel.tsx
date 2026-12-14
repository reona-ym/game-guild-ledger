import { HelpCircle } from 'lucide-react';
import type { ReactNode } from 'react';

interface PanelProps {
  children: ReactNode;
  className?: string;
  title?: ReactNode;
  icon?: ReactNode;
  actions?: ReactNode;
  bodyClassName?: string;
  id?: string;
}

export function Panel({
  children,
  className = '',
  title,
  icon,
  actions,
  bodyClassName = '',
  id,
}: PanelProps) {
  return (
    <section id={id} className={`game-panel min-w-0 ${className}`}>
      {(title || actions) && (
        <div className="flex items-center justify-between gap-2 border-b border-[#33271e] px-3 py-2">
          <h2 className="inline-flex min-w-0 items-center gap-1.5 font-display text-sm font-bold text-ink">
            {icon}
            <span className="truncate">{title}</span>
          </h2>
          {actions}
        </div>
      )}
      <div className={`min-w-0 ${bodyClassName || 'p-3'}`}>{children}</div>
    </section>
  );
}

export function Badge({
  children,
  tone = 'neutral',
  className = '',
}: {
  children: ReactNode;
  tone?: 'neutral' | 'brass' | 'danger' | 'positive';
  className?: string;
}) {
  const toneClass = {
    neutral: 'border-line-strong bg-panel-raised text-[#c8b9a6]',
    brass: 'border-amber-500/40 bg-amber-500/10 text-amber-200',
    danger: 'border-rose-500/50 bg-rose-950/45 text-rose-200',
    positive: 'border-emerald-600/50 bg-emerald-950/30 text-emerald-200',
  }[tone];
  return (
    <span
      className={`inline-flex items-center gap-1 rounded border px-1.5 py-0.5 text-[10px] font-semibold tracking-wide whitespace-nowrap ${toneClass} ${className}`}
    >
      {children}
    </span>
  );
}

export function InfoHint({
  onOpenHelp,
  label = '詳細',
  ariaLabel = '受付業務の手引きで詳細を開く',
  className = '',
}: {
  onOpenHelp: () => void;
  label?: string;
  ariaLabel?: string;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={onOpenHelp}
      aria-label={ariaLabel}
      className={`inline-flex items-center gap-0.5 text-[10px] font-semibold text-amber-300/90 underline-offset-2 hover:text-amber-200 hover:underline ${className}`}
    >
      <HelpCircle size={11} aria-hidden="true" />
      <span>{label}</span>
    </button>
  );
}
