import { Quest } from '../types/game';

export function getQuestPriorityTier(q: Quest): number {
  if (q.isBoss) return 0;
  if (q.isScenario) return 1;
  if (!q.isScenario && q.isPersistent && q.persistenceKind === 'escalating') {
    return 2;
  }
  if (q.isTrouble) return 3;
  if (q.isPersistent) return 4;
  return 5;
}

export function sortQuests(quests: Quest[]): Quest[] {
  return [...quests].sort((a, b) => {
    const tierDiff = getQuestPriorityTier(a) - getQuestPriorityTier(b);
    if (tierDiff !== 0) return tierDiff;

    if (a.persistenceKind === 'escalating' && b.persistenceKind === 'escalating') {
      const stayDiff = (b.boardDaysStayed ?? 1) - (a.boardDaysStayed ?? 1);
      if (stayDiff !== 0) return stayDiff;
    }

    if (a.isTrouble && b.isTrouble) {
      const threatDiff =
        (b.troubleThreatValue ?? 0) - (a.troubleThreatValue ?? 0);
      if (threatDiff !== 0) return threatDiff;
    }

    return (
      a.difficulty - b.difficulty ||
      b.rewardGold - a.rewardGold ||
      a.durationDays - b.durationDays ||
      a.title.localeCompare(b.title, 'ja')
    );
  });
}
