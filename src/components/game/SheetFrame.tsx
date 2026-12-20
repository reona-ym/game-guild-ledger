import { X } from 'lucide-react';
import type { ReactNode } from 'react';

type SheetSize = 'md' | 'lg' | 'xl' | '2xl';

const SIZE_CLASS: Record<SheetSize, string> = {
  md: 'sm:max-w-sm',
  lg: 'sm:max-w-xl',
  xl: 'sm:max-w-2xl',
  '2xl': 'sm:max-w-4xl',
};

interface SheetFrameProps {
  open: boolean;
  onClose: () => void;
  titleId?: string;
  title?: ReactNode;
  icon?: ReactNode;
  headerContent?: ReactNode;
  subtitle?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
  size?: SheetSize;
  zClassName?: string;
  ariaLabel?: string;
  bodyClassName?: string;
}

export function SheetFrame({
  open,
  onClose,
  titleId,
  title,
  icon,
  headerContent,
  subtitle,
  children,
  footer,
  size = 'lg',
  zClassName = 'z-50',
  ariaLabel,
  bodyClassName = '',
}: SheetFrameProps) {
  if (!open) return null;

  return (
    <div
      className={`fixed inset-0 ${zClassName} flex items-end justify-center overscroll-contain bg-black/80 p-0 backdrop-blur-xs sm:items-center sm:p-4`}
      role="dialog"
      aria-modal="true"
      aria-label={ariaLabel}
      aria-labelledby={titleId}
    >
      <div
        className={`flex max-h-[92dvh] w-full flex-col overflow-hidden rounded-t-2xl border-t border-line-strong bg-[#211a15] text-ink shadow-2xl sm:max-h-[90dvh] sm:rounded-xl sm:border ${SIZE_CLASS[size]}`}
      >
        <div
          aria-hidden="true"
          className="mx-auto mt-2 h-1 w-10 shrink-0 rounded-full bg-white/20 sm:hidden"
        />

        <div className="flex shrink-0 items-center justify-between gap-3 border-b border-[#3a2e24] px-4 py-3 sm:px-6 sm:py-4">
          <div className="flex min-w-0 flex-1 items-center gap-2.5">
            {headerContent ?? (
              <>
                {icon}
                <div className="min-w-0">
                  <h2
                    id={titleId}
                    className="truncate font-display text-lg font-bold sm:text-xl"
                  >
                    {title}
                  </h2>
                  {subtitle && (
                    <div className="mt-0.5 truncate text-[11px] text-ink-muted">
                      {subtitle}
                    </div>
                  )}
                </div>
              </>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-lg border border-rose-400/80 bg-rose-700 px-3.5 text-xs font-bold text-white shadow-sm transition-colors hover:bg-rose-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-300 sm:h-10 sm:min-h-0 sm:text-sm"
          >
            <X size={16} aria-hidden="true" />
            <span>閉じる</span>
          </button>
        </div>

        <div
          className={`desk-scroll flex-1 overflow-y-auto overscroll-contain ${bodyClassName}`}
        >
          {children}
        </div>

        {footer && (
          <div className="safe-bottom shrink-0 border-t border-[#3a2e24] bg-[#1b1511] px-4 pt-3 sm:px-6 sm:py-4">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}
