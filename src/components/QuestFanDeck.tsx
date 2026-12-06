import { useEffect, useRef, useState } from 'react';
import { AlertTriangle, Crown } from 'lucide-react';
import { Quest } from '../types/game';
import { DifficultyStars, ElementSymbol } from './AttributeIcon';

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
  const cardHeight = isWide ? 156 : 116;
  const selectedLift = Math.round(cardHeight * 0.25);
  const baseTop = selectedLift + 4;

  const selectedIndex = quests.findIndex((q) => q.id === selectedQuestId);
  const hasRightNeighbor = selectedIndex >= 0 && selectedIndex < n - 1;

  const safeSpan = Math.max(cardWidth, containerWidth - 14);
  const maxRegularStep = isWide ? 62 : 42;
  const minRegularStep = isWide ? 36 : 24;

  // Give the card immediately to the right of the selected card full clearance so it stays easy to tap
  const stepAfterSelected = hasRightNeighbor ? cardWidth + (isWide ? 6 : 2) : 0;
  const otherGapCount = Math.max(0, n - 1 - (hasRightNeighbor ? 1 : 0));
  const regularStep =
    otherGapCount > 0
      ? Math.max(
          minRegularStep,
          Math.min(
            maxRegularStep,
            Math.floor((safeSpan - cardWidth - stepAfterSelected) / otherGapCount)
          )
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
      className="relative flex w-full justify-center overflow-visible pt-1 pb-2 sm:pt-2 sm:pb-3"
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

          const surfaceClass = isSelected
            ? q.isPersistent
              ? 'parchment-sheet border-rose-600 shadow-[0_14px_28px_rgba(0,0,0,0.62)]'
              : q.isTrouble
                ? 'parchment-sheet border-orange-600 shadow-[0_14px_28px_rgba(0,0,0,0.62)]'
                : 'parchment-sheet border-amber-300 shadow-[0_14px_28px_rgba(0,0,0,0.62)]'
            : q.isPersistent
              ? 'border-rose-400/85 bg-[#4D252C] text-[#FAF2E8] shadow-[0_6px_14px_rgba(0,0,0,0.45)] hover:border-rose-300 hover:bg-[#582B33]'
              : q.isTrouble
                ? 'border-orange-400/85 bg-[#4F2F1B] text-[#FAF2E8] shadow-[0_6px_14px_rgba(0,0,0,0.45)] hover:border-orange-300 hover:bg-[#5A3620]'
                : 'border-[#8D765F] bg-[#3E3228] text-[#FAF2E8] shadow-[0_6px_14px_rgba(0,0,0,0.45)] hover:border-amber-300/80 hover:bg-[#493B2F]';

          const innerFrameClass = isSelected
            ? 'border-[#CBB89C]/75'
            : q.isPersistent
              ? 'border-rose-300/35'
              : q.isTrouble
                ? 'border-orange-300/35'
                : 'border-[#A88F75]/35';

          return (
            <button
              key={q.id}
              type="button"
              role="option"
              aria-selected={isSelected}
              aria-label={`${q.title}（難易度${q.difficulty}・${q.durationDays}日）`}
              onClick={() => onSelectQuest(q.id)}
              style={{
                width: `${cardWidth}px`,
                height: `${cardHeight}px`,
                left: 0,
                top: 0,
                zIndex: isSelected ? 40 : 10 + index,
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
              <div className="relative z-10 flex items-start justify-between">
                <div
                  className={
                    isCovered
                      ? 'flex flex-col items-center gap-1'
                      : 'flex flex-row items-center gap-1.5'
                  }
                >
                  <ElementSymbol
                    element={q.weakness}
                    size={isWide ? 16 : 14}
                    showLabel={false}
                    variant={isSelected ? 'parchment' : 'dark'}
                  />
                  {q.isPersistent && (
                    <Crown
                      size={isWide ? 15 : 13}
                      className={isSelected ? 'text-rose-700' : 'text-rose-200'}
                      aria-label="権力者からの依頼"
                    />
                  )}
                  {!q.isPersistent && q.isTrouble && (
                    <AlertTriangle
                      size={isWide ? 15 : 13}
                      className={isSelected ? 'text-orange-700' : 'text-orange-200'}
                      aria-label="町の厄介ごと"
                    />
                  )}
                </div>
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
                      所要 {q.durationDays}日
                    </p>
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
                    <span className="hidden sm:inline">+{q.rewardProsperity}</span>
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
