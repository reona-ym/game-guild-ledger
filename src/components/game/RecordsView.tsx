import {
  AlertTriangle,
  Award,
  BookOpen,
  ChevronRight,
  Compass,
  ScrollText,
  ShieldAlert,
  Ticket,
  UserPlus,
} from 'lucide-react';
import { MAX_QUESTS_PER_PARTY } from '../../data/guildData';
import { getSatisfactionMeta } from '../../data/sevenAxesData';
import { AdventurerParty, ChronicleEntry, Quest } from '../../types/game';
import {
  evaluateSynthesizedQuests,
  getReputationPenaltyGold,
  getReputationRank,
  getThreatStage,
} from '../../utils/gameLogic';
import { GameButton } from './GameButton';
import { InfoHint, Panel } from './Panel';

interface RecordsViewProps {
  day: number;
  reputation: number;
  threat: number;
  townLevel: number;
  highestTownLevel: number;
  parties: AdventurerParty[];
  partyAssignments: Record<string, Quest[]>;
  chronicle: ChronicleEntry[];
  freeTickets: number;
  onOpenPartyDetail: (partyId: string) => void;
  onOpenScout: () => void;
  onOpenHelp: () => void;
  className?: string;
}

export function RecordsView({
  day,
  reputation,
  threat,
  townLevel,
  highestTownLevel,
  parties,
  partyAssignments,
  chronicle,
  freeTickets,
  onOpenPartyDetail,
  onOpenScout,
  onOpenHelp,
  className = '',
}: RecordsViewProps) {
  const effectivePenaltyLevel = Math.max(townLevel, highestTownLevel);
  const repRank = getReputationRank(reputation);
  const threatStage = getThreatStage(threat, effectivePenaltyLevel);
  const repPenaltyGold = getReputationPenaltyGold(reputation, effectivePenaltyLevel);
  const assignedEntries = parties
    .map((party) => ({ party, quests: partyAssignments[party.id] ?? [] }))
    .filter((entry) => entry.quests.length > 0);
  const hasPenalty =
    threat >= 50 || threatStage.dailyUpkeepGold > 0 || repPenaltyGold > 0;

  return (
    <div className={`space-y-3 ${className}`}>
      <Panel
        title={`評判と治安 · 第${day}週`}
        icon={<Award size={15} className="text-amber-400" aria-hidden="true" />}
        actions={<InfoHint onOpenHelp={onOpenHelp} label="詳細" />}
      >
        <div className="grid grid-cols-2 divide-x divide-[#2e241c]">
          <div className="pr-3">
            <p className="text-[10px] text-[#9e8c77]">ギルド評判</p>
            <p className={`font-mono-tabular text-2xl font-bold ${repRank.colorClass}`}>
              {reputation}
            </p>
            <p className={`text-[11px] font-semibold ${repRank.colorClass}`}>
              {repRank.label}
            </p>
          </div>
          <div className="pl-3">
            <p className="text-[10px] text-[#9e8c77]">地域の脅威度</p>
            <p className={`font-mono-tabular text-2xl font-bold ${threatStage.colorClass}`}>
              {threat}%
            </p>
            <p className={`text-[11px] font-semibold ${threatStage.colorClass}`}>
              {threatStage.label}
            </p>
          </div>
        </div>

        {hasPenalty && (
          <div className="mt-3 flex items-start gap-2 rounded-lg border border-orange-700/50 bg-orange-950/25 p-2.5 text-[11px] text-orange-200">
            <ShieldAlert
              size={14}
              className="mt-0.5 shrink-0 text-orange-300"
              aria-hidden="true"
            />
            <div className="space-y-0.5">
              {threatStage.dailyRepPenalty > 0 && (
                <p>
                  脅威 {threat}%：毎週末 評判 -{threatStage.dailyRepPenalty}
                  {threatStage.dailyUpkeepGold > 0
                    ? ` · 警備 ${threatStage.dailyUpkeepGold}G/週`
                    : ''}
                </p>
              )}
              {repPenaltyGold > 0 && (
                <p className="text-rose-200">
                  低評判：毎週末 {repPenaltyGold}G 徴収（支払不能で破産）
                </p>
              )}
              {effectivePenaltyLevel > townLevel && (
                <p className="text-amber-200/90">
                  ※ 維持負担は最高到達 Lv.{effectivePenaltyLevel} 基準
                </p>
              )}
              <InfoHint
                onOpenHelp={onOpenHelp}
                label="罰則の詳細"
                className="mt-0.5"
              />
            </div>
          </div>
        )}
      </Panel>

      <Panel
        title="要求評判チェック"
        icon={<Compass size={15} className="text-amber-400" aria-hidden="true" />}
      >
        <ul className="space-y-1.5 text-xs">
          {parties.map((party) => {
            const short = reputation < party.requiredReputation;
            const satMeta = getSatisfactionMeta(party.satisfaction ?? 70);
            const satRisk = satMeta.departureChancePct > 0;
            const hasRisk = short || satRisk;
            return (
              <li key={party.id}>
                <button
                  type="button"
                  onClick={() => onOpenPartyDetail(party.id)}
                  className="flex w-full items-center justify-between gap-2 min-h-[44px] rounded-md border border-[#2d231b] bg-[#15100c] px-3 py-2 text-left transition-colors hover:border-amber-500/50"
                >
                  <span className="truncate text-[#e5d7c6]">
                    {party.name}（Lv.{party.level}）
                  </span>
                  <span
                    className={`inline-flex shrink-0 items-center gap-1 font-mono-tabular font-semibold ${
                      satMeta.tone === 'danger'
                        ? 'text-rose-400'
                        : hasRisk
                          ? 'text-orange-300'
                          : 'text-emerald-300'
                    }`}
                  >
                    {hasRisk && <AlertTriangle size={11} aria-hidden="true" />}
                    <span>
                      評判 {party.requiredReputation} · 満足 {party.satisfaction ?? 70}
                      {satRisk
                        ? `（離脱${satMeta.departureChancePct}%）`
                        : short
                          ? '（評判不足）'
                          : ''}
                    </span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </Panel>

      <Panel
        title="今週の派遣予定"
        icon={<ScrollText size={15} className="text-amber-400" aria-hidden="true" />}
      >
        {assignedEntries.length === 0 ? (
          <p className="text-xs text-[#9e8c77]">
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
                    onClick={() => onOpenPartyDetail(party.id)}
                    className="flex w-full flex-wrap items-center justify-between gap-2 min-h-[44px] rounded-md border border-[#2d231b] bg-[#15100c] px-3 py-2 text-left text-xs transition-colors hover:border-amber-500/50"
                  >
                    <span className="font-medium text-ink">
                      {party.name}（{quests.length}/{MAX_QUESTS_PER_PARTY}枚）
                    </span>
                    <span className="font-mono-tabular text-amber-300">
                      ★{evalResult.combinedDifficulty} · {evalResult.totalDays}週 · 成功
                      {evalResult.successRate}%
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </Panel>

      <Panel
        title="ギルド日誌"
        icon={<ScrollText size={15} className="text-amber-400" aria-hidden="true" />}
      >
        {chronicle.length === 0 ? (
          <p className="text-xs text-[#9e8c77]">まだ記録はありません。</p>
        ) : (
          <ul className="space-y-2 text-xs">
            {chronicle.slice(0, 10).map((entry, idx) => (
              <li
                key={`${entry.day}-${idx}`}
                className="border-b border-[#2d231b] pb-1.5 last:border-none last:pb-0"
              >
                <span className="font-mono-tabular text-[10px] text-[#9e8c77]">
                  第{entry.day}週 ·{' '}
                </span>
                <span className="text-[#e5d8c7]">{entry.message}</span>
              </li>
            ))}
          </ul>
        )}
      </Panel>

      <div className="flex flex-col gap-2">
        <GameButton
          variant="secondary"
          fullWidth
          onClick={onOpenScout}
          className={
            freeTickets > 0
              ? '!border-emerald-600/60 !bg-emerald-950/30 !text-emerald-200 hover:!bg-emerald-900/40'
              : ''
          }
        >
          {freeTickets > 0 ? (
            <Ticket size={14} className="text-emerald-300" aria-hidden="true" />
          ) : (
            <UserPlus size={14} aria-hidden="true" />
          )}
          <span>評判に応じた候補を見る（4択募集）</span>
          <ChevronRight size={13} className="ml-auto" aria-hidden="true" />
        </GameButton>
        <GameButton variant="secondary" fullWidth onClick={onOpenHelp}>
          <BookOpen size={14} aria-hidden="true" />
          <span>受付業務の手引き</span>
        </GameButton>
      </div>
    </div>
  );
}
