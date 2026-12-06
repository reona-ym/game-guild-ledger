import { Flame, Droplets, Wind, Mountain, Sun, Moon, Star } from 'lucide-react';
import { ELEMENT_INFO } from '../data/guildData';
import { ElementType } from '../types/game';

export function ElementSymbol({
  element,
  size = 16,
  showLabel = true,
  variant = 'dark',
}: {
  element: ElementType;
  size?: number;
  showLabel?: boolean;
  variant?: 'dark' | 'parchment';
}) {
  const info = ELEMENT_INFO[element];

  const iconColorClass =
    variant === 'parchment'
      ? {
          fire: 'text-orange-700',
          water: 'text-sky-700',
          wind: 'text-emerald-700',
          earth: 'text-amber-800',
          light: 'text-violet-700',
          dark: 'text-slate-700',
        }[element]
      : {
          fire: 'text-orange-400',
          water: 'text-sky-400',
          wind: 'text-emerald-400',
          earth: 'text-amber-400',
          light: 'text-violet-300',
          dark: 'text-indigo-300',
        }[element];

  const IconComponent = {
    fire: Flame,
    water: Droplets,
    wind: Wind,
    earth: Mountain,
    light: Sun,
    dark: Moon,
  }[element];

  return (
    <span className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0">
      <IconComponent
        size={size}
        className={iconColorClass}
        aria-hidden="true"
      />
      {showLabel && (
        <span
          className={`font-medium ${
            variant === 'parchment' ? 'text-[#2C221A]' : 'text-[#F5EFE6]'
          }`}
        >
          {info.label}
        </span>
      )}
    </span>
  );
}

export function DifficultyStars({
  difficulty,
  variant = 'parchment',
  size = 13,
}: {
  difficulty: number;
  variant?: 'parchment' | 'dark';
  size?: number;
}) {
  return (
    <span
      className="inline-flex items-center gap-0.5 whitespace-nowrap shrink-0"
      aria-label={`難易度 ${difficulty}`}
    >
      {[1, 2, 3, 4, 5].map((n) => (
        <Star
          key={n}
          size={size}
          className={
            n <= difficulty
              ? variant === 'parchment'
                ? 'fill-amber-700 text-amber-800'
                : 'fill-amber-400 text-amber-400'
              : variant === 'parchment'
                ? 'text-[#C8B9A2]'
                : 'text-stone-600'
          }
          aria-hidden="true"
        />
      ))}
    </span>
  );
}

export function PartyEmblem({
  element,
  size = 38,
}: {
  element: ElementType;
  size?: number;
}) {
  const palette: Record<
    ElementType,
    { bg: string; stroke: string; accent: string }
  > = {
    fire: { bg: '#3B1810', stroke: '#EA580C', accent: '#FDBA74' },
    water: { bg: '#0D2638', stroke: '#0284C7', accent: '#7DD3FC' },
    wind: { bg: '#0E291D', stroke: '#16A34A', accent: '#86EFAC' },
    earth: { bg: '#2C2111', stroke: '#CA8A04', accent: '#FDE047' },
    light: { bg: '#24183B', stroke: '#7C3AED', accent: '#DDD6FE' },
    dark: { bg: '#1B1D2C', stroke: '#6366F1', accent: '#C7D2FE' },
  };
  const colors = palette[element];

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      className="shrink-0"
      aria-hidden="true"
    >
      <path
        d="M20 3L34 8.5V19.5C34 28.2 27.9 34.8 20 37.5C12.1 34.8 6 28.2 6 19.5V8.5L20 3Z"
        fill={colors.bg}
        stroke={colors.stroke}
        strokeWidth="1.75"
      />
      {element === 'fire' && (
        <path
          d="M20 10C22.5 14 26 16.2 26 21C26 24.8 23.3 27.5 20 27.5C16.7 27.5 14 24.8 14 21C14 18.2 15.6 16 17.2 14.3C17.4 16.3 18.6 17.2 19.6 17.2C18.8 14.8 19.3 12 20 10Z"
          fill={colors.accent}
        />
      )}
      {element === 'water' && (
        <path
          d="M20 10.5C20 10.5 26 17.2 26 21.8C26 25.2 23.3 28 20 28C16.7 28 14 25.2 14 21.8C14 17.2 20 10.5 20 10.5Z"
          fill={colors.accent}
        />
      )}
      {element === 'wind' && (
        <path
          d="M12 17H24.5C26.2 17 27.5 15.7 27.5 14C27.5 12.3 26.2 11 24.5 11C23.1 11 22 11.9 21.7 13.1M11 21.5H27C28.4 21.5 29.5 22.6 29.5 24C29.5 25.4 28.4 26.5 27 26.5C25.8 26.5 24.8 25.7 24.6 24.6M13 26H19"
          stroke={colors.accent}
          strokeWidth="2.1"
          strokeLinecap="round"
        />
      )}
      {element === 'earth' && (
        <path
          d="M10.5 27L17.5 14.5L21.5 21.5L24.5 17L29.5 27H10.5Z"
          fill={colors.accent}
        />
      )}
      {element === 'light' && (
        <path
          d="M20 9.5L22.5 17.5L30.5 20L22.5 22.5L20 30.5L17.5 22.5L9.5 20L17.5 17.5L20 9.5Z"
          fill={colors.accent}
        />
      )}
      {element === 'dark' && (
        <path
          d="M23.5 11.5C19.2 12.2 16 15.8 16 20.2C16 24.6 19.2 28.2 23.5 28.9C17.8 29.8 12.5 25.7 12.5 20.2C12.5 14.7 17.8 10.6 23.5 11.5Z"
          fill={colors.accent}
        />
      )}
    </svg>
  );
}
