import {
  AlertTriangle,
  BedDouble,
  Coins,
  Flame,
  Scale,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Swords,
  UserCheck,
} from 'lucide-react';
import { ELEMENT_INFO } from '../../data/guildData';
import {
  getSiegeRemainingWeeks,
  isSiegeQuest,
} from '../../utils/gameLogic';
import {
  QUEST_SUPPORT_META,
  getQuestSupports,
  hasActivePenaltyContract,
  isQuestPenaltyWaived,
} from '../../data/npcCardData';
import { Quest, QuestSupportKind } from '../../types/game';

export const SUPPORT_SHORT_CHAR: Record<QuestSupportKind, string> = {
  rally_morale: '鼓',
  cover_inn: '宿',
  debt_negotiate: '債',
};

export function getQuestSupportIcon(kind: QuestSupportKind) {
  switch (kind) {
    case 'rally_morale':
      return Sparkles;
    case 'cover_inn':
      return BedDouble;
    case 'debt_negotiate':
      return Coins;
  }
}

export function isEscalatedQuestTrouble(quest: Quest): boolean {
  return Boolean(
    (quest.isTrouble && (quest.boardDaysStayed ?? 1) >= 2) ||
      (!quest.isScenario &&
        !quest.isTrouble &&
        quest.isPersistent &&
        quest.persistenceKind === 'escalating')
  );
}

export interface QuestStatusBadgesProps {
  quest: Quest;
  variant?: 'parchment' | 'dark';
  compact?: boolean;
  includeTrouble?: boolean;
  includeDesignated?: boolean;
  includeMutations?: boolean;
  emphasizeAttr?: boolean;
  emphasizeDesignate?: boolean;
  emphasizeTrouble?: boolean;
  emphasizeDiff?: boolean;
  emphasizePenalty?: boolean;
  className?: string;
}

/**
 * 依頼カードの状態変化バッジ群（違約契約・免責済・専属・厄介・支援付与・属性/難度変更）
 * 競合バッジは方針によりここには含めない。
 */
export function QuestStatusBadges({
  quest,
  variant = 'parchment',
  compact = false,
  includeTrouble = true,
  includeDesignated = true,
  includeMutations = false,
  emphasizeAttr = false,
  emphasizeDesignate = false,
  emphasizeTrouble = false,
  emphasizeDiff = false,
  emphasizePenalty = false,
  className = '',
}: QuestStatusBadgesProps) {
  const isParchment = variant === 'parchment';
  const supports = getQuestSupports(quest);
  const hasPenalty = hasActivePenaltyContract(quest);
  const penaltyWaived = isQuestPenaltyWaived(quest);
  const hasEscalatedTrouble = isEscalatedQuestTrouble(quest);
  const showTrouble = includeTrouble && Boolean(quest.isTrouble);
  const showCrisis = Boolean(quest.isFactionCrisis);
  const showDesignated = includeDesignated && Boolean(quest.designatedPartyName);
  const showSiege = isSiegeQuest(quest);
  const siegeProgress = Math.max(
    0,
    Math.min(100, Math.round(quest.siegeProgress ?? 0))
  );
  const siegeRemaining = getSiegeRemainingWeeks(quest);
  const showAttrMutation = includeMutations && Boolean(quest.originalWeakness);
  const showDiffMutation =
    includeMutations &&
    quest.originalDifficulty !== undefined &&
    quest.originalDifficulty !== quest.difficulty;

  if (
    !showDesignated &&
    !showTrouble &&
    !showCrisis &&
    !showSiege &&
    !hasPenalty &&
    !showAttrMutation &&
    !showDiffMutation &&
    supports.length === 0
  ) {
    return null;
  }

  const chipBase = compact
    ? 'inline-flex max-w-full shrink-0 items-center gap-0.5 whitespace-nowrap rounded px-1 py-0.5 text-[9px] font-bold leading-none transition-colors'
    : 'inline-flex max-w-full shrink-0 items-center gap-0.5 whitespace-nowrap rounded px-1.5 py-0.5 text-[10px] font-semibold leading-none transition-colors';
  const iconSize = compact ? 9 : 10;

  return (
    <div
      className={`flex flex-wrap content-start items-center gap-1 ${className}`.trim()}
    >
      {showSiege && (
        <span
          title={`攻略ゲージ: 累計${siegeProgress}% / 100%・残り${siegeRemaining}週`}
          className={`${chipBase} ${
            isParchment
              ? 'bg-amber-900/20 text-amber-950'
              : 'border border-amber-400/55 bg-amber-950/70 text-amber-200'
          }`}
        >
          <Swords size={iconSize} className="shrink-0" aria-hidden="true" />
          <span className="font-mono-tabular">
            {compact
              ? `攻略${siegeProgress}%·残${siegeRemaining}`
              : `攻略 ${siegeProgress}% / 残り${siegeRemaining}週`}
          </span>
        </span>
      )}

      {showDesignated && (
        <span
          title={`専属指名: ${quest.designatedPartyName}`}
          className={`${chipBase} ${
            emphasizeDesignate
              ? 'bg-violet-700 text-white ring-2 ring-rose-400/80'
              : isParchment
                ? 'bg-violet-900/15 text-violet-900'
                : 'border border-violet-500/40 bg-violet-950/70 text-violet-200'
          }`}
        >
          <UserCheck size={iconSize} className="shrink-0" aria-hidden="true" />
          <span className="truncate">
            {compact ? '専属' : `専属:${quest.designatedPartyName}`}
          </span>
        </span>
      )}

      {showCrisis && (
        <span
          title="勢力専横への対勢力依頼。クリアで専横が解除されメインストーリーが再開します"
          className={`${chipBase} ${
            isParchment
              ? 'bg-rose-900/20 text-rose-900'
              : 'border border-rose-400/60 bg-rose-950/75 text-rose-100'
          }`}
        >
          <ShieldAlert size={iconSize} className="shrink-0" aria-hidden="true" />
          <span>対勢力</span>
        </span>
      )}

      {showTrouble && (
        <span
          title={hasEscalatedTrouble ? '悪化した厄介ごと' : '町の厄介ごと'}
          className={`${chipBase} ${
            emphasizeTrouble
              ? 'bg-rose-700 text-white ring-2 ring-amber-300/90'
              : isParchment
                ? 'bg-rose-900/15 text-rose-900'
                : hasEscalatedTrouble
                  ? 'border border-rose-500/45 bg-rose-950/70 text-rose-200'
                  : 'border border-orange-500/45 bg-orange-950/70 text-orange-200'
          }`}
        >
          {hasEscalatedTrouble ? (
            <Flame size={iconSize} className="shrink-0" aria-hidden="true" />
          ) : (
            <AlertTriangle size={iconSize} className="shrink-0" aria-hidden="true" />
          )}
          <span>{hasEscalatedTrouble ? '悪化' : '厄介'}</span>
        </span>
      )}

      {hasPenalty && (
        <span
          title={
            penaltyWaived
              ? '違約金免責済み（成功報酬ボーナス維持）'
              : `失敗時違約金: ギルドとパーティー双方に-${quest.penaltyAmount}G`
          }
          className={`${chipBase} ${
            penaltyWaived
              ? isParchment
                ? 'bg-emerald-900/15 text-emerald-900'
                : 'border border-emerald-500/45 bg-emerald-950/70 text-emerald-200'
              : emphasizePenalty
                ? 'bg-rose-700 text-white ring-1 ring-amber-300/80'
                : isParchment
                  ? 'bg-rose-900/18 text-rose-900'
                  : 'border border-rose-500/50 bg-rose-950/75 text-rose-200'
          }`}
        >
          {penaltyWaived ? (
            <>
              <ShieldCheck size={iconSize} className="shrink-0" aria-hidden="true" />
              <span>{compact ? '免責' : '免責済'}</span>
            </>
          ) : (
            <>
              <Scale size={iconSize} className="shrink-0" aria-hidden="true" />
              <span className="font-mono-tabular">
                {compact ? `${quest.penaltyAmount}G` : `違約-${quest.penaltyAmount}G`}
              </span>
            </>
          )}
        </span>
      )}

      {showAttrMutation && quest.originalWeakness && (
        <span
          title={`弱点属性変更: ${ELEMENT_INFO[quest.originalWeakness].shortLabel} → ${ELEMENT_INFO[quest.weakness].shortLabel}`}
          className={`${chipBase} ${
            emphasizeAttr
              ? 'bg-amber-600 text-white ring-1 ring-rose-400/80'
              : isParchment
                ? 'bg-amber-900/15 text-amber-900'
                : 'border border-amber-500/45 bg-amber-950/70 text-amber-200'
          }`}
        >
          <span>
            {compact
              ? `${ELEMENT_INFO[quest.originalWeakness].shortLabel}→${ELEMENT_INFO[quest.weakness].shortLabel}`
              : `元:${ELEMENT_INFO[quest.originalWeakness].shortLabel}→${ELEMENT_INFO[quest.weakness].shortLabel}`}
          </span>
        </span>
      )}

      {showDiffMutation && (
        <span
          title={`難易度変更: ☆${quest.originalDifficulty} → ☆${quest.difficulty}`}
          className={`${chipBase} font-mono-tabular ${
            emphasizeDiff
              ? 'bg-rose-700 text-white ring-1 ring-amber-300/80'
              : isParchment
                ? 'bg-stone-800/12 text-stone-900'
                : 'border border-stone-500/45 bg-stone-900/75 text-stone-200'
          }`}
        >
          <span>
            ☆{quest.originalDifficulty}→{quest.difficulty}
          </span>
        </span>
      )}

      {supports.map((kind) => {
        const Icon = getQuestSupportIcon(kind);
        const meta = QUEST_SUPPORT_META[kind];
        const compactLabel =
          kind === 'rally_morale'
            ? '鼓舞'
            : kind === 'cover_inn'
              ? '宿'
              : '負債';
        return (
          <span
            key={kind}
            title={meta.desc}
            className={`${chipBase} ${
              isParchment
                ? 'bg-emerald-900/18 text-emerald-900'
                : 'border border-emerald-500/45 bg-emerald-950/70 text-emerald-200'
            }`}
          >
            <Icon size={iconSize} className="shrink-0" aria-hidden="true" />
            <span>{compact ? compactLabel : meta.shortBadge}</span>
          </span>
        );
      })}
    </div>
  );
}
