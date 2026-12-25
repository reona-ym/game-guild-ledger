import { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  Check,
  Compass,
  Crown,
  HeartPulse,
  Info,
  RotateCcw,
  Shield,
  ShieldAlert,
  Sparkles,
  Swords,
  Users,
  X,
} from 'lucide-react';
import {
  getGrowthMultiplierForMembers,
  getMaxLevelForParty,
  MAX_QUESTS_PER_PARTY,
} from '../data/guildData';
import { getSynthesisBatchBonus } from '../data/balance';
import {
  FACTION_META,
  SURVEY_REGION_META,
  getPartyConditionModifiers,
  getQuestFaction,
} from '../data/sevenAxesData';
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
  getSiegeRemainingWeeks,
  isSiegeQuest,
} from '../utils/gameLogic';
import { QuestStatusBadges } from './game/QuestStatusBadges';
import { DifficultyStars, ElementSymbol, PartyEmblem } from './AttributeIcon';
import { PartyFanDeck } from './PartyFanDeck';
import { SheetFrame } from './game/SheetFrame';

interface PartyAssignModalProps {
  isOpen: boolean;
  quest: Quest | null;
  parties: AdventurerParty[];
  partyAssignments: Record<string, Quest[]>;
  factions?: FactionStanding;
  facilities?: GuildFacilities;
  surveyAssignments?: Record<string, SurveyRegionId>;
  reputation: number;
  gold: number;
  healCost: number;
  onAssignQuest: (partyId: string) => void;
  onDiscardQuest: (partyId: string, questId: string) => void;
  onClearAllAssignments?: () => void;
  onHealInjury: (partyId: string) => void;
  onOpenPartyDetail: (partyId: string) => void;
  onClose: () => void;
}

export function PartyAssignModal({
  isOpen,
  quest,
  parties,
  partyAssignments,
  factions,
  facilities,
  surveyAssignments = {},
  reputation,
  gold,
  healCost,
  onAssignQuest,
  onDiscardQuest,
  onClearAllAssignments,
  onHealInjury,
  onOpenPartyDetail,
  onClose,
}: PartyAssignModalProps) {
  const [selectedPartyId, setSelectedPartyId] = useState<string | null>(null);
  const wasOpenRef = useRef(false);

  useEffect(() => {
    const justOpened = isOpen && !wasOpenRef.current;
    wasOpenRef.current = isOpen;
    if (!isOpen) return;

    setSelectedPartyId((current) => {
      if (
        quest?.designatedPartyId &&
        parties.some((p) => p.id === quest.designatedPartyId)
      ) {
        return quest.designatedPartyId;
      }
      if (!quest && justOpened) {
        const assignedParty = parties.find(
          (p) => (partyAssignments[p.id]?.length ?? 0) > 0
        );
        if (assignedParty) {
          return assignedParty.id;
        }
      }
      if (current && parties.some((p) => p.id === current)) {
        return current;
      }
      const canTakeQuest = (p: AdventurerParty) => {
        const assigned = partyAssignments[p.id] ?? [];
        if (assigned.length >= MAX_QUESTS_PER_PARTY) return false;
        if (!quest) return true;
        if (isSiegeQuest(quest)) return assigned.length === 0;
        return !assigned.some((q) => isSiegeQuest(q));
      };
      const bestReady =
        (quest
          ? parties.find(
              (p) =>
                p.condition === 'ready' &&
                p.element === quest.weakness &&
                canTakeQuest(p)
            )
          : parties.find((p) => (partyAssignments[p.id]?.length ?? 0) > 0)) ??
        parties.find((p) => p.condition === 'ready' && canTakeQuest(p)) ??
        parties[0];
      return bestReady?.id ?? null;
    });
  }, [isOpen, parties, quest, partyAssignments]);

  if (!isOpen) return null;

  const selectedParty =
    parties.find((p) => p.id === selectedPartyId) ?? parties[0] ?? null;

  const isInjured = selectedParty?.condition === 'injured';
  const isOnMission = selectedParty?.condition === 'on_mission';
  const assignedList = selectedParty
    ? (partyAssignments[selectedParty.id] ?? [])
    : [];
  const isFull = assignedList.length >= MAX_QUESTS_PER_PARTY;
  const hasBossAssigned = assignedList.some((q) => q.isBoss);
  const blockedByBossRule = Boolean(
    quest && ((quest.isBoss && assignedList.length > 0) || (!quest.isBoss && hasBossAssigned))
  );
  const hasSiegeAssigned = assignedList.some((q) => isSiegeQuest(q));
  const blockedBySiegeRule = Boolean(
    quest &&
      ((isSiegeQuest(quest) && assignedList.length > 0) ||
        (!isSiegeQuest(quest) && hasSiegeAssigned))
  );
  const blockedByDesignated = Boolean(
    quest?.designatedPartyId &&
      selectedParty &&
      quest.designatedPartyId !== selectedParty.id
  );
  const blockedByCurfew = Boolean(
    quest &&
      selectedParty?.npcBlockedQuestFaction &&
      selectedParty.npcBlockedQuestFaction === getQuestFaction(quest)
  );
  const canAddHere = Boolean(
    selectedParty &&
      selectedParty.condition === 'ready' &&
      !isFull &&
      !blockedByBossRule &&
      !blockedBySiegeRule &&
      !blockedByDesignated &&
      !blockedByCurfew &&
      quest
  );

  const assignedSiegeQuest = assignedList.find((q) => isSiegeQuest(q)) ?? null;
  const assignedSiegeEval =
    selectedParty && assignedSiegeQuest
      ? evaluateSiegeWeek(selectedParty, assignedSiegeQuest, {
          factions,
          facilities,
        })
      : null;
  const siegePreview =
    quest &&
    selectedParty &&
    isSiegeQuest(quest) &&
    selectedParty.condition === 'ready' &&
    !blockedBySiegeRule
      ? evaluateSiegeWeek(selectedParty, quest, { factions, facilities })
      : null;

  const currentBundleEval =
    selectedParty && assignedList.length > 0 && !hasSiegeAssigned
      ? evaluateSynthesizedQuests(assignedList, selectedParty, {
          factions,
          facilities,
        })
      : null;

  const withSelectedEval =
    canAddHere && quest && selectedParty && !isSiegeQuest(quest) && !hasSiegeAssigned
      ? evaluateSynthesizedQuests([...assignedList, quest], selectedParty, {
          factions,
          facilities,
        })
      : null;

  const selectedCondMods = selectedParty
    ? getPartyConditionModifiers(selectedParty)
    : null;
  const selectedSurveyId =
    selectedParty && selectedParty.condition === 'ready'
      ? surveyAssignments[selectedParty.id]
      : undefined;

  const maxPartyLv = selectedParty
    ? getMaxLevelForParty(Boolean(selectedParty.isHeroParty))
    : 7;
  const isAtMaxLv = Boolean(selectedParty && selectedParty.level >= maxPartyLv);
  const expPct = selectedParty
    ? isAtMaxLv
      ? 100
      : Math.min(100, Math.round((selectedParty.exp / selectedParty.nextExp) * 100))
    : 0;
  const growthMult = selectedParty
    ? getGrowthMultiplierForMembers(selectedParty.memberCount)
    : 1;

  const previewRiskStyles = withSelectedEval
    ? {
        safe: { textClass: 'text-emerald-300', icon: Check },
        moderate: { textClass: 'text-amber-300', icon: Sparkles },
        risky: { textClass: 'text-orange-300', icon: AlertTriangle },
        lethal: { textClass: 'text-rose-400', icon: ShieldAlert },
      }[withSelectedEval.riskTag]
    : null;
  const PreviewIcon = previewRiskStyles?.icon;

  return (
    <SheetFrame
      open
      onClose={onClose}
      size="lg"
      zClassName="z-[60]"
      titleId="party-assign-modal-title"
      title={quest ? '契約パーティーに依頼する' : '契約パーティーの割り振り確認'}
      icon={<Users size={19} className="shrink-0 text-amber-400" aria-hidden="true" />}
      footer={
        selectedParty && quest ? (
          <button
            type="button"
            disabled={!canAddHere}
            onClick={() => onAssignQuest(selectedParty.id)}
            className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-lg bg-amber-600 px-4 text-sm font-semibold text-white shadow-md transition-colors hover:bg-amber-500 disabled:cursor-not-allowed disabled:bg-[#352A21] disabled:text-[#8E7D6A] whitespace-nowrap"
          >
            <span>
              {blockedByDesignated
                ? `${quest.designatedPartyName ?? '指定部隊'}への指名依頼です`
                : blockedByCurfew
                  ? `禁足令中（${FACTION_META[selectedParty!.npcBlockedQuestFaction!].name}依頼は制限）`
                  : isInjured
                  ? '療養中のため渡せません'
                  : isOnMission
                    ? '遠征中のため渡せません'
                    : blockedBySiegeRule
                      ? isSiegeQuest(quest)
                        ? '攻略依頼は単独派遣のみ（合成不可）'
                        : '攻略中の部隊には他の依頼を追加できません'
                      : blockedByBossRule
                        ? 'ボス討伐は単独出撃のみ'
                        : isFull
                          ? `割当上限（${MAX_QUESTS_PER_PARTY}枚）です`
                          : assignedList.length > 0
                            ? 'この依頼を合成追加'
                            : quest.isBoss
                              ? '討伐部隊を出撃させる'
                              : isSiegeQuest(quest)
                                ? '単独で攻略を派遣する'
                                : 'この依頼を渡す'}
            </span>
          </button>
        ) : (
          <button
            type="button"
            onClick={onClose}
            className="flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-lg border border-rose-400/80 bg-rose-700 px-4 text-sm font-bold text-white shadow-sm transition-colors hover:bg-rose-600 whitespace-nowrap"
          >
            <X size={15} aria-hidden="true" />
            <span>閉じる</span>
          </button>
        )
      }
    >
      <div className="space-y-3 p-3.5 sm:space-y-4 sm:p-5">
        {quest && (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#342820] bg-[#19130f] px-3 py-2 text-xs">
            <div className="flex min-w-0 flex-wrap items-center gap-2">
              <DifficultyStars difficulty={quest.difficulty} variant="dark" size={11} />
              <ElementSymbol element={quest.weakness} size={13} showLabel={false} />
              <span className="truncate font-semibold text-[#f5efe6]">
                {quest.title}
              </span>
              {quest.designatedPartyId && (
                <span className="shrink-0 rounded border border-violet-500/50 bg-violet-950/50 px-1.5 py-0.5 text-[10px] font-semibold text-violet-200">
                  ※「{quest.designatedPartyName}」専用
                </span>
              )}
            </div>
            <div className="flex shrink-0 items-center gap-2 font-mono-tabular text-[11px] text-[#d8cbb9]">
              <span>
                {isSiegeQuest(quest)
                  ? `攻略 累計${Math.round(quest.siegeProgress ?? 0)}% · 残り${getSiegeRemainingWeeks(quest)}週`
                  : `所要 ${quest.durationDays}週`}
              </span>
              <span>·</span>
              <span className="font-bold text-amber-300">+{quest.rewardGold}G</span>
              {quest.rewardEquipment && (
                <>
                  <span>·</span>
                  <span className="inline-flex items-center gap-1 font-semibold text-emerald-300">
                    <Shield size={11} aria-hidden="true" />
                    <span>{quest.rewardEquipment.name}</span>
                  </span>
                </>
              )}
            </div>
          </div>
        )}
          {/* TOP: Fanned Party Deck */}
          <section aria-label="契約パーティー選択">
            <div className="mb-1 flex flex-wrap items-center justify-between gap-2 text-xs text-[#BBA993]">
              <span>契約パーティー（{parties.length}組）</span>
              <div className="flex items-center gap-2">
                {onClearAllAssignments &&
                  Object.values(partyAssignments).some((l) => l.length > 0) && (
                    <button
                      type="button"
                      onClick={onClearAllAssignments}
                      className="inline-flex min-h-[32px] items-center gap-1 rounded border border-[#4A3B2F] bg-[#19130F] px-2.5 text-[11px] font-medium text-[#E5D7C6] transition-colors hover:border-amber-500/60 hover:text-amber-200 whitespace-nowrap shrink-0"
                    >
                      <RotateCcw size={11} aria-hidden="true" />
                      <span>すべて戻す</span>
                    </button>
                  )}
                <span className="text-[11px] text-[#9E8C77]">
                  カードをタップして詳細・割り振り
                </span>
              </div>
            </div>
            <PartyFanDeck
              parties={parties}
              selectedPartyId={selectedParty?.id ?? null}
              partyAssignments={partyAssignments}
              selectedQuest={quest}
              factions={factions}
              facilities={facilities}
              surveyAssignments={surveyAssignments}
              onSelectParty={(partyId) => setSelectedPartyId(partyId)}
            />
          </section>

          {/* MIDDLE: Selected Party Detail Card (transplanted from main page) */}
          {selectedParty ? (
            <section aria-label="選択中のパーティー詳細" className="space-y-3">
              <div
                className={`rounded-lg border p-3.5 transition-all duration-150 ${
                  isInjured || isOnMission
                    ? 'border-[#33281F] bg-[#17120E]'
                    : assignedList.length > 0
                      ? 'border-amber-500/70 bg-[#271E17]'
                      : 'border-[#3B2F25] bg-[#19130F]'
                }`}
              >
                <div className="flex items-start gap-3">
                  <PartyEmblem element={selectedParty.element} size={38} />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="truncate text-sm font-bold text-[#F5EFE6]">
                        {selectedParty.name}
                      </p>
                      <button
                        type="button"
                        onClick={() => onOpenPartyDetail(selectedParty.id)}
                        className="inline-flex min-h-[36px] items-center justify-center gap-1 rounded-md border border-[#4A3B2F] px-2.5 text-xs font-medium text-[#E5D7C6] hover:border-amber-500/70 hover:text-amber-200 whitespace-nowrap shrink-0"
                      >
                        <Info size={12} aria-hidden="true" />
                        <span>詳細</span>
                      </button>
                    </div>

                    <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#C2B29F]">
                      <span className="font-mono-tabular font-bold text-amber-300">
                        Lv.{selectedParty.level}/{maxPartyLv}
                        {selectedParty.isHeroParty ? ' 勇者' : ''}
                      </span>
                      <span aria-hidden="true">·</span>
                      <ElementSymbol element={selectedParty.element} size={12} />
                      <span aria-hidden="true">·</span>
                      <span className="font-mono-tabular text-[#E8DBC9]">
                        {selectedParty.memberCount}名（成長 {growthMult.toFixed(2)}x）
                      </span>
                      <span aria-hidden="true">·</span>
                      <span
                        className={`font-mono-tabular ${
                          reputation < selectedParty.requiredReputation
                            ? 'font-semibold text-orange-300'
                            : 'text-[#B8A792]'
                        }`}
                      >
                        要求評判 {selectedParty.requiredReputation}
                        {reputation < selectedParty.requiredReputation
                          ? '（不足 · 離脱恐れ）'
                          : ''}
                      </span>
                    </div>

                    <p className="mt-1 font-mono-tabular text-[11px] text-[#B8A792]">
                      <span className="font-sans text-[#9E8C77]">
                        {selectedParty.originTag}
                      </span>
                      <span className="mx-1.5 text-[#5C4B3C]">·</span>
                      <span
                        className={
                          (selectedCondMods?.fatigue ?? 0) >= 60
                            ? 'font-semibold text-orange-300'
                            : 'text-[#D8CBB9]'
                        }
                      >
                        疲労 {selectedCondMods?.fatigue ?? 0}%（
                        {selectedCondMods?.fatigueStatusLabel ?? '快調'}）
                      </span>
                      <span className="mx-1.5 text-[#5C4B3C]">·</span>
                      <span
                        className={
                          selectedCondMods?.satisfactionTone === 'danger'
                            ? 'font-bold text-rose-400'
                            : selectedCondMods?.satisfactionTone === 'warn'
                              ? 'font-semibold text-orange-300'
                              : selectedCondMods?.satisfactionTone === 'high'
                                ? 'text-emerald-300'
                                : 'text-[#D8CBB9]'
                        }
                      >
                        満足 {selectedCondMods?.satisfaction ?? 70}
                        {(selectedCondMods?.departureChancePct ?? 0) > 0
                          ? `（離脱${selectedCondMods?.departureChancePct}%）`
                          : ''}
                      </span>
                      <span className="mx-1.5 text-[#5C4B3C]">·</span>
                      <span className="text-[#D8CBB9]">
                        士気 {selectedCondMods?.morale ?? 65} · 絆{' '}
                        {selectedCondMods?.bondLevel ?? 15}
                      </span>
                      {selectedSurveyId && (
                        <>
                          <span className="mx-1.5 text-[#5C4B3C]">·</span>
                          <span className="font-sans font-semibold text-emerald-300">
                            開拓予定（{SURVEY_REGION_META[selectedSurveyId].name}）※依頼割当で切替
                          </span>
                        </>
                      )}
                    </p>

                    <div className="mt-2 flex items-center gap-2">
                      <div className="h-1.5 flex-1 overflow-hidden rounded-sm bg-[#120D0A]">
                        <div
                          className="h-full bg-amber-500/85"
                          style={{ width: `${expPct}%` }}
                        />
                      </div>
                      <span className="font-mono-tabular text-[11px] text-[#A89681]">
                        {isAtMaxLv
                          ? 'MAX'
                          : `${selectedParty.exp}/${selectedParty.nextExp}`}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Active Multi-Day Mission Banner */}
                {isOnMission && selectedParty.activeMission && (
                  <div className="mt-3 rounded-md border border-sky-800/40 bg-sky-950/25 p-2.5 text-xs">
                    <div className="flex items-center justify-between gap-2 font-semibold text-sky-300">
                      <span className="inline-flex items-center gap-1">
                        <Compass size={13} aria-hidden="true" />
                        <span>
                          遠征中（{selectedParty.activeMission.quests.length}件）
                        </span>
                      </span>
                      <span className="font-mono-tabular">
                        帰還まであと {selectedParty.activeMission.daysRemaining}週
                      </span>
                    </div>
                    <p className="mt-1 truncate text-[11px] text-[#C8D8E6]">
                      {selectedParty.activeMission.quests
                        .map((q) => q.title)
                        .join(' / ')}
                    </p>
                  </div>
                )}

                {/* Assigned Quest Slots */}
                {assignedList.length > 0 && (
                  <div className="mt-3 space-y-1.5 rounded-md border border-[#3B2F25] bg-[#1A1410] p-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      {assignedSiegeQuest && assignedSiegeEval ? (
                        <>
                          <span className="font-mono-tabular font-semibold text-amber-300">
                            攻略 ★{assignedSiegeQuest.difficulty} · 累計{' '}
                            {assignedSiegeEval.progressBefore}% / 100% · 残り
                            {assignedSiegeEval.weeksRemaining}週
                          </span>
                          <span
                            className={`font-mono-tabular font-semibold ${
                              assignedSiegeEval.willWipeout ||
                              assignedSiegeEval.willDeadlineFail
                                ? 'text-rose-400'
                                : assignedSiegeEval.willRetreat
                                  ? 'text-orange-300'
                                  : 'text-emerald-300'
                            }`}
                          >
                            今週 +{assignedSiegeEval.progressGain}% → 累計
                            {assignedSiegeEval.progressAfter}% ／ 反撃疲労 +
                            {assignedSiegeEval.counterFatigue}%
                          </span>
                        </>
                      ) : (
                        <>
                          <span className="font-mono-tabular font-semibold text-amber-300">
                            合成 {assignedList.length}/{MAX_QUESTS_PER_PARTY}枚 · ★
                            {currentBundleEval?.combinedDifficulty} ·{' '}
                            {currentBundleEval?.totalDays}週
                          </span>
                          {currentBundleEval && (
                            <span
                              className={`font-mono-tabular font-semibold ${
                                currentBundleEval.riskTag === 'lethal'
                                  ? 'text-rose-400'
                                  : currentBundleEval.riskTag === 'risky'
                                    ? 'text-orange-300'
                                    : 'text-emerald-300'
                              }`}
                            >
                              成功 {currentBundleEval.successRate}%
                              {(currentBundleEval.gearShortfallPenaltyPct ?? 0) > 0
                                ? ` · 装備不足 -${currentBundleEval.gearShortfallPenaltyPct}%`
                                : ''}
                              {currentBundleEval.wipeoutRiskPercent > 0
                                ? ` · 全滅危険 ${currentBundleEval.wipeoutRiskPercent}%`
                                : ''}
                            </span>
                          )}
                        </>
                      )}
                    </div>
                    {!assignedSiegeQuest && assignedList.length >= 2 && (
                      <div className="space-y-0.5 text-[10px]">
                        <p className="text-[#9E8C77]">
                          報酬 +
                          {Math.round(
                            (getSynthesisBatchBonus(assignedList.length) - 1) * 100
                          )}
                          %（{assignedList.length}枚） · 合成で所要週数は増えません
                        </p>
                        {currentBundleEval?.isLongSynthesis && (
                          <p className="font-medium text-amber-300">
                            長期合成（{currentBundleEval.totalDays}週）: 報酬・発展 +{currentBundleEval.longSynthRewardPct}% ／ 成功率 -{currentBundleEval.longSynthRatePenalty}% · 失敗時療養+1週
                          </p>
                        )}
                      </div>
                    )}
                    <ul className="space-y-1">
                      {assignedList.map((q) => (
                        <li
                          key={q.id}
                          className="flex items-center justify-between gap-2 text-xs text-[#E5D7C6]"
                        >
                          <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                            <span className="flex min-w-0 items-center gap-1.5">
                              {q.isBoss ? (
                                <Crown
                                  size={12}
                                  className="shrink-0 text-rose-400"
                                  aria-label="討伐目標"
                                />
                              ) : q.isTrouble ? (
                                <AlertTriangle
                                  size={12}
                                  className="shrink-0 text-orange-400"
                                  aria-label="町の厄介ごと"
                                />
                              ) : isSiegeQuest(q) ? (
                                <Swords
                                  size={12}
                                  className="shrink-0 text-amber-300"
                                  aria-label="攻略依頼"
                                />
                              ) : q.designatedPartyId ? (
                                <Crown
                                  size={12}
                                  className="shrink-0 text-violet-300"
                                  aria-label="指名依頼"
                                />
                              ) : null}
                              <span className="font-mono-tabular shrink-0 text-amber-300">
                                ★{q.difficulty}
                              </span>
                              <ElementSymbol
                                element={q.weakness}
                                size={11}
                                showLabel={false}
                              />
                              <span className="truncate">{q.title}</span>
                            </span>
                            <QuestStatusBadges
                              quest={q}
                              variant="dark"
                              compact
                              includeTrouble={false}
                              includeDesignated={!q.designatedPartyId}
                            />
                          </div>
                          <button
                            type="button"
                            onClick={() => onDiscardQuest(selectedParty.id, q.id)}
                            title="この依頼を外して手元に戻す"
                            className="inline-flex min-h-[34px] items-center gap-1 rounded border border-[#4A3B2F] px-2.5 text-xs text-[#CBBAA5] hover:border-amber-500/60 hover:text-amber-200 whitespace-nowrap shrink-0"
                          >
                            <X size={11} aria-hidden="true" />
                            <span>戻す</span>
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Status / Risk Preview / Support Row */}
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[#342920] pt-2.5 text-xs">
                  {isInjured ? (
                    <>
                      <span className="font-medium text-rose-400">
                        負傷療養中（あと {selectedParty.recoveryDays} 週で復帰）
                      </span>
                      <button
                        type="button"
                        disabled={gold < healCost}
                        onClick={() => onHealInjury(selectedParty.id)}
                        className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-md border border-emerald-700/60 bg-emerald-950/35 px-3 text-xs font-semibold text-emerald-200 transition-colors hover:bg-emerald-900/50 disabled:cursor-not-allowed disabled:opacity-45 whitespace-nowrap shrink-0"
                      >
                        <HeartPulse size={13} aria-hidden="true" />
                        <span>治療薬（-1週 · {healCost}G）</span>
                      </button>
                    </>
                  ) : isOnMission ? (
                    <span className="text-sky-300">
                      今週の新たな派遣はできません
                    </span>
                  ) : (
                    <>
                      <div className="min-w-0">
                        {!quest ? (
                          <span className="text-[#B8A792]">
                            {assignedList.length > 0
                              ? '各依頼の「戻す」で手元の依頼束へキャンセルできます'
                              : 'この部隊に割り振られた依頼はありません'}
                          </span>
                        ) : blockedByDesignated ? (
                          <span className="text-violet-300">
                            「{quest?.designatedPartyName}」への指名依頼のため、このパーティーには渡せません
                          </span>
                        ) : blockedBySiegeRule ? (
                          <span className="text-orange-300">
                            {quest && isSiegeQuest(quest)
                              ? '攻略依頼は単独派遣です（割り振り済みを戻してください）'
                              : '攻略中の部隊には他の依頼を合成できません'}
                          </span>
                        ) : blockedByBossRule ? (
                          <span className="text-orange-300">
                            {quest?.isBoss
                              ? 'ボス討伐は単独出撃です（割り振り済みを戻してください）'
                              : 'ボス討伐中の部隊には他の依頼を合成できません'}
                          </span>
                        ) : isFull ? (
                          <span className="text-[#A89681]">
                            割当上限（{MAX_QUESTS_PER_PARTY}枚）に到達
                          </span>
                        ) : siegePreview ? (
                          <div className="space-y-0.5">
                            <span
                              className={`inline-flex items-center gap-1 font-mono-tabular font-semibold ${
                                siegePreview.willWipeout ||
                                siegePreview.willDeadlineFail
                                  ? 'text-rose-400'
                                  : siegePreview.willRetreat
                                    ? 'text-orange-300'
                                    : 'text-emerald-300'
                              }`}
                            >
                              <Swords size={13} aria-hidden="true" />
                              <span>
                                今週 +{siegePreview.progressGain}% → 累計{' '}
                                {siegePreview.progressAfter}% / 100%
                              </span>
                            </span>
                            <p className="font-mono-tabular text-[10px] text-[#bba993]">
                              残り{siegePreview.weeksRemaining}週 · 反撃 疲労+
                              {siegePreview.counterFatigue}%（予想疲労{' '}
                              {siegePreview.projectedFatigue}%） · 週次脅威 +
                              {siegePreview.weeklyThreat}%
                            </p>
                            {siegePreview.warnings.length > 0 && (
                              <p
                                className={`text-[11px] font-semibold ${
                                  siegePreview.willWipeout ||
                                  siegePreview.willDeadlineFail
                                    ? 'text-rose-400'
                                    : 'text-orange-300'
                                }`}
                              >
                                {siegePreview.warnings.join(' ／ ')}
                              </p>
                            )}
                            <p className="text-[10px] text-[#C2B29F]">
                              {siegePreview.summaryLabel}
                              {siegePreview.willComplete
                                ? siegePreview.weeksElapsedAfter === 1
                                  ? '（報酬は大成功相当）'
                                  : ''
                                : ''}
                            </p>
                          </div>
                        ) : withSelectedEval && previewRiskStyles && PreviewIcon ? (
                          <div className="space-y-0.5">
                            <span
                              className={`inline-flex items-center gap-1 font-mono-tabular font-semibold ${previewRiskStyles.textClass}`}
                            >
                              <PreviewIcon size={13} aria-hidden="true" />
                              <span>
                                追加時: ★{withSelectedEval.combinedDifficulty} ·{' '}
                                {withSelectedEval.totalDays}週 ·{' '}
                                {withSelectedEval.successRate}%
                                {(withSelectedEval.archetypeBonusPct ?? 0) !== 0
                                  ? `（${withSelectedEval.archetypeMatchLabel}）`
                                  : ''}
                                {(withSelectedEval.equipmentBonusPct ?? 0) > 0
                                  ? `（装備+${withSelectedEval.equipmentBonusPct}%）`
                                  : ''}
                                {(withSelectedEval.conditionBonusPct ?? 0) !== 0
                                  ? `（状態${
                                      (withSelectedEval.conditionBonusPct ?? 0) > 0
                                        ? `+${withSelectedEval.conditionBonusPct}`
                                        : withSelectedEval.conditionBonusPct
                                    }%）`
                                  : ''}
                                {withSelectedEval.dangerBadgeLabel
                                  ? ` · [${withSelectedEval.dangerBadgeLabel}]`
                                  : ''}
                                {withSelectedEval.wipeoutRiskPercent > 0
                                  ? ` 全滅${withSelectedEval.wipeoutRiskPercent}%`
                                  : ''}
                                {(withSelectedEval.equipLossRiskPct ?? 0) > 0
                                  ? ` 装備喪失${withSelectedEval.equipLossRiskPct}%`
                                  : ''}
                              </span>
                            </span>
                            <p className="font-mono-tabular text-[10px] text-[#bba993]">
                              失敗時療養 {withSelectedEval.injuryWeeksRange ?? '1〜2週'}
                              {' · '}
                              想定疲労 +{withSelectedEval.estimatedFatigueGain ?? 0}%
                              {' · '}
                              <span
                                className={
                                  (withSelectedEval.estimatedSatisfactionDelta ?? 0) > 0
                                    ? 'text-emerald-300'
                                    : (withSelectedEval.estimatedSatisfactionDelta ?? 0) < 0
                                      ? 'font-semibold text-orange-300'
                                      : ''
                                }
                              >
                                想定満足{' '}
                                {(withSelectedEval.estimatedSatisfactionDelta ?? 0) >= 0
                                  ? `+${withSelectedEval.estimatedSatisfactionDelta ?? 0}`
                                  : withSelectedEval.estimatedSatisfactionDelta}
                              </span>
                              {withSelectedEval.satisfactionReasonLabel && (
                                <span
                                  className={
                                    (withSelectedEval.estimatedSatisfactionDelta ?? 0) < 0
                                      ? 'text-orange-200'
                                      : (withSelectedEval.estimatedSatisfactionDelta ?? 0) > 0
                                        ? 'text-emerald-200'
                                        : 'text-emerald-300'
                                  }
                                >
                                  （{withSelectedEval.satisfactionReasonLabel}）
                                </span>
                              )}
                              {withSelectedEval.isLongSynthesis
                                ? ` · 長期合成（報酬+${withSelectedEval.longSynthRewardPct}% / 成功-${withSelectedEval.longSynthRatePenalty}% / 失敗療養+1週）`
                                : ''}
                            </p>
                          </div>
                        ) : (
                          <span className="text-[#B8A792]">
                            依頼を追加可能
                          </span>
                        )}
                      </div>
                    </>
                  )}
                </div>
              </div>

            </section>
          ) : (
            <div className="rounded-lg border border-[#3B2F25] bg-[#19130F] p-4 text-center text-xs text-[#BBA993]">
              在籍している契約パーティーがありません。
            </div>
          )}
      </div>
    </SheetFrame>
  );
}
