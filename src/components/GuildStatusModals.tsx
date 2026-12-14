import { useEffect, useRef } from 'react';
import {
  AlertTriangle,
  Award,
  BookOpen,
  Building2,
  ChevronRight,
  Coins,
  Compass,
  HeartPulse,
  Info,
  ScrollText,
  ShieldAlert,
  Ticket,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import {
  getGrowthMultiplierForMembers,
  getMaxLevelForParty,
  MAX_QUESTS_PER_PARTY,
} from '../data/guildData';
import { AdventurerParty, ChronicleEntry, Quest } from '../types/game';
import {
  evaluateSynthesizedQuests,
  getReputationPenaltyGold,
  getReputationRank,
  getThreatStage,
  getTownSettlementLabel,
} from '../utils/gameLogic';
import { ElementSymbol, PartyEmblem } from './AttributeIcon';

export type SubModalKey = 'town' | 'guild' | 'party' | 'reputation';

interface SubModalTabsProps {
  active: SubModalKey;
  onSwitch: (tab: SubModalKey) => void;
  townLevel: number;
}

function getSubModalTabs(
  townLevel: number
): { key: SubModalKey; label: string; shortLabel: string }[] {
  const townLabel = `${getTownSettlementLabel(townLevel)}の様子`;
  return [
    { key: 'town', label: townLabel, shortLabel: townLabel },
    { key: 'guild', label: 'ギルド情報', shortLabel: 'ギルド情報' },
    { key: 'party', label: 'パーティー情報', shortLabel: 'パーティー' },
    { key: 'reputation', label: 'ギルドの評判', shortLabel: '評判' },
  ];
}

export function SubModalTabs({ active, onSwitch, townLevel }: SubModalTabsProps) {
  return (
    <div
      role="tablist"
      aria-label="ギルド管理画面の切り替え"
      className="grid shrink-0 grid-cols-4 gap-1 border-b border-[#3A2E24] bg-[#19130F] px-3 py-2 sm:px-6"
    >
      {getSubModalTabs(townLevel).map((tab) => {
        const isActive = tab.key === active;
        return (
          <button
            key={tab.key}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onSwitch(tab.key)}
            className={`inline-flex min-h-[38px] items-center justify-center rounded-md px-1.5 text-[11px] font-semibold transition-colors sm:text-xs whitespace-nowrap ${
              isActive
                ? 'bg-amber-600 text-white'
                : 'bg-[#221A14] text-[#CBBAA5] hover:bg-[#2E241C] hover:text-white'
            }`}
          >
            <span className="sm:hidden">{tab.shortLabel}</span>
            <span className="hidden sm:inline">{tab.label}</span>
          </button>
        );
      })}
    </div>
  );
}

interface GuildInfoModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSwitchTab: (tab: SubModalKey) => void;
  day: number;
  gold: number;
  townLevel: number;
  prosperity: number;
  reputation: number;
  freeTickets: number;
  parties: AdventurerParty[];
  partyAssignments: Record<string, Quest[]>;
  chronicle: ChronicleEntry[];
  onOpenHelp: () => void;
  onOpenScout: () => void;
  onOpenPartyDetail: (partyId: string) => void;
}

export function GuildInfoModal({
  isOpen,
  onClose,
  onSwitchTab,
  day,
  gold,
  townLevel,
  prosperity,
  reputation,
  freeTickets,
  parties,
  partyAssignments,
  chronicle,
  onOpenHelp,
  onOpenScout,
  onOpenPartyDetail,
}: GuildInfoModalProps) {
  if (!isOpen) return null;

  const readyCount = parties.filter((p) => p.condition === 'ready').length;
  const missionCount = parties.filter((p) => p.condition === 'on_mission').length;
  const injuredCount = parties.filter((p) => p.condition === 'injured').length;
  const repRank = getReputationRank(reputation);
  const assignedEntries = parties
    .map((p) => ({ party: p, quests: partyAssignments[p.id] ?? [] }))
    .filter((entry) => entry.quests.length > 0);

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center overscroll-contain bg-black/80 p-0 backdrop-blur-xs sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="guild-info-title"
    >
      <div className="flex h-dvh w-full max-w-2xl flex-col overflow-hidden bg-[#211A15] text-[#F5EFE6] shadow-2xl sm:h-auto sm:max-h-[90dvh] sm:rounded-xl sm:border sm:border-[#4A3B2F]">
        <div className="flex shrink-0 items-center justify-between gap-3 border-b border-[#3A2E24] px-4 py-3 sm:px-6 sm:py-4">
          <div className="flex min-w-0 items-center gap-2.5">
            <ScrollText size={19} className="shrink-0 text-amber-400" aria-hidden="true" />
            <h2 id="guild-info-title" className="truncate font-display text-lg font-bold sm:text-xl">
              ギルド情報 · {day}日目
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#4A3B2F] px-3 text-xs font-medium text-[#E5D7C6] transition-colors hover:bg-[#31261E] sm:h-10 sm:text-sm whitespace-nowrap shrink-0"
          >
            <X size={15} aria-hidden="true" />
            <span>閉じる</span>
          </button>
        </div>

        <SubModalTabs active="guild" onSwitch={onSwitchTab} townLevel={townLevel} />

        <div className="flex-1 space-y-4 overflow-y-auto overscroll-contain p-4 desk-scroll sm:p-6">
          <div className="grid grid-cols-2 gap-2.5 text-xs font-mono-tabular">
            <div className="rounded-lg border border-[#3A2E24] bg-[#19130F] p-3">
              <p className="text-[#9E8C77]">所持資金</p>
              <p className="mt-0.5 text-base font-bold text-amber-300">{gold} G</p>
            </div>

            <button
              type="button"
              onClick={() => onSwitchTab('party')}
              className="group flex flex-col justify-between rounded-lg border border-[#3A2E24] bg-[#19130F] p-3 text-left transition-colors hover:border-amber-500/60 hover:bg-[#221A14]"
            >
              <span className="flex w-full items-center justify-between text-[#9E8C77]">
                <span>待機中</span>
                <ChevronRight size={13} className="text-amber-400" aria-hidden="true" />
              </span>
              <span className="mt-0.5 text-base font-bold text-[#F5EFE6] group-hover:text-amber-200">
                {readyCount} / {parties.length}組
              </span>
            </button>

            <button
              type="button"
              onClick={() => onSwitchTab('party')}
              className="group flex flex-col justify-between rounded-lg border border-[#3A2E24] bg-[#19130F] p-3 text-left transition-colors hover:border-amber-500/60 hover:bg-[#221A14]"
            >
              <span className="flex w-full items-center justify-between text-[#9E8C77]">
                <span>遠征 / 療養</span>
                <ChevronRight size={13} className="text-amber-400" aria-hidden="true" />
              </span>
              <span className="mt-0.5 text-base font-bold text-sky-300 group-hover:text-sky-200">
                {missionCount}組 / {injuredCount}組
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenScout();
              }}
              className={`group flex flex-col justify-between rounded-lg border p-3 text-left transition-colors ${
                freeTickets > 0
                  ? 'border-emerald-600/60 bg-emerald-950/30 hover:bg-emerald-900/40'
                  : 'border-[#3A2E24] bg-[#19130F] hover:border-amber-500/60 hover:bg-[#221A14]'
              }`}
            >
              <span className="flex w-full items-center justify-between text-[#9E8C77]">
                <span>無料招待枠（募集へ）</span>
                <ChevronRight size={13} className="text-emerald-300" aria-hidden="true" />
              </span>
              <span className="mt-0.5 text-base font-bold text-emerald-300">
                {freeTickets}回
              </span>
            </button>
          </div>

          {/* Quick links to Town and Reputation */}
          <div className="grid grid-cols-2 gap-2.5 text-xs">
            <button
              type="button"
              onClick={() => onSwitchTab('town')}
              className="flex min-h-[44px] items-center justify-between rounded-lg border border-[#3A2E24] bg-[#19130F] px-3 py-2 text-left transition-colors hover:border-amber-500/60 hover:bg-[#221A14]"
            >
              <div className="min-w-0">
                <p className="text-[11px] text-[#9E8C77]">街ランク</p>
                <p className="truncate font-mono-tabular font-semibold text-[#F5EFE6]">
                  Lv.{townLevel} · 発展 {prosperity}
                </p>
              </div>
              <ChevronRight size={14} className="shrink-0 text-amber-400" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => onSwitchTab('reputation')}
              className="flex min-h-[44px] items-center justify-between rounded-lg border border-[#3A2E24] bg-[#19130F] px-3 py-2 text-left transition-colors hover:border-amber-500/60 hover:bg-[#221A14]"
            >
              <div className="min-w-0">
                <p className="text-[11px] text-[#9E8C77]">ギルドの評判</p>
                <p className={`truncate font-mono-tabular font-semibold ${repRank.colorClass}`}>
                  {reputation}（{repRank.label}）
                </p>
              </div>
              <ChevronRight size={14} className="shrink-0 text-amber-400" aria-hidden="true" />
            </button>
          </div>

          <div className="rounded-lg border border-[#3A2E24] bg-[#19130F] p-3.5 space-y-2">
            <p className="text-xs font-semibold text-[#E8DBC9]">
              本日の派遣予定（割り振り状況）
            </p>
            {assignedEntries.length === 0 ? (
              <p className="text-xs text-[#9E8C77]">
                まだどのパーティーにも依頼が渡されていません。
              </p>
            ) : (
              <ul className="space-y-1.5">
                {assignedEntries.map(({ party, quests }) => {
                  const evalResult = evaluateSynthesizedQuests(quests, party);
                  return (
                    <li key={party.id}>
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onOpenPartyDetail(party.id);
                        }}
                        className="flex w-full flex-wrap items-center justify-between gap-2 rounded-md border border-[#2D231B] bg-[#15100C] px-3 py-2 text-left text-xs transition-colors hover:border-amber-500/50"
                      >
                        <span className="font-medium text-[#F5EFE6]">
                          {party.name}（{quests.length}/{MAX_QUESTS_PER_PARTY}枚）
                        </span>
                        <span className="font-mono-tabular text-amber-300">
                          ★{evalResult.combinedDifficulty} · {evalResult.totalDays}日 · 成功{evalResult.successRate}%
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          <div className="rounded-lg border border-[#3A2E24] bg-[#19130F] p-3.5 space-y-2">
            <p className="text-xs font-semibold text-[#E8DBC9]">
              直近のギルド日誌
            </p>
            {chronicle.length === 0 ? (
              <p className="text-xs text-[#9E8C77]">まだ記録はありません。</p>
            ) : (
              <ul className="space-y-2 text-xs">
                {chronicle.slice(0, 8).map((entry, idx) => (
                  <li
                    key={`${entry.day}-${idx}`}
                    className="border-b border-[#2D231B] pb-1.5 last:border-none last:pb-0"
                  >
                    <span className="font-mono-tabular text-[11px] text-[#9E8C77]">
                      {entry.day}日目 ·{' '}
                    </span>
                    <span className="text-[#E5D8C7]">{entry.message}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        <div className="flex shrink-0 items-center justify-between gap-3 border-t border-[#3A2E24] bg-[#1B1511] px-4 pt-3 pb-[max(0.875rem,env(safe-area-inset-bottom))] sm:px-6 sm:py-4">
          <span className="text-xs text-[#A89681]">
            ルールの確認は手引きから行えます
          </span>
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenHelp();
            }}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-[#4A3B2F] bg-[#251D17] px-3.5 text-xs font-semibold text-[#E5D7C6] hover:bg-[#31261E] sm:h-10 sm:min-h-0 whitespace-nowrap shrink-0"
          >
            <BookOpen size={14} aria-hidden="true" />
            <span>受付業務の手引き</span>
          </button>
        </div>
      </div>
    </div>
  );
}

interface PartyInfoModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSwitchTab: (tab: SubModalKey) => void;
  parties: AdventurerParty[];
  partyCap: number;
  reputation: number;
  townLevel: number;
  gold: number;
  freeTickets: number;
  supportCost: number;
  healCost: number;
  onOpenDetail: (partyId: string) => void;
  onSupportPatience: (partyId: string) => void;
  onHealInjury: (partyId: string) => void;
  onOpenScout: () => void;
  focusPartyId?: string | null;
}

export function PartyInfoModal({
  isOpen,
  onClose,
  onSwitchTab,
  parties,
  partyCap,
  reputation,
  townLevel,
  gold,
  freeTickets,
  supportCost,
  healCost,
  onOpenDetail,
  onSupportPatience,
  onHealInjury,
  onOpenScout,
  focusPartyId = null,
}: PartyInfoModalProps) {
  const cardRefs = useRef<Record<string, HTMLDivElement | null>>({});

  useEffect(() => {
    if (!isOpen || !focusPartyId) return;
    const targetEl = cardRefs.current[focusPartyId];
    if (targetEl) {
      targetEl.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }
  }, [isOpen, focusPartyId]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center overscroll-contain bg-black/80 p-0 backdrop-blur-xs sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="party-info-title"
    >
      <div className="flex h-dvh w-full max-w-2xl flex-col overflow-hidden bg-[#211A15] text-[#F5EFE6] shadow-2xl sm:h-auto sm:max-h-[90dvh] sm:rounded-xl sm:border sm:border-[#4A3B2F]">
        <div className="flex shrink-0 items-center justify-between gap-3 border-b border-[#3A2E24] px-4 py-3 sm:px-6 sm:py-4">
          <div className="flex min-w-0 items-center gap-2.5">
            <Users size={19} className="shrink-0 text-amber-400" aria-hidden="true" />
            <h2 id="party-info-title" className="truncate font-display text-lg font-bold sm:text-xl">
              パーティー情報（{parties.length} / {partyCap}組）
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#4A3B2F] px-3 text-xs font-medium text-[#E5D7C6] transition-colors hover:bg-[#31261E] sm:h-10 sm:text-sm whitespace-nowrap shrink-0"
          >
            <X size={15} aria-hidden="true" />
            <span>閉じる</span>
          </button>
        </div>

        <SubModalTabs active="party" onSwitch={onSwitchTab} townLevel={townLevel} />

        <div className="flex-1 space-y-3 overflow-y-auto overscroll-contain p-4 desk-scroll sm:p-6">
          {parties.map((party) => {
            const growthMult = getGrowthMultiplierForMembers(party.memberCount);
            const maxPartyLv = getMaxLevelForParty(Boolean(party.isHeroParty));
            const isAtMaxLv = party.level >= maxPartyLv;
            const expPct = isAtMaxLv
              ? 100
              : Math.min(100, Math.round((party.exp / party.nextExp) * 100));
            const repShort = reputation < party.requiredReputation;
            const isFocused = focusPartyId === party.id;
            return (
              <div
                key={party.id}
                ref={(el) => {
                  cardRefs.current[party.id] = el;
                }}
                className={`rounded-lg border p-3.5 space-y-2.5 transition-colors ${
                  isFocused
                    ? 'border-amber-500/70 bg-[#221A14] ring-1 ring-amber-400/50'
                    : 'border-[#3B2F25] bg-[#19130F]'
                }`}
              >
                <div className="flex items-start justify-between gap-2.5">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <PartyEmblem element={party.element} size={36} />
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <p className="truncate text-sm font-bold text-[#F5EFE6]">
                          {party.name}
                        </p>
                        {party.isHeroParty && (
                          <span className="rounded border border-amber-400/50 bg-amber-500/15 px-1.5 py-0.5 text-[10px] font-bold text-amber-200 whitespace-nowrap shrink-0">
                            大器晩成
                          </span>
                        )}
                      </div>
                      <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#C2B29F]">
                        <span className="font-mono-tabular font-bold text-amber-300">
                          Lv.{party.level}/{maxPartyLv}
                        </span>
                        <span aria-hidden="true">·</span>
                        <ElementSymbol element={party.element} size={12} />
                        <span aria-hidden="true">·</span>
                        <span className="font-mono-tabular">
                          {party.memberCount}名（成長 {growthMult.toFixed(2)}x）
                        </span>
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenDetail(party.id);
                    }}
                    className="inline-flex min-h-[40px] items-center gap-1 rounded-md border border-[#4A3B2F] px-3 text-xs font-medium text-[#E5D7C6] hover:border-amber-500/60 hover:text-amber-200 whitespace-nowrap shrink-0"
                  >
                    <Info size={13} aria-hidden="true" />
                    <span>詳細</span>
                  </button>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <button
                    type="button"
                    onClick={() => onSwitchTab('reputation')}
                    className={`inline-flex items-center gap-1 font-mono-tabular underline-offset-2 hover:underline ${
                      repShort ? 'font-semibold text-orange-300' : 'text-[#BBA993]'
                    }`}
                  >
                    <span>
                      要求評判 {party.requiredReputation}
                      {repShort ? '（不足 · 離脱恐れ）' : '（満足）'}
                    </span>
                    <ChevronRight size={12} aria-hidden="true" />
                  </button>
                  <span className="font-mono-tabular text-[#D8CBB9]">
                    {party.condition === 'on_mission' && party.activeMission
                      ? `遠征中（あと${party.activeMission.daysRemaining}日）`
                      : party.condition === 'injured'
                        ? `負傷療養中（あと${party.recoveryDays}日）`
                        : `待機余裕 ${party.patienceDays}/${party.maxPatienceDays}日`}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <div className="h-1.5 flex-1 overflow-hidden rounded-sm bg-[#120D0A]">
                    <div
                      className="h-full bg-amber-500/85"
                      style={{ width: `${expPct}%` }}
                    />
                  </div>
                  <span className="font-mono-tabular text-[11px] text-[#A89681]">
                    {isAtMaxLv
                      ? `MAX（Lv.${maxPartyLv}）`
                      : `EXP ${party.exp}/${party.nextExp}`}
                  </span>
                </div>

                {(party.condition === 'injured' ||
                  (party.condition === 'ready' &&
                    party.patienceDays < party.maxPatienceDays)) && (
                  <div className="flex flex-wrap justify-end gap-2 border-t border-[#2E241C] pt-2">
                    {party.condition === 'injured' && (
                      <button
                        type="button"
                        disabled={gold < healCost}
                        onClick={() => onHealInjury(party.id)}
                        className="inline-flex min-h-[40px] items-center gap-1.5 rounded-md border border-emerald-700/60 bg-emerald-950/35 px-3 text-xs font-semibold text-emerald-200 hover:bg-emerald-900/50 disabled:cursor-not-allowed disabled:opacity-45 whitespace-nowrap shrink-0"
                      >
                        <HeartPulse size={13} aria-hidden="true" />
                        <span>治療薬（-1日 · {healCost}G）</span>
                      </button>
                    )}
                    {party.condition === 'ready' &&
                      party.patienceDays < party.maxPatienceDays && (
                        <button
                          type="button"
                          disabled={gold < supportCost}
                          onClick={() => onSupportPatience(party.id)}
                          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-md border border-[#4A3B2F] bg-[#251D17] px-3 text-xs font-semibold text-[#E5D7C6] hover:border-amber-500/60 disabled:cursor-not-allowed disabled:opacity-45 whitespace-nowrap shrink-0"
                        >
                          <Coins size={13} aria-hidden="true" />
                          <span>生活援助 +2日（{supportCost}G）</span>
                        </button>
                      )}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className="shrink-0 border-t border-[#3A2E24] bg-[#1B1511] px-4 pt-3 pb-[max(0.875rem,env(safe-area-inset-bottom))] sm:px-6 sm:py-4">
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenScout();
            }}
            className={`flex min-h-[46px] w-full items-center justify-between gap-2 rounded-lg border px-4 text-xs font-semibold transition-colors ${
              freeTickets > 0
                ? 'border-emerald-600/60 bg-emerald-950/30 text-emerald-200 hover:bg-emerald-900/40'
                : 'border-amber-700/50 bg-[#271F18] text-amber-200 hover:bg-[#32271E]'
            }`}
          >
            <span className="inline-flex items-center gap-2">
              {freeTickets > 0 ? (
                <Ticket size={15} className="text-emerald-300" aria-hidden="true" />
              ) : (
                <UserPlus size={15} aria-hidden="true" />
              )}
              <span>新たな冒険者パーティーを呼ぶ（4択）</span>
            </span>
            <span className="font-mono-tabular">
              {freeTickets > 0 ? `無料招待 ${freeTickets}回` : `評判 ${reputation} 相応`}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}

interface ReputationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSwitchTab: (tab: SubModalKey) => void;
  reputation: number;
  threat: number;
  townLevel: number;
  highestTownLevel?: number;
  freeTickets: number;
  parties: AdventurerParty[];
  onOpenScout: () => void;
  onOpenPartyDetail: (partyId: string) => void;
}

export function ReputationModal({
  isOpen,
  onClose,
  onSwitchTab,
  reputation,
  threat,
  townLevel,
  highestTownLevel,
  freeTickets,
  parties,
  onOpenScout,
  onOpenPartyDetail,
}: ReputationModalProps) {
  if (!isOpen) return null;

  const effectivePenaltyLevel = Math.max(townLevel, highestTownLevel ?? townLevel);
  const repRank = getReputationRank(reputation);
  const threatStage = getThreatStage(threat, effectivePenaltyLevel);
  const repPenaltyGold = getReputationPenaltyGold(reputation, effectivePenaltyLevel);

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center overscroll-contain bg-black/80 p-0 backdrop-blur-xs sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="reputation-modal-title"
    >
      <div className="flex h-dvh w-full max-w-2xl flex-col overflow-hidden bg-[#211A15] text-[#F5EFE6] shadow-2xl sm:h-auto sm:max-h-[90dvh] sm:rounded-xl sm:border sm:border-[#4A3B2F]">
        <div className="flex shrink-0 items-center justify-between gap-3 border-b border-[#3A2E24] px-4 py-3 sm:px-6 sm:py-4">
          <div className="flex min-w-0 items-center gap-2.5">
            <Award size={19} className="shrink-0 text-amber-400" aria-hidden="true" />
            <h2 id="reputation-modal-title" className="truncate font-display text-lg font-bold sm:text-xl">
              ギルドの評判と治安状況
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#4A3B2F] px-3 text-xs font-medium text-[#E5D7C6] transition-colors hover:bg-[#31261E] sm:h-10 sm:text-sm whitespace-nowrap shrink-0"
          >
            <X size={15} aria-hidden="true" />
            <span>閉じる</span>
          </button>
        </div>

        <SubModalTabs active="reputation" onSwitch={onSwitchTab} townLevel={townLevel} />

        <div className="flex-1 space-y-4 overflow-y-auto overscroll-contain p-4 desk-scroll sm:p-6">
          <div className="grid grid-cols-2 divide-x divide-[#2E241C] rounded-lg border border-[#3A2E24] bg-[#19130F] p-4">
            <div className="pr-3">
              <p className="text-xs text-[#9E8C77]">現在のギルド評判</p>
              <p className={`mt-1 font-mono-tabular text-2xl font-bold ${repRank.colorClass}`}>
                {reputation}
              </p>
              <p className={`text-xs font-semibold ${repRank.colorClass}`}>
                {repRank.label}
              </p>
            </div>
            <div className="pl-3">
              <p className="text-xs text-[#9E8C77]">地域の脅威度</p>
              <p className={`mt-1 font-mono-tabular text-2xl font-bold ${threatStage.colorClass}`}>
                {threat}%
              </p>
              <p className={`text-xs font-semibold ${threatStage.colorClass}`}>
                {threatStage.label}
              </p>
            </div>
          </div>

          {(threat >= 50 || threatStage.dailyUpkeepGold > 0 || repPenaltyGold > 0) && (
            <div className="flex items-start gap-2 rounded-lg border border-orange-700/50 bg-orange-950/25 p-3 text-xs text-orange-200">
              <ShieldAlert size={15} className="mt-0.5 shrink-0 text-orange-300" aria-hidden="true" />
              <div className="space-y-1">
                {threatStage.dailyRepPenalty > 0 && (
                  <p>
                    現在の脅威度（{threat}%）により、毎晩評判 -{threatStage.dailyRepPenalty}
                    {threatStage.goldDeductionRate > 0
                      ? ` · 収入控除 ${Math.round(threatStage.goldDeductionRate * 100)}%`
                      : ''}
                    {threatStage.dailyUpkeepGold > 0
                      ? ` · 警備負担 ${threatStage.dailyUpkeepGold}G/日`
                      : ''}
                    が発生します。
                  </p>
                )}
                {repPenaltyGold > 0 && (
                  <p className="text-rose-200">
                    低評判（{reputation}）により、毎晩の信用保証・違約金として {repPenaltyGold}G が徴収されます。支払不能になるとギルドは破産します。
                  </p>
                )}
                {effectivePenaltyLevel > townLevel && (
                  <p className="text-amber-200/90">
                    ※ 過去に街Lv.{effectivePenaltyLevel}へ到達した規模に基づき、維持負担はLv.{effectivePenaltyLevel}基準で継続算定されています。
                  </p>
                )}
              </div>
            </div>
          )}

          <div className="rounded-lg border border-[#3A2E24] bg-[#19130F] p-3.5 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-semibold text-[#E8DBC9]">
                在籍パーティーの要求評判チェック
              </p>
              <button
                type="button"
                onClick={() => onSwitchTab('party')}
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-300 hover:underline"
              >
                <span>パーティー一覧へ</span>
                <ChevronRight size={12} aria-hidden="true" />
              </button>
            </div>
            <ul className="space-y-1.5 text-xs">
              {parties.map((party) => {
                const short = reputation < party.requiredReputation;
                return (
                  <li key={party.id}>
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onOpenPartyDetail(party.id);
                      }}
                      className="flex w-full items-center justify-between gap-2 rounded-md border border-[#2D231B] bg-[#15100C] px-3 py-2 text-left transition-colors hover:border-amber-500/50"
                    >
                      <span className="truncate text-[#E5D7C6]">
                        {party.name}（Lv.{party.level}）
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 font-mono-tabular font-semibold shrink-0 ${
                          short ? 'text-orange-300' : 'text-emerald-300'
                        }`}
                      >
                        {short && <AlertTriangle size={12} aria-hidden="true" />}
                        <span>
                          要求 {party.requiredReputation} · {short ? '離脱恐れ' : '満足'}
                        </span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="rounded-lg border border-[#3A2E24] bg-[#19130F] p-3.5 space-y-2 text-xs text-[#CFC0AE]">
            <p className="inline-flex items-center gap-1.5 font-semibold text-amber-300">
              <Compass size={14} aria-hidden="true" />
              <span>評判が変動する主な要因</span>
            </p>
            <p>・上昇：適正〜格上の依頼を達成、街の厄介ごとを解決</p>
            <p>・低下：任務失敗や全滅、1組も派遣せず終了、高脅威状態、手切れ金なしの契約解除</p>
            <p>・効果：評判が高いほど4択募集で高レベルの精鋭部隊が候補に現れます。</p>
          </div>
        </div>

        <div className="shrink-0 border-t border-[#3A2E24] bg-[#1B1511] px-4 pt-3 pb-[max(0.875rem,env(safe-area-inset-bottom))] sm:px-6 sm:py-4">
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenScout();
            }}
            className={`flex min-h-[46px] w-full items-center justify-between gap-2 rounded-lg border px-4 text-xs font-semibold transition-colors ${
              freeTickets > 0
                ? 'border-emerald-600/60 bg-emerald-950/30 text-emerald-200 hover:bg-emerald-900/40'
                : 'border-amber-700/50 bg-[#271F18] text-amber-200 hover:bg-[#32271E]'
            }`}
          >
            <span className="inline-flex items-center gap-2">
              {freeTickets > 0 ? (
                <Ticket size={15} className="text-emerald-300" aria-hidden="true" />
              ) : (
                <UserPlus size={15} aria-hidden="true" />
              )}
              <span>現在の評判で候補を見る（4択募集へ）</span>
            </span>
            <span className="font-mono-tabular">
              {freeTickets > 0 ? `無料招待 ${freeTickets}回` : `評判 ${reputation}`}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
