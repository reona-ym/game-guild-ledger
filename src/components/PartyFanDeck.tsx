import { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  Compass,
  HeartPulse,
  Sparkles,
} from 'lucide-react';
import { MAX_QUESTS_PER_PARTY } from '../data/guildData';
import {
  AdventurerParty,
  FactionStanding,
  GuildFacilities,
  Quest,
  SurveyRegionId,
} from '../types/game';
import {
  evaluateSiegeWeek,
  evaluateSynthesizedQuests,
  isSiegeQuest,
} from '../utils/gameLogic';
import { ElementSymbol, PartyEmblem } from './AttributeIcon';

interface PartyFanDeckProps {
  parties: AdventurerParty[];
  selectedPartyId: string | null;
  partyAssignments: Record<string, Quest[]>;
  selectedQuest: Quest | null;
  factions?: FactionStanding;
  facilities?: GuildFacilities;
  surveyAssignments?: Record<string, SurveyRegionId>;
  onSelectParty: (partyId: string) => void;
}

export function PartyFanDeck({
  parties,
  selectedPartyId,
  partyAssignments,
  selectedQuest,
  factions,
  facilities,
  surveyAssignments = {},
  onSelectParty,
}: PartyFanDeckProps) {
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

  const n = parties.length;
  if (n === 0) return null;

  const isWide = containerWidth >= 520;
  const cardWidth = isWide ? 116 : containerWidth < 340 ? 80 : 88;
  const cardHeight = isWide ? 142 : 112;
  const selectedLift = Math.round(cardHeight * 0.25);
  const baseTop = selectedLift + 4;

  const selectedIndex = parties.findIndex((p) => p.id === selectedPartyId);
  const hasRightNeighbor = selectedIndex >= 0 && selectedIndex < n - 1;

  const safeSpan = Math.max(cardWidth, containerWidth - 14);
  const maxRegularStep = isWide ? 66 : 48;
  const minRegularStep = isWide ? 40 : 28;

  // Keep right neighbor cleanly tappable even when leftmost card is selected
  const stepAfterSelected = hasRightNeighbor ? cardWidth + (isWide ? 8 : 4) : 0;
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
  const deckHeight = baseTop + cardHeight + (isWide ? 16 : 12);

  return (
    <div
      ref={containerRef}
      className="relative isolate z-0 flex w-full justify-center overflow-visible pt-1 pb-1 sm:pt-2 sm:pb-2"
    >
      <div
        role="listbox"
        aria-label="契約パーティー一覧（扇状デッキ）"
        className="relative shrink-0"
        style={{
          width: `${totalDeckWidth}px`,
          height: `${deckHeight}px`,
        }}
      >
        {parties.map((party, index) => {
          const isSelected = selectedPartyId === party.id;
          const isRightmost = index === n - 1;
          const isCovered = !isSelected && !isRightmost;

          const isInjured = party.condition === 'injured';
          const isOnMission = party.condition === 'on_mission';
          const assignedList = partyAssignments[party.id] ?? [];
          const isFull = assignedList.length >= MAX_QUESTS_PER_PARTY;
          const blockedByDesignated = Boolean(
            selectedQuest?.designatedPartyId &&
              selectedQuest.designatedPartyId !== party.id
          );
          const hasSiegeAssigned = assignedList.some((q) => isSiegeQuest(q));
          const blockedBySiegeRule = Boolean(
            selectedQuest &&
              ((isSiegeQuest(selectedQuest) && assignedList.length > 0) ||
                (!isSiegeQuest(selectedQuest) && hasSiegeAssigned))
          );
          const isMatched =
            Boolean(selectedQuest) &&
            !blockedByDesignated &&
            !blockedBySiegeRule &&
            party.element === selectedQuest?.weakness;
          const canPreview =
            Boolean(selectedQuest) &&
            party.condition === 'ready' &&
            !isFull &&
            !blockedByDesignated &&
            !blockedBySiegeRule;
          const siegePreview =
            canPreview && selectedQuest && isSiegeQuest(selectedQuest)
              ? evaluateSiegeWeek(party, selectedQuest, { factions, facilities })
              : null;
          const previewEval =
            canPreview && selectedQuest && !isSiegeQuest(selectedQuest)
              ? evaluateSynthesizedQuests([...assignedList, selectedQuest], party, {
                  factions,
                  facilities,
                })
              : null;
          const siegePreviewShort = siegePreview
            ? siegePreview.willComplete
              ? `累計100%`
              : siegePreview.willWipeout
                ? '全滅'
                : siegePreview.willDeadlineFail
                  ? '期限切'
                  : siegePreview.willRetreat
                    ? '撤退'
                    : siegePreview.warnings.length > 0
                      ? `+${siegePreview.progressGain}%・期限注意`
                      : `+${siegePreview.progressGain}%`
            : '';

          const centerOffset = index - (n - 1) / 2;
          const baseAngle =
            n > 1 ? centerOffset * (n >= 5 ? (isWide ? 3.4 : 3.5) : 4.2) : 0;
          const angle = isSelected ? baseAngle * 0.2 : baseAngle;
          const arcDrop =
            Math.pow(Math.abs(centerOffset), 1.65) * (isWide ? 1.8 : 1.3);
          const xPx = xPositions[index] ?? 0;
          const yPx = baseTop + arcDrop - (isSelected ? selectedLift : 0);

          const surfaceClass = isSelected
            ? isInjured || isOnMission || blockedByDesignated || blockedBySiegeRule
              ? 'parchment-sheet border-stone-500 shadow-[0_14px_28px_rgba(0,0,0,0.62)]'
              : isMatched
                ? 'parchment-sheet border-emerald-500 shadow-[0_14px_28px_rgba(0,0,0,0.62)]'
                : 'parchment-sheet border-amber-300 shadow-[0_14px_28px_rgba(0,0,0,0.62)]'
            : isInjured || isOnMission || blockedByDesignated || blockedBySiegeRule
              ? 'border-[#6A5A4E] bg-[#2D241E] text-[#D8CBB9] shadow-[0_6px_14px_rgba(0,0,0,0.45)] hover:border-[#8D765F] hover:bg-[#362B24]'
              : isMatched
                ? 'border-emerald-400/80 bg-[#27392E] text-[#FAF2E8] shadow-[0_6px_14px_rgba(0,0,0,0.45)] hover:border-emerald-300 hover:bg-[#304538]'
                : assignedList.length > 0
                  ? 'border-amber-400/80 bg-[#483626] text-[#FAF2E8] shadow-[0_6px_14px_rgba(0,0,0,0.45)] hover:border-amber-300 hover:bg-[#533E2B]'
                  : 'border-[#8D765F] bg-[#3E3228] text-[#FAF2E8] shadow-[0_6px_14px_rgba(0,0,0,0.45)] hover:border-amber-300/80 hover:bg-[#493B2F]';

          const innerFrameClass = isSelected
            ? 'border-[#CBB89C]/75'
            : isMatched
              ? 'border-emerald-300/35'
              : 'border-[#A88F75]/35';

          return (
            <button
              key={party.id}
              type="button"
              role="option"
              aria-selected={isSelected}
              aria-label={`${party.name}（Lv.${party.level}・${
                isOnMission ? '遠征中' : isInjured ? '療養中' : '待機中'
              }）`}
              onClick={() => onSelectParty(party.id)}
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
              <div
                aria-hidden="true"
                className={`pointer-events-none absolute inset-1 rounded-lg border ${innerFrameClass}`}
              />

              {/* Top Icon Row */}
              <div className="relative z-10 flex items-center justify-between gap-1">
                <div
                  className={
                    isCovered
                      ? 'flex flex-col items-center gap-1'
                      : 'flex flex-row items-center gap-1.5'
                  }
                >
                  <ElementSymbol
                    element={party.element}
                    size={isWide ? 15 : 14}
                    showLabel={false}
                    variant={isSelected ? 'parchment' : 'dark'}
                  />
                  {isInjured ? (
                    <HeartPulse
                      size={isWide ? 14 : 12}
                      className={isSelected ? 'text-rose-700' : 'text-rose-300'}
                      aria-label="療養中"
                    />
                  ) : isOnMission ? (
                    <Compass
                      size={isWide ? 14 : 12}
                      className={isSelected ? 'text-sky-700' : 'text-sky-300'}
                      aria-label="遠征中"
                    />
                  ) : isMatched ? (
                    <Sparkles
                      size={isWide ? 14 : 12}
                      className={isSelected ? 'text-emerald-700' : 'text-emerald-300'}
                      aria-label="気質一致"
                    />
                  ) : (party.fatigue ?? 0) >= 60 || (party.satisfaction ?? 70) < 40 ? (
                    <AlertTriangle
                      size={isWide ? 14 : 12}
                      className={
                        (party.satisfaction ?? 70) < 20
                          ? isSelected
                            ? 'text-rose-700'
                            : 'text-rose-300'
                          : isSelected
                            ? 'text-orange-700'
                            : 'text-orange-300'
                      }
                      aria-label={
                        (party.satisfaction ?? 70) < 40
                          ? party.level <= 1
                            ? '満足度低下'
                            : '満足度低下・離脱注意'
                          : '高疲労注意'
                      }
                    />
                  ) : null}
                </div>

                {!isCovered && (
                  <span
                    className={`font-mono-tabular text-[10px] font-bold sm:text-[11px] ${
                      isSelected ? 'text-[#4A3828]' : 'text-amber-300'
                    }`}
                  >
                    Lv.{party.level}
                  </span>
                )}
              </div>

              {/* Card Body when Uncovered / Selected */}
              {!isCovered && (
                <div className="relative z-10 flex min-h-0 flex-1 flex-col justify-between pt-1">
                  <div className="min-w-0">
                    <div className="flex items-center gap-1">
                      <PartyEmblem element={party.element} size={isWide ? 18 : 15} />
                      <span
                        className={`font-mono-tabular text-[10px] ${
                          isSelected ? 'text-[#5E4D3E]' : 'text-[#D8CBB9]'
                        }`}
                      >
                        {party.memberCount}名
                      </span>
                    </div>
                    <p
                      className={`mt-1 truncate text-[11px] font-semibold leading-tight sm:text-xs ${
                        isSelected ? 'text-[#1E1610]' : 'text-[#FAF2E8]'
                      }`}
                    >
                      {party.name}
                    </p>
                  </div>

                  <div
                    className={`mt-1 flex items-center justify-between border-t pt-1 font-mono-tabular text-[10px] leading-none sm:text-[11px] ${
                      isSelected
                        ? 'border-[#CBB89C] text-[#4A3828]'
                        : 'border-[#735E4B] text-[#E6D6C2]'
                    }`}
                  >
                    {isInjured ? (
                      <span className={isSelected ? 'font-semibold text-rose-700' : 'text-rose-300'}>
                        療養{party.recoveryDays}週
                      </span>
                    ) : isOnMission ? (
                      <span className={isSelected ? 'font-semibold text-sky-700' : 'text-sky-300'}>
                        遠征中
                      </span>
                    ) : blockedByDesignated ? (
                      <span className={isSelected ? 'font-semibold text-stone-600' : 'text-[#A89681]'}>
                        指名外
                      </span>
                    ) : blockedBySiegeRule ? (
                      <span className={isSelected ? 'font-semibold text-stone-600' : 'text-[#A89681]'}>
                        {selectedQuest && isSiegeQuest(selectedQuest) ? '単独のみ' : '攻略中'}
                      </span>
                    ) : siegePreview ? (
                      <span
                        className={
                          siegePreview.willWipeout || siegePreview.willDeadlineFail
                            ? isSelected
                              ? 'font-bold text-rose-700'
                              : 'font-semibold text-rose-300'
                            : siegePreview.willRetreat
                              ? isSelected
                                ? 'font-bold text-orange-700'
                                : 'font-semibold text-orange-300'
                              : isSelected
                                ? 'font-bold text-amber-800'
                                : 'font-semibold text-amber-300'
                        }
                      >
                        {siegePreviewShort}
                      </span>
                    ) : previewEval ? (
                      <>
                        <span
                          className={
                            isSelected
                              ? 'font-bold text-emerald-800'
                              : 'font-semibold text-emerald-300'
                          }
                        >
                          {previewEval.successRate}%
                        </span>
                        {assignedList.length > 0 && (
                          <span>
                            {assignedList.length}/{MAX_QUESTS_PER_PARTY}
                          </span>
                        )}
                      </>
                    ) : (
                      <span>
                        {assignedList.length > 0
                          ? `割当${assignedList.length}/${MAX_QUESTS_PER_PARTY}`
                          : surveyAssignments[party.id]
                            ? '開拓予定'
                            : `満足${party.satisfaction ?? 70} · 疲労${party.fatigue ?? 0}%`}
                      </span>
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
