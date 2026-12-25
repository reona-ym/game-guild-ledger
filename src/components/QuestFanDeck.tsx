import { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  Crown,
  Flag,
  Flame,
  Repeat,
  Scale,
  Shield,
  ShieldCheck,
  Swords,
  UserCheck,
} from 'lucide-react';
import {
  getQuestSupports,
  hasActivePenaltyContract,
  isQuestPenaltyWaived,
} from '../data/npcCardData';
import { Quest } from '../types/game';
import { getSiegeRemainingWeeks, isSiegeQuest } from '../utils/gameLogic';
import { DifficultyStars, ElementSymbol } from './AttributeIcon';
import {
  QuestStatusBadges,
  SUPPORT_SHORT_CHAR,
  getQuestSupportIcon,
} from './game/QuestStatusBadges';

interface QuestFanDeckProps {
  quests: Quest[];
  selectedQuestId: string | null;
  onSelectQuest: (questId: string) => void;
}

export function QuestFanDeck({
  quests,
  selectedQuestId,
  onSelectQuest,
}: QuestFanDeckProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [containerWidth, setContainerWidth] = useState<number>(340);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const updateWidth = () => {
      setContainerWidth(el.clientWidth || 340);
    };
    updateWidth();

    if (typeof ResizeObserver !== 'undefined') {
      const observer = new ResizeObserver((entries) => {
        for (const entry of entries) {
          if (entry.contentRect.width > 0) {
            setContainerWidth(entry.contentRect.width);
          }
        }
      });
      observer.observe(el);
      return () => observer.disconnect();
    }

    window.addEventListener('resize', updateWidth);
    return () => window.removeEventListener('resize', updateWidth);
  }, []);

  const n = quests.length;
  if (n === 0) return null;

  const isWide = containerWidth >= 600;
  const cardWidth = isWide ? 120 : containerWidth < 340 ? 74 : 80;
  const cardHeight = isWide ? 176 : 140;
  const selectedLift = Math.round(cardHeight * 0.25);
  const baseTop = selectedLift + 4;

  const selectedIndex = quests.findIndex((q) => q.id === selectedQuestId);
  const hasRightNeighbor = selectedIndex >= 0 && selectedIndex < n - 1;

  const safeSpan = Math.max(cardWidth, containerWidth - 14);
  const maxRegularStep = isWide ? 66 : 44;
  const minRegularStep = isWide ? 34 : 20;

  // Give the card immediately to the right of the selected card full clearance so it stays easy to tap
  const stepAfterSelected = hasRightNeighbor ? cardWidth + (isWide ? 6 : 2) : 0;
  const otherGapCount = Math.max(0, n - 1 - (hasRightNeighbor ? 1 : 0));
  const availableForRegular = safeSpan - cardWidth - stepAfterSelected;
  const regularStep =
    otherGapCount > 0
      ? Math.max(
          minRegularStep,
          Math.min(maxRegularStep, Math.floor(availableForRegular / otherGapCount))
        )
      : 0;

  const xPositions: number[] = [];
  let cursor = 0;
  for (let i = 0; i < n; i += 1) {
    xPositions.push(cursor);
    if (i < n - 1) {
      cursor += i === selectedIndex ? stepAfterSelected : regularStep;
    }
  }
  const totalDeckWidth = cardWidth + (xPositions[n - 1] ?? 0);
  const deckHeight = baseTop + cardHeight + (isWide ? 18 : 14);

  return (
    <div
      ref={containerRef}
      className="relative isolate z-0 flex w-full justify-center overflow-visible pt-1 pb-2 sm:pt-2 sm:pb-3"
    >
      <div
        role="listbox"
        aria-label="手元の依頼カード（扇状デッキ）"
        className="relative shrink-0"
        style={{
          width: `${totalDeckWidth}px`,
          height: `${deckHeight}px`,
        }}
      >
        {quests.map((q, index) => {
          const isSelected = selectedQuestId === q.id;
          const isRightmost = index === n - 1;
          const isCovered = !isSelected && !isRightmost;

          const centerOffset = index - (n - 1) / 2;
          const baseAngle =
            n > 1 ? centerOffset * (n >= 6 ? (isWide ? 3.2 : 3.3) : 4.2) : 0;
          const angle = isSelected ? baseAngle * 0.2 : baseAngle;
          const arcDrop =
            Math.pow(Math.abs(centerOffset), 1.65) * (isWide ? 1.9 : 1.4);
          const xPx = xPositions[index] ?? 0;
          const yPx = baseTop + arcDrop - (isSelected ? selectedLift : 0);

          const isEscalatedTrouble = Boolean(
            (q.isTrouble && (q.boardDaysStayed ?? 1) >= 2) ||
              (!q.isScenario && !q.isTrouble && q.isPersistent && q.persistenceKind === 'escalating')
          );
          const isDay1Trouble = Boolean(q.isTrouble && !isEscalatedTrouble);
          const isRecurring =
            !q.isScenario && !q.isTrouble && q.isPersistent && q.persistenceKind === 'recurring';
          const isPatron =
            !q.isScenario &&
            !q.isTrouble &&
            q.isPersistent &&
            !isEscalatedTrouble &&
            !isRecurring;
          const isBossRaidActive = Boolean(q.isBoss && (q.boardDaysStayed ?? 1) >= 2);
          const bossRaidDay = Math.max(1, (q.boardDaysStayed ?? 1) - 1);
          const isSiege = isSiegeQuest(q);
          const siegeRemaining = getSiegeRemainingWeeks(q);
          const siegeProgress = Math.max(
            0,
            Math.min(100, Math.round(q.siegeProgress ?? 0))
          );
          const hasPenalty = hasActivePenaltyContract(q);
          const penaltyWaived = isQuestPenaltyWaived(q);
          const supports = getQuestSupports(q);
          const hasDesignated = Boolean(q.designatedPartyName);

          const surfaceClass = isSelected
            ? q.isBoss
              ? 'parchment-sheet border-red-600 shadow-[0_14px_28px_rgba(0,0,0,0.62)]'
              : q.isScenario
                ? 'parchment-sheet border-emerald-600 shadow-[0_14px_28px_rgba(0,0,0,0.62)]'
                : isEscalatedTrouble
                  ? 'parchment-sheet border-rose-600 shadow-[0_14px_28px_rgba(0,0,0,0.62)]'
                  : isRecurring
                    ? 'parchment-sheet border-sky-600 shadow-[0_14px_28px_rgba(0,0,0,0.62)]'
                    : isPatron
                      ? 'parchment-sheet border-purple-600 shadow-[0_14px_28px_rgba(0,0,0,0.62)]'
                      : isDay1Trouble
                        ? 'parchment-sheet border-orange-600 shadow-[0_14px_28px_rgba(0,0,0,0.62)]'
                        : 'parchment-sheet border-amber-300 shadow-[0_14px_28px_rgba(0,0,0,0.62)]'
            : q.isBoss
              ? 'border-red-400/90 bg-[#521A1A] text-[#FAF2E8] shadow-[0_6px_14px_rgba(0,0,0,0.45)] hover:border-red-300 hover:bg-[#5E1F1F]'
              : q.isScenario
                ? 'border-emerald-400/85 bg-[#1D3E32] text-[#FAF2E8] shadow-[0_6px_14px_rgba(0,0,0,0.45)] hover:border-emerald-300 hover:bg-[#234A3C]'
                : isEscalatedTrouble
                  ? 'border-rose-400/85 bg-[#4D2227] text-[#FAF2E8] shadow-[0_6px_14px_rgba(0,0,0,0.45)] hover:border-rose-300 hover:bg-[#58282E]'
                  : isRecurring
                    ? 'border-sky-400/80 bg-[#1B3344] text-[#FAF2E8] shadow-[0_6px_14px_rgba(0,0,0,0.45)] hover:border-sky-300 hover:bg-[#213D52]'
                    : isPatron
                      ? 'border-purple-400/80 bg-[#3B2447] text-[#FAF2E8] shadow-[0_6px_14px_rgba(0,0,0,0.45)] hover:border-purple-300 hover:bg-[#462B54]'
                      : isDay1Trouble
                        ? 'border-orange-400/85 bg-[#4F2F1B] text-[#FAF2E8] shadow-[0_6px_14px_rgba(0,0,0,0.45)] hover:border-orange-300 hover:bg-[#5A3620]'
                        : 'border-[#8D765F] bg-[#3E3228] text-[#FAF2E8] shadow-[0_6px_14px_rgba(0,0,0,0.45)] hover:border-amber-300/80 hover:bg-[#493B2F]';

          const innerFrameClass = isSelected
            ? 'border-[#CBB89C]/75'
            : q.isBoss
              ? 'border-red-300/40'
              : q.isScenario
                ? 'border-emerald-300/35'
                : isEscalatedTrouble
                  ? 'border-rose-300/35'
                  : isRecurring
                    ? 'border-sky-300/35'
                    : isPatron
                      ? 'border-purple-300/35'
                      : isDay1Trouble
                        ? 'border-orange-300/35'
                        : 'border-[#A88F75]/35';

          return (
            <button
              key={q.id}
              type="button"
              role="option"
              aria-selected={isSelected}
              aria-label={`${q.title}（難易度${q.difficulty}・${
                isSiege ? `攻略 残り${siegeRemaining}週` : `${q.durationDays}週`
              }）`}
              onClick={() => onSelectQuest(q.id)}
              style={{
                width: `${cardWidth}px`,
                height: `${cardHeight}px`,
                left: 0,
                top: 0,
                zIndex: isSelected ? 20 : 1 + index,
                transform: `translate3d(${xPx}px, ${yPx.toFixed(1)}px, 0) rotate(${angle.toFixed(2)}deg)`,
                transformOrigin: '50% 90%',
              }}
              className={`group absolute flex flex-col justify-between overflow-hidden rounded-xl border p-2 text-left transition-transform duration-200 ease-out motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400 sm:p-2.5 ${surfaceClass} ${
                !isSelected ? 'hover:-translate-y-1.5' : ''
              }`}
            >
              {/* Playing-card inner border frame */}
              <div
                aria-hidden="true"
                className={`pointer-events-none absolute inset-1 rounded-lg border ${innerFrameClass}`}
              />

              {/* Top Icon Row: Horizontal when uncovered/selected, Vertical in left edge when overlapped */}
              <div className="relative z-10 flex items-start justify-between gap-1">
                <div
                  className={
                    isCovered
                      ? 'flex flex-col items-center gap-0.5'
                      : 'flex flex-row items-center gap-1.5'
                  }
                >
                  <ElementSymbol
                    element={q.weakness}
                    size={isWide ? 16 : 14}
                    showLabel={false}
                    variant={isSelected ? 'parchment' : 'dark'}
                  />
                  {q.isBoss && (
                    <Swords
                      size={isWide ? 15 : 13}
                      className={isSelected ? 'text-red-700' : 'text-red-200'}
                      aria-label="討伐目標（ボス）"
                    />
                  )}
                  {!q.isBoss && q.isScenario && (
                    <Flag
                      size={isWide ? 15 : 13}
                      className={isSelected ? 'text-emerald-800' : 'text-emerald-200'}
                      aria-label="連続任務"
                    />
                  )}
                  {isEscalatedTrouble && (
                    <Flame
                      size={isWide ? 15 : 13}
                      className={isSelected ? 'text-rose-700' : 'text-rose-200'}
                      aria-label="悪化した厄介ごと"
                    />
                  )}
                  {isRecurring && (
                    <Repeat
                      size={isWide ? 15 : 13}
                      className={isSelected ? 'text-sky-700' : 'text-sky-200'}
                      aria-label="連週再掲依頼"
                    />
                  )}
                  {isPatron && (
                    <Crown
                      size={isWide ? 15 : 13}
                      className={isSelected ? 'text-purple-700' : 'text-purple-200'}
                      aria-label="特定パーティーへの指名依頼"
                    />
                  )}
                  {isDay1Trouble && (
                    <AlertTriangle
                      size={isWide ? 15 : 13}
                      className={isSelected ? 'text-orange-700' : 'text-orange-200'}
                      aria-label="町の厄介ごと"
                    />
                  )}
                  {isCovered &&
                    (q.isBoss ||
                      q.isScenario ||
                      isEscalatedTrouble ||
                      isDay1Trouble ||
                      isRecurring ||
                      isPatron) && (
                      <span
                        className={`mt-0.5 rounded px-0.5 py-px text-[8px] font-bold leading-none tracking-tight ${
                          q.isBoss
                            ? 'bg-red-500/35 text-red-100'
                            : q.isScenario
                              ? 'bg-emerald-500/35 text-emerald-100'
                              : isEscalatedTrouble
                                ? 'bg-rose-500/35 text-rose-100'
                                : isDay1Trouble
                                  ? 'bg-orange-500/35 text-orange-100'
                                  : isRecurring
                                    ? 'bg-sky-500/30 text-sky-100'
                                    : 'bg-purple-500/30 text-purple-100'
                        }`}
                      >
                        {q.isBoss
                          ? isBossRaidActive
                            ? `襲撃${bossRaidDay}`
                            : '接近'
                          : q.isScenario
                            ? '必須'
                            : isEscalatedTrouble
                              ? '悪化'
                              : isDay1Trouble
                                ? '厄介'
                                : isRecurring
                                  ? '再掲'
                                  : '指名'}
                      </span>
                    )}
                  {isCovered && hasPenalty && (
                    <span
                      title={
                        penaltyWaived
                          ? '違約金免責済み'
                          : `失敗時違約金 -${q.penaltyAmount}G`
                      }
                      className={`inline-flex flex-col items-center gap-px rounded px-0.5 py-px text-[7px] font-bold leading-none ${
                        penaltyWaived
                          ? 'bg-emerald-500/30 text-emerald-100'
                          : 'bg-rose-500/35 text-rose-100'
                      }`}
                    >
                      {penaltyWaived ? (
                        <ShieldCheck size={isWide ? 12 : 10} aria-hidden="true" />
                      ) : (
                        <Scale size={isWide ? 12 : 10} aria-hidden="true" />
                      )}
                      <span>{penaltyWaived ? '免責' : '違約'}</span>
                    </span>
                  )}
                  {isCovered && hasDesignated && !isPatron && (
                    <span
                      title={`専属指名: ${q.designatedPartyName}`}
                      className="inline-flex flex-col items-center gap-px rounded bg-violet-500/30 px-0.5 py-px text-[7px] font-bold leading-none text-violet-100"
                    >
                      <UserCheck size={isWide ? 12 : 10} aria-hidden="true" />
                      <span>専属</span>
                    </span>
                  )}
                  {isCovered &&
                    supports.slice(0, 2).map((kind) => {
                      const Icon = getQuestSupportIcon(kind);
                      return (
                        <span
                          key={kind}
                          className="inline-flex flex-col items-center gap-px rounded bg-emerald-500/30 px-0.5 py-px text-[7px] font-bold leading-none text-emerald-100"
                        >
                          <Icon size={isWide ? 11 : 9} aria-hidden="true" />
                          <span>{SUPPORT_SHORT_CHAR[kind]}</span>
                        </span>
                      );
                    })}
                  {isCovered && supports.length > 2 && (
                    <span className="rounded bg-emerald-500/30 px-0.5 py-px text-[7px] font-bold leading-none text-emerald-100">
                      +{supports.length - 2}
                    </span>
                  )}
                </div>

                {!isCovered &&
                  (q.isBoss ||
                    q.isScenario ||
                    q.isPersistent ||
                    q.isTrouble) && (
                    <span
                      className={`font-mono-tabular text-[9px] font-bold leading-none sm:text-[10px] ${
                        isSelected
                          ? q.isBoss
                            ? 'text-red-800'
                            : q.isScenario
                              ? 'text-emerald-800'
                              : isEscalatedTrouble
                                ? 'text-rose-700'
                                : isDay1Trouble
                                  ? 'text-orange-800'
                                  : isRecurring
                                    ? 'text-sky-800'
                                    : 'text-purple-800'
                          : q.isBoss
                            ? 'text-red-200'
                            : q.isScenario
                              ? 'text-emerald-200'
                              : isEscalatedTrouble
                                ? 'text-rose-200'
                                : isDay1Trouble
                                  ? 'text-orange-200'
                                  : isRecurring
                                    ? 'text-sky-200'
                                    : 'text-purple-200'
                      }`}
                    >
                      {q.isBoss
                        ? isBossRaidActive
                          ? `襲撃${bossRaidDay}週目`
                          : 'ボス接近'
                        : q.isScenario
                          ? '必須'
                          : isEscalatedTrouble
                            ? `悪化${q.boardDaysStayed ?? 2}週`
                            : isDay1Trouble
                              ? '厄介+5%'
                              : isRecurring
                                ? `再掲${q.boardDaysStayed ?? 1}/${q.maxBoardDays ?? 3}`
                                : '専用指名'}
                    </span>
                  )}
              </div>

              {/* Card Body: Visible on Selected Card and Uncovered Rightmost Card */}
              {!isCovered && (
                <div className="relative z-10 flex min-h-0 flex-1 flex-col justify-between pt-1">
                  <div className="min-w-0">
                    <DifficultyStars
                      difficulty={q.difficulty}
                      variant={isSelected ? 'parchment' : 'dark'}
                      size={isWide ? 12 : 10}
                    />
                    <p
                      className={`mt-1 truncate text-[11px] font-semibold leading-tight sm:text-xs ${
                        isSelected ? 'text-[#1E1610]' : 'text-[#FAF2E8]'
                      }`}
                    >
                      {q.title}
                    </p>
                    <p
                      className={`mt-0.5 font-mono-tabular text-[10px] leading-tight sm:text-[11px] ${
                        isSelected ? 'text-[#5E4D3E]' : 'text-[#D8CBB9]'
                      }`}
                    >
                      {isSiege
                        ? `攻略 ${siegeProgress}% · 残り${siegeRemaining}週`
                        : `所要 ${q.durationDays}週`}
                    </p>
                    <QuestStatusBadges
                      quest={q}
                      variant={isSelected ? 'parchment' : 'dark'}
                      compact={!isWide}
                      includeTrouble={false}
                      includeDesignated={!isPatron}
                      className="mt-1 overflow-hidden"
                    />
                  </div>

                  <div
                    className={`mt-1 flex items-center justify-between border-t pt-1 font-mono-tabular text-[10px] leading-none sm:text-[11px] ${
                      isSelected
                        ? 'border-[#CBB89C] text-[#4A3828]'
                        : 'border-[#735E4B] text-[#E6D6C2]'
                    }`}
                  >
                    <span
                      className={
                        isSelected
                          ? 'font-bold text-amber-800'
                          : 'font-semibold text-amber-300'
                      }
                    >
                      +{q.rewardGold}G
                    </span>
                    {q.rewardEquipment ? (
                      <span
                        title={`追加報酬: ${q.rewardEquipment.name}（戦力+${q.rewardEquipment.power}）`}
                        className={`inline-flex items-center gap-0.5 font-semibold ${
                          isSelected ? 'text-emerald-800' : 'text-emerald-300'
                        }`}
                      >
                        <Shield size={10} aria-hidden="true" />
                        <span className="hidden sm:inline">装備</span>
                      </span>
                    ) : (
                      <span className="hidden sm:inline">+{q.rewardProsperity}</span>
                    )}
                  </div>
                </div>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
