import { useEffect, useState } from 'react';
import { Lock, RefreshCw, Star } from 'lucide-react';
import {
  EQUIPMENT_SLOT_META,
  EQUIPMENT_SLOT_ORDER,
} from '../data/equipmentData';
import { QUEST_CATEGORY_META, TOWN_STAGES } from '../data/guildData';
import { ElementType, Quest } from '../types/game';
import {
  getQuestSwapCost,
  getQuestSwapOptionPricing,
  getTownStage,
  isSiegeQuest,
} from '../utils/gameLogic';
import { ElementSymbol } from './AttributeIcon';
import { SheetFrame } from './game/SheetFrame';

type QuestDiff = 1 | 2 | 3 | 4 | 5;
const DIFFICULTY_OPTIONS: QuestDiff[] = [1, 2, 3, 4, 5];

function getUnlockTownLevelForDifficulty(diff: QuestDiff): number {
  const stage = TOWN_STAGES.find((s) => s.maxQuestDifficulty >= diff);
  return stage?.level ?? 1;
}

interface QuestSwapModalProps {
  quest: Quest | null;
  isOpen: boolean;
  gold: number;
  townLevel: number;
  dailySwapCount: number;
  swapDiscountRate?: number;
  freeSwapBonus?: number;
  onConfirmSwap: (
    targetCategory: ElementType,
    targetDifficulty: QuestDiff
  ) => void;
  onClose: () => void;
}

export function QuestSwapModal({
  quest,
  isOpen,
  gold,
  townLevel,
  dailySwapCount,
  swapDiscountRate = 0,
  freeSwapBonus = 0,
  onConfirmSwap,
  onClose,
}: QuestSwapModalProps) {
  const maxUnlockedDiff = getTownStage(townLevel).maxQuestDifficulty;
  const [selectedCategory, setSelectedCategory] = useState<ElementType>('fire');
  const [selectedDifficulty, setSelectedDifficulty] = useState<QuestDiff>(1);

  useEffect(() => {
    if (!isOpen || !quest) return;
    setSelectedCategory(quest.category);
    setSelectedDifficulty(
      Math.max(1, Math.min(maxUnlockedDiff, quest.difficulty)) as QuestDiff
    );
  }, [isOpen, quest, maxUnlockedDiff]);

  if (!isOpen || !quest) return null;

  const isTrouble = Boolean(quest.isTrouble);
  const isDesignated = Boolean(quest.designatedPartyId);
  const isSpecialSwap = isTrouble || isDesignated;
  const specialFlatCost = isTrouble
    ? (quest.hushCost ?? 90)
    : isDesignated
      ? (quest.cancelFee ?? 40)
      : 0;
  const troubleThreatDrop = (quest.boardDaysStayed ?? 1) >= 2 ? 8 : 5;
  const troubleRepPenalty = (quest.boardDaysStayed ?? 1) >= 2 ? 5 : 3;

  const usingFreeVoucher = !isSpecialSwap && freeSwapBonus > 0;
  const baseCost = isSpecialSwap
    ? specialFlatCost
    : usingFreeVoucher
      ? 0
      : Math.round(getQuestSwapCost(dailySwapCount) * (1 - swapDiscountRate));
  const rawSelectedPricing = getQuestSwapOptionPricing(
    dailySwapCount,
    quest.category,
    selectedCategory
  );
  const selectedPricing = isSpecialSwap
    ? {
        cost: specialFlatCost,
        mode:
          selectedCategory === quest.category
            ? ('same' as const)
            : ('other' as const),
        discountLabel: isTrouble
          ? `脅威-${troubleThreatDrop}% / 評判-${troubleRepPenalty}`
          : '一律料金 / 評判-4',
      }
    : usingFreeVoucher
      ? {
          ...rawSelectedPricing,
          cost: 0,
          discountLabel: `情報網無料券（残${freeSwapBonus}回）`,
        }
      : {
          ...rawSelectedPricing,
          cost: Math.round(rawSelectedPricing.cost * (1 - swapDiscountRate)),
        };
  const selectedAffordable = gold >= selectedPricing.cost;
  const currentMeta = EQUIPMENT_SLOT_META[quest.category];
  const currentCategoryLabel = QUEST_CATEGORY_META[quest.category].label;
  const selectedCategoryMeta = QUEST_CATEGORY_META[selectedCategory];
  const modalTitle = isTrouble
    ? '報酬を上乗せして他にまわす'
    : isDesignated
      ? '指名依頼を断って差し替える'
      : '他の依頼を探す';

  return (
    <SheetFrame
      open
      onClose={onClose}
      size="lg"
      zClassName="z-[60]"
      title={modalTitle}
      subtitle={`差し替え対象: 「${quest.title}」 · 所持金 ${gold.toLocaleString()}G`}
      titleId="quest-swap-modal-title"
      icon={
        <RefreshCw
          size={18}
          className="shrink-0 text-amber-400"
          aria-hidden="true"
        />
      }
      footer={
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#D8CBB9]">
            <span className="font-semibold text-[#FBF6EE]">
              指定条件：★{selectedDifficulty} ·
            </span>
            <ElementSymbol
              element={selectedCategory}
              size={12}
              variant="dark"
            />
            <span className="text-[#BCAE9B]">
              （{selectedCategoryMeta.label}）
            </span>
            <span
              className={`font-mono-tabular font-bold ${
                !selectedAffordable
                  ? 'text-rose-400'
                  : selectedPricing.cost === 0
                    ? 'text-emerald-300'
                    : 'text-amber-300'
              }`}
            >
              {selectedPricing.cost === 0
                ? '無料 (0G)'
                : `${selectedPricing.cost}G`}
            </span>
          </div>
          <button
            type="button"
            disabled={!selectedAffordable}
            onClick={() => onConfirmSwap(selectedCategory, selectedDifficulty)}
            className="inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-lg bg-amber-600 px-5 text-sm font-bold text-white shadow-sm transition-colors hover:bg-amber-500 disabled:cursor-not-allowed disabled:bg-[#352a21] disabled:text-[#8e7d6a] sm:w-auto whitespace-nowrap"
          >
            <RefreshCw size={14} aria-hidden="true" />
            <span>
              {!selectedAffordable
                ? '資金不足'
                : `★${selectedDifficulty}・${selectedCategoryMeta.label}で差し替える`}
            </span>
          </button>
        </div>
      }
    >
      <div className="space-y-4 p-4 sm:p-6">
        <div className="space-y-1 border-b border-[#3A2E24] pb-3.5 text-xs text-[#D8CBB9]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5">
              <span>現在:</span>
              <span className="font-mono-tabular font-semibold text-amber-200">
                ★{quest.difficulty}
              </span>
              <ElementSymbol
                element={quest.category}
                size={13}
                variant="dark"
              />
              <span className="text-[#9E8D79]">
                （{currentCategoryLabel} · {currentMeta.slotLabel}）
              </span>
            </span>
            <span className="font-mono-tabular font-semibold text-amber-300">
              {isTrouble
                ? `一律 ${specialFlatCost}G · 脅威度 -${troubleThreatDrop}%`
                : isDesignated
                  ? `キャンセル料 ${specialFlatCost}G`
                  : usingFreeVoucher
                    ? `情報網無料券 残り${freeSwapBonus}回 · 0G`
                    : `今週 ${dailySwapCount + 1}回目 · 基本 ${baseCost}G`}
            </span>
          </div>
          <p className="text-[11px] leading-relaxed text-[#A89681]">
            {isTrouble
              ? '上乗せ資金の支払いとあわせて、代わりに補充する依頼の難易度★と属性の両方を指定できます。今週の通常差し替え回数は増えません。'
              : isDesignated
                ? 'キャンセル料の支払いとあわせて、代わりに補充する依頼の難易度★と属性の両方を指定できます。今週の通常差し替え回数は増えません。'
                : '難易度★と属性を選んで差し替えられます（同属性は初回無料・2回目以降半額）。'}
          </p>
        </div>

        {isSiegeQuest(quest) &&
          ((quest.siegeProgress ?? 0) > 0 ||
            (quest.siegeWeeksElapsed ?? 0) > 0) && (
            <div className="rounded-md border border-rose-500/50 bg-rose-950/35 px-3 py-2 text-[11px] leading-relaxed text-rose-100">
              「{quest.title}」は攻略戦の途中です（進捗{' '}
              {Math.round(quest.siegeProgress ?? 0)}%・経過{' '}
              {Math.max(0, Math.floor(quest.siegeWeeksElapsed ?? 0))}週）。
              差し替えると現在の攻略進捗と経過週は失われ、新しい依頼は進捗0%から開始します。
            </div>
          )}

        {/* Difficulty Selector */}
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="font-semibold text-[#E8DBC9]">
              1. 難易度★を選ぶ
            </span>
            <span className="font-mono-tabular text-[11px] text-[#A89681]">
              街Lv.{townLevel}では ★1〜★{maxUnlockedDiff} が選択可能
            </span>
          </div>
          <div className="grid grid-cols-5 gap-2">
            {DIFFICULTY_OPTIONS.map((diff) => {
              const locked = diff > maxUnlockedDiff;
              const isActive = selectedDifficulty === diff;
              const unlockLv = getUnlockTownLevelForDifficulty(diff);
              return (
                <button
                  key={diff}
                  type="button"
                  disabled={locked}
                  onClick={() => setSelectedDifficulty(diff)}
                  aria-pressed={isActive}
                  className={`flex min-h-[54px] flex-col items-center justify-center gap-0.5 rounded-lg border px-1.5 py-2 transition-colors focus-visible:outline-2 focus-visible:outline-amber-400 disabled:cursor-not-allowed disabled:opacity-45 ${
                    isActive
                      ? 'border-amber-400 bg-amber-950/50 text-amber-100 ring-1 ring-amber-400/60'
                      : 'border-[#4A3B2F] bg-[#19130F] text-[#D8CBB9] hover:border-amber-500/60 hover:bg-[#241B14]'
                  }`}
                >
                  <span className="inline-flex items-center gap-0.5 font-mono-tabular text-sm font-bold">
                    {locked ? (
                      <Lock size={12} className="text-[#9E8D79]" aria-hidden="true" />
                    ) : (
                      <Star
                        size={12}
                        className={
                          isActive
                            ? 'fill-amber-300 text-amber-300'
                            : 'fill-amber-500/60 text-amber-500/80'
                        }
                        aria-hidden="true"
                      />
                    )}
                    <span>★{diff}</span>
                  </span>
                  <span className="font-mono-tabular text-[9px] text-[#A89681]">
                    {locked
                      ? `街Lv.${unlockLv}`
                      : diff === quest.difficulty
                        ? '同難度'
                        : diff === 5
                          ? 'Lv.5維持'
                          : `推奨Lv.${diff}`}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Attribute Selector */}
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2 text-xs text-[#BCAE9B]">
            <span className="font-semibold text-[#E8DBC9]">
              2. 属性を選ぶ（装備報酬の部位もこの属性に対応）
            </span>
          </div>

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {EQUIPMENT_SLOT_ORDER.map((el) => {
              const meta = EQUIPMENT_SLOT_META[el];
              const categoryMeta = QUEST_CATEGORY_META[el];
              const rawPricing = getQuestSwapOptionPricing(
                dailySwapCount,
                quest.category,
                el
              );
              const pricing = isSpecialSwap
                ? {
                    cost: specialFlatCost,
                    mode:
                      el === quest.category
                        ? ('same' as const)
                        : ('other' as const),
                    discountLabel: isTrouble
                      ? `脅威-${troubleThreatDrop}%`
                      : '一律料金',
                  }
                : usingFreeVoucher
                  ? {
                      ...rawPricing,
                      cost: 0,
                      discountLabel: '情報網無料券',
                    }
                  : {
                      ...rawPricing,
                      cost: Math.round(rawPricing.cost * (1 - swapDiscountRate)),
                    };
              const affordable = gold >= pricing.cost;
              const isSame = pricing.mode === 'same';
              const isSelected = selectedCategory === el;

              return (
                <button
                  key={el}
                  type="button"
                  onClick={() => setSelectedCategory(el)}
                  aria-pressed={isSelected}
                  className={`flex min-h-[54px] items-center justify-between gap-2.5 rounded-lg border px-3.5 py-2.5 text-left transition-colors focus-visible:outline-2 focus-visible:outline-amber-400 ${
                    isSelected
                      ? isSame && !isSpecialSwap
                        ? 'border-emerald-400 bg-emerald-950/45 ring-1 ring-emerald-400/60'
                        : 'border-amber-400 bg-amber-950/40 ring-1 ring-amber-400/60'
                      : isSame && !isSpecialSwap
                        ? 'border-emerald-500/50 bg-emerald-950/20 hover:border-emerald-400/80 hover:bg-emerald-950/35'
                        : 'border-[#4A3B2F] bg-[#19130F] hover:border-amber-500/60 hover:bg-[#241B14]'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-[#F5EFE6]">
                      <ElementSymbol element={el} size={13} variant="dark" />
                      {isSame && !isSpecialSwap && (
                        <span className="text-[11px] font-semibold text-emerald-300">
                          · 同属性
                        </span>
                      )}
                    </div>
                    <p className="mt-0.5 truncate text-[11px] text-[#A89681]">
                      {categoryMeta.label} · 装備枠:{meta.slotLabel}
                    </p>
                  </div>

                  <div className="shrink-0 text-right font-mono-tabular">
                    <div
                      className={`text-xs font-bold ${
                        !affordable
                          ? 'text-rose-400'
                          : isSame && !isSpecialSwap
                            ? 'text-emerald-300'
                            : 'text-amber-200'
                      }`}
                    >
                      {pricing.cost === 0 ? '無料 (0G)' : `${pricing.cost}G`}
                    </div>
                    {!affordable ? (
                      <div className="text-[10px] text-rose-300">資金不足</div>
                    ) : isSpecialSwap ? (
                      <div className="text-[10px] text-[#9E8D79]">
                        {pricing.discountLabel}
                      </div>
                    ) : pricing.discountLabel ? (
                      <div className="text-[10px] text-emerald-200/90">
                        {pricing.discountLabel}
                        {pricing.cost > 0 ? ` · 通常${baseCost}G` : ''}
                      </div>
                    ) : (
                      <div className="text-[10px] text-[#9E8D79]">指定価格</div>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </SheetFrame>
  );
}
