import {
  FactionAlignment,
  FactionId,
  FactionStanding,
  NpcActorState,
  NpcId,
} from '../types/game';
import { FACTION_META } from './sevenAxesData';
import { NPC_META } from './npcCardData';

export interface AlignmentMeta {
  alignment: FactionAlignment;
  label: string;
  factionId: FactionId;
  factionName: string;
  colorHex: string;
}

export const ALIGNMENT_ORDER: FactionAlignment[] = [
  'good',
  'justice',
  'evil',
  'chaos',
];

function getFactionByAlignment(alignment: FactionAlignment) {
  const faction = Object.values(FACTION_META).find(
    (meta) => meta.alignment === alignment
  );
  if (!faction) {
    throw new Error(`No faction registered for alignment: ${alignment}`);
  }
  return faction;
}

function createAlignmentMeta(
  alignment: FactionAlignment,
  label: string,
  colorHex: string
): AlignmentMeta {
  const faction = getFactionByAlignment(alignment);
  return {
    alignment,
    label,
    factionId: faction.id,
    factionName: faction.name,
    colorHex,
  };
}

export const ALIGNMENT_META: Record<FactionAlignment, AlignmentMeta> = {
  good: createAlignmentMeta('good', '聖堂魔術院', '#a78bfa'),
  justice: createAlignmentMeta('justice', '領主衛兵隊', '#60a5fa'),
  evil: createAlignmentMeta('evil', '商人', '#f87171'),
  chaos: createAlignmentMeta('chaos', '冒険者連盟', '#34d399'),
};

export interface FactionInfluenceBreakdown {
  alignment: FactionAlignment;
  label: string;
  factionId: FactionId;
  factionName: string;
  standing: number;
  threatLevel: number;
  gauge: number;
  dominantBonus: number;
  influence: number;
  isDominant: boolean;
}

function clampInfluence(value: number): number {
  return Math.max(0, Math.min(100, Math.round(value)));
}

export function getFactionInfluence(
  alignment: FactionAlignment,
  factions: FactionStanding,
  npcActors: NpcActorState[] = [],
  dominantNpcId: NpcId | null = null
): FactionInfluenceBreakdown {
  const meta = ALIGNMENT_META[alignment];
  const rawStanding = factions?.[meta.factionId];
  const standing =
    typeof rawStanding === 'number' && Number.isFinite(rawStanding)
      ? rawStanding
      : 50;
  const npcMeta = Object.values(NPC_META).find(
    (entry) => entry.factionId === meta.factionId
  );
  const actor = npcMeta
    ? npcActors.find((npc) => npc.id === npcMeta.id)
    : npcActors.find((npc) => npc.factionId === meta.factionId);
  const threatLevel = Math.max(0, actor?.threatLevel ?? 0);
  const gauge = Math.max(0, Math.min(100, actor?.gauge ?? 0));
  const dominantFactionId = dominantNpcId
    ? (NPC_META[dominantNpcId]?.factionId ?? null)
    : null;
  const isDominant = dominantFactionId === meta.factionId;
  const dominantBonus = isDominant ? 15 : 0;
  const influence = clampInfluence(
    standing + threatLevel * 10 + gauge * 0.1 + dominantBonus
  );

  return {
    alignment,
    label: meta.label,
    factionId: meta.factionId,
    factionName: meta.factionName,
    standing: Math.round(standing),
    threatLevel,
    gauge: Math.round(gauge),
    dominantBonus,
    influence,
    isDominant,
  };
}

export function getAlignmentInfluences(
  factions: FactionStanding,
  npcActors: NpcActorState[] = [],
  dominantNpcId: NpcId | null = null
): Record<FactionAlignment, FactionInfluenceBreakdown> {
  const result = {} as Record<FactionAlignment, FactionInfluenceBreakdown>;
  for (const alignment of ALIGNMENT_ORDER) {
    result[alignment] = getFactionInfluence(
      alignment,
      factions,
      npcActors,
      dominantNpcId
    );
  }
  return result;
}
