import { Quest } from '../types/game';

export function sortQuests(quests: Quest[]): Quest[] {
  return [...quests].sort(
    (a, b) =>
      a.difficulty - b.difficulty ||
      b.rewardGold - a.rewardGold ||
      a.durationDays - b.durationDays ||
      a.title.localeCompare(b.title, 'ja')
  );
}
