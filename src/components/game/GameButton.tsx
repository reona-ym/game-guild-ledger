import type { ButtonHTMLAttributes, ReactNode } from 'react';

type GameButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';
type GameButtonSize = 'sm' | 'md' | 'lg';

interface GameButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: GameButtonVariant;
  size?: GameButtonSize;
  fullWidth?: boolean;
  children: ReactNode;
}

const VARIANT_CLASS: Record<GameButtonVariant, string> = {
  primary:
    'border border-amber-500/50 bg-brass text-white shadow-sm hover:bg-brass-soft disabled:border-[#3a2e24] disabled:bg-[#352a21] disabled:text-[#8e7d6a]',
  secondary:
    'border border-line-strong bg-panel-raised text-ink hover:border-amber-500/60 hover:bg-[#2e241c] disabled:opacity-45',
  ghost:
    'border border-transparent bg-transparent text-[#d8cbb9] hover:border-line-strong hover:bg-panel-raised hover:text-white disabled:opacity-45',
  danger:
    'border border-rose-700/60 bg-rose-950/35 text-rose-200 hover:bg-rose-950/60 disabled:opacity-45',
};

const SIZE_CLASS: Record<GameButtonSize, string> = {
  sm: 'min-h-[36px] gap-1 px-2.5 text-[11px]',
  md: 'min-h-[44px] gap-1.5 px-3.5 text-xs',
  lg: 'min-h-[48px] gap-2 px-4 text-sm',
};

export function GameButton({
  variant = 'secondary',
  size = 'md',
  fullWidth = false,
  className = '',
  children,
  type = 'button',
  ...rest
}: GameButtonProps) {
  return (
    <button
      type={type}
      className={`inline-flex items-center justify-center rounded-lg font-semibold transition-colors active:translate-y-px whitespace-nowrap disabled:cursor-not-allowed ${VARIANT_CLASS[variant]} ${SIZE_CLASS[size]} ${
        fullWidth ? 'w-full' : ''
      } ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
}
