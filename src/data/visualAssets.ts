import type { ElementType, FacilityId } from '../types/game';

export type HeroPortraitGender = 'male' | 'female';

/**
 * All swappable artwork lives under /public/game-assets/ using 種類+連番 naming.
 * Replace any matching file there to swap artwork without touching TypeScript code.
 */
export const ROLE_PORTRAIT_SRC: Record<ElementType, string> = {
  fire: '/game-assets/portrait_01.jpg',
  earth: '/game-assets/portrait_02.jpg',
  water: '/game-assets/portrait_03.jpg',
  wind: '/game-assets/portrait_04.jpg',
  light: '/game-assets/portrait_05.jpg',
  dark: '/game-assets/portrait_06.jpg',
};

export const HERO_PORTRAIT_SRC: Record<HeroPortraitGender, string> = {
  male: '/game-assets/hero_01.jpg',
  female: '/game-assets/hero_02.jpg',
};

export const FACILITY_IMAGE_SRC: Partial<Record<FacilityId, string>> = {
  smithy: '/game-assets/facility_01.jpg',
  armory: '/game-assets/facility_02.jpg',
  vestment: '/game-assets/facility_08.jpg',
  training: '/game-assets/facility_03.jpg',
  market: '/game-assets/facility_04.jpg',
  infirmary: '/game-assets/facility_05.jpg',
  tavern: '/game-assets/facility_06.jpg',
  onsen: '/game-assets/facility_07.jpg',
};

export const BG_ASSET_SRC = {
  desk: '/game-assets/bg_01.jpg',
  townStage1: '/game-assets/bg_02.jpg',
  townStage2: '/game-assets/bg_03.jpg',
  townStage3: '/game-assets/bg_04.jpg',
} as const;

export const ROLE_PORTRAIT_LABEL: Record<ElementType, string> = {
  fire: '前衛剣士',
  earth: '盾騎士',
  water: '魔導師',
  wind: '斥候弓手',
  light: '聖職者',
  dark: '隠密',
};

export const ROLE_PORTRAIT_BORDER_CLASS: Record<ElementType, string> = {
  fire: 'border-rose-500/55 shadow-[0_0_12px_rgba(244,63,94,0.16)]',
  earth: 'border-amber-600/55 shadow-[0_0_12px_rgba(217,119,6,0.16)]',
  water: 'border-sky-500/55 shadow-[0_0_12px_rgba(56,189,248,0.16)]',
  wind: 'border-emerald-500/55 shadow-[0_0_12px_rgba(52,211,153,0.16)]',
  light: 'border-yellow-400/55 shadow-[0_0_12px_rgba(250,204,21,0.16)]',
  dark: 'border-violet-400/55 shadow-[0_0_12px_rgba(167,139,250,0.18)]',
};

export const HERO_PORTRAIT_BORDER_CLASS =
  'border-amber-400/80 shadow-[0_0_14px_rgba(251,191,36,0.28)]';
