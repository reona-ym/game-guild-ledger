import { Quest } from '../types/game';

export function sortQuests(quests: Quest[]): Quest[] {
  return [...quests].sort(
    (a, b) =>
      (b.isBoss ? 1 : 0) - (a.isBoss ? 1 : 0) ||
      (b.isScenario ? 1 : 0) - (a.isScenario ? 1 : 0) ||
      a.difficulty - b.difficulty ||
      b.rewardGold - a.rewardGold ||
      a.durationDays - b.durationDays ||
      a.title.localeCompare(b.title, 'ja')
  );
}
