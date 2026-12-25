import { HeartPulse, Info, Ticket, UserPlus, Users } from 'lucide-react';
import { getPartyEquipmentBonus } from '../../data/equipmentData';
import {
  getMaxLevelForParty,
  MAX_QUESTS_PER_PARTY,
} from '../../data/guildData';
import {
  OVERWORK_FATIGUE_THRESHOLD,
  SURVEY_REGION_META,
  getPartyConditionModifiers,
} from '../../data/sevenAxesData';
import {
  ARCHETYPE_META,
  getHealthStatusLabel,
  inferPartyArchetype,
} from '../../data/archetypeData';
import {
  AdventurerParty,
  ChronicleEntry,
  FactionStanding,
  GuildFacilities,
  Quest,
  SurveyRegionId,
} from '../../types/game';
import {
  evaluateSiegeWeek,
  evaluateSynthesizedQuests,
  isSiegeQuest,
} from '../../utils/gameLogic';
import { ElementSymbol, PartyEmblem } from '../AttributeIcon';
import { GameButton } from './GameButton';
import { Panel } from './Panel';

interface PartyPanelProps {
  parties: AdventurerParty[];
  partyAssignments: Record<string, Quest[]>;
  surveyAssignments?: Record<string, SurveyRegionId>;
  partyCap: number;
  reputation: number;
  townLevel: number;
  gold: number;
  freeTickets: number;
  heroCandidateRemainingWeeks?: number;
  chronicle?: ChronicleEntry[];
  healCost: number;
  bossAssaultCommitted?: boolean;
  factions?: FactionStanding;
  facilities?: GuildFacilities;
  onOpenDetail: (partyId: string) => void;
  onHealInjury: (partyId: string) => void;
  onOpenScout: () => void;
  onOpenRecords: () => void;
  onOpenFacilities?: () => void;
  canUpgradeFatigueFacility?: boolean;
  embedded?: boolean;
}

export function PartyPanel({
  parties,
  partyAssignments,
  surveyAssignments = {},
  partyCap,
  reputation,
  townLevel,
  gold,
  freeTickets,
  heroCandidateRemainingWeeks = 0,
  chronicle,
  healCost,
  bossAssaultCommitted = false,
  factions,
  facilities,
  onOpenDetail,
  onHealInjury,
  onOpenScout,
  onOpenRecords,
  onOpenFacilities,
  canUpgradeFatigueFacility = false,
  embedded = false,
}: PartyPanelProps) {
  const content = (
    <>
      {parties.map((party) => {
        const maxPartyLv = getMaxLevelForParty(Boolean(party.isHeroParty));
        const isAtMaxLv = party.level >= maxPartyLv;
        const expPct = isAtMaxLv
          ? 100
          : Math.min(100, Math.round((party.exp / party.nextExp) * 100));
        const repShort = reputation < party.requiredReputation;
        const assigned = partyAssignments[party.id] ?? [];
        const siegeQuest = assigned.find((q) => isSiegeQuest(q)) ?? null;
        const siegeEval = siegeQuest
          ? evaluateSiegeWeek(party, siegeQuest, { factions, facilities })
          : null;
        const bundleEval =
          assigned.length > 0 && !siegeQuest
            ? evaluateSynthesizedQuests(assigned, party, { factions, facilities })
            : null;
        const isInjured = party.condition === 'injured';
        const isOnMission = party.condition === 'on_mission';
        const isBossQueued = bossAssaultCommitted && party.condition === 'ready';
        const surveyRegionId =
          party.condition === 'ready' && !isBossQueued && assigned.length === 0
            ? surveyAssignments[party.id]
            : undefined;
        const gearBonus = getPartyEquipmentBonus(party);
        const condMods = getPartyConditionModifiers(party);
        const archMeta = ARCHETYPE_META[inferPartyArchetype(party)];
        const healthStatus = getHealthStatusLabel(
          party.condition,
          condMods.fatigue,
          party.recoveryDays
        );

        return (
          <div
            key={party.id}
            className={`rounded-lg border p-2.5 ${
              isInjured
                ? 'border-rose-500/40 bg-[#201414]'
                : isOnMission
                  ? 'border-sky-700/40 bg-[#141a20]'
                  : isBossQueued
                    ? 'border-red-500/60 bg-[#271414]'
                    : assigned.length > 0
                      ? 'border-amber-500/45 bg-[#221a14]'
                      : surveyRegionId
                        ? 'border-emerald-600/45 bg-[#141f18]'
                        : 'border-[#332820] bg-[#19130f]'
            }`}
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex min-w-0 items-center gap-2">
                <PartyEmblem element={party.element} size={32} />
                <div className="min-w-0">
                  <div className="flex items-center gap-1">
                    <p className="truncate text-xs font-bold text-ink">
                      {party.name}
                    </p>
                    {party.isHeroParty && (
                      <span className="shrink-0 rounded border border-amber-400/50 bg-amber-500/15 px-1 py-px text-[9px] font-bold text-amber-200">
                        勇者
                      </span>
                    )}
                  </div>
                  <div className="mt-0.5 flex flex-wrap items-center gap-1 text-[10px] text-[#c2b29f]">
                    <span className="font-mono-tabular font-bold text-amber-300">
                      Lv.{party.level}/{maxPartyLv}
                    </span>
                    <ElementSymbol element={party.element} size={11} showLabel={false} />
                    <span
                      className={`rounded border px-1 py-px text-[9px] font-semibold leading-none ${archMeta.badgeClass}`}
                      title={`${archMeta.label}: ${archMeta.strengthNote}`}
                    >
                      {archMeta.shortLabel}
                    </span>
                    <span className="font-mono-tabular">{party.memberCount}名</span>
                    {gearBonus.successBonusPct > 0 && (
                      <span className="font-mono-tabular text-emerald-300">
                        · 装備+{gearBonus.successBonusPct}%
                      </span>
                    )}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onOpenDetail(party.id)}
                aria-label={`${party.name}の詳細を開く`}
                className="inline-flex min-h-[44px] shrink-0 items-center gap-0.5 rounded border border-line-strong px-2.5 text-[10px] font-medium text-[#e5d7c6] hover:border-amber-500/60 hover:text-amber-200"
              >
                <Info size={11} aria-hidden="true" />
                <span>詳細</span>
              </button>
            </div>

            <div className="mt-1.5 flex flex-wrap items-center justify-between gap-x-2 gap-y-0.5 text-[10px]">
              <button
                type="button"
                onClick={onOpenRecords}
                className={`inline-flex items-center gap-0.5 font-mono-tabular underline-offset-2 hover:underline ${
                  repShort ? 'font-semibold text-orange-300' : 'text-ink-muted'
                }`}
              >
                要求評判 {party.requiredReputation}
                {repShort ? '（不足）' : ''}
              </button>
              <span
                className={`font-mono-tabular ${
                  isOnMission
                    ? 'text-sky-300'
                    : isInjured
                      ? 'text-rose-300'
                      : surveyRegionId
                        ? 'text-emerald-300'
                        : 'text-[#d8cbb9]'
                }`}
              >
                {isOnMission && party.activeMission
                  ? `遠征中 あと${party.activeMission.daysRemaining}週`
                  : isInjured
                    ? healthStatus.label
                    : surveyRegionId
                      ? `開拓: ${SURVEY_REGION_META[surveyRegionId].name}`
                      : `待機 · ${healthStatus.label}`}
              </span>
            </div>

            <div className="mt-1 flex flex-wrap items-center justify-between gap-x-2 gap-y-0.5 font-mono-tabular text-[10px] text-[#bba993]">
              <span
                className={
                  condMods.fatigue >= OVERWORK_FATIGUE_THRESHOLD
                    ? 'font-bold text-rose-400'
                    : condMods.fatigue >= 60
                      ? 'font-semibold text-orange-300'
                      : ''
                }
              >
                疲労 {condMods.fatigue}%
              </span>
              <span>機嫌:{condMods.moraleStatusLabel}</span>
              <span>絆 {condMods.bondLevel}</span>
              <span
                className={
                  condMods.satisfactionTone === 'danger'
                    ? 'font-bold text-rose-400'
                    : condMods.satisfactionTone === 'warn'
                      ? 'font-semibold text-orange-300'
                      : condMods.satisfactionTone === 'high'
                        ? 'text-emerald-300'
                        : ''
                }
              >
                満足 {condMods.satisfaction}
                {condMods.departureChancePct > 0
                  ? `(${condMods.departureChancePct}%)`
                  : ''}
              </span>
            </div>

            <div className="mt-1 flex flex-wrap items-center justify-between gap-x-2 gap-y-0.5 border-t border-[#2d231b] pt-1 font-mono-tabular text-[10px]">
              <span className="text-amber-200">
                財布 {party.purseGold ?? 0}G
              </span>
              {(party.debt ?? 0) > 0 ? (
                <span className="font-bold text-rose-300">
                  借金 {party.debt}G ·{' '}
                  {isOnMission
                    ? '帰還まで猶予'
                    : (party.debtGraceWeeks ?? 0) > 0
                      ? `猶予${party.debtGraceWeeks}週`
                      : party.level <= 1
                        ? '返済待ち'
                        : '次週解散危機'}
                </span>
              ) : party.innCoveredThisWeek ? (
                <span className="font-semibold text-emerald-300">
                  今週の宿代立替済
                </span>
              ) : (
                <span className="text-[#8f7e6c]">借金なし</span>
              )}
              {(party.underTierStreak ?? 0) >= 1 && (
                <span className="text-orange-300">
                  格下連続×{party.underTierStreak}
                </span>
              )}
              {party.npcBlockedQuestFaction && (
                <span className="font-semibold text-violet-300">
                  禁足令あり
                </span>
              )}
              {(party.npcBonusPowerPct ?? 0) > 0 && (
                <span className="text-sky-300">
                  掛売補正+{party.npcBonusPowerPct}%
                </span>
              )}
            </div>

            {condMods.fatigue >= OVERWORK_FATIGUE_THRESHOLD &&
              canUpgradeFatigueFacility &&
              onOpenFacilities && (
                <div className="mt-1 flex justify-end">
                  <button
                    type="button"
                    onClick={onOpenFacilities}
                    className="inline-flex min-h-[26px] items-center gap-1 rounded border border-rose-500/55 bg-rose-950/45 px-2 text-[10px] font-semibold text-rose-200 hover:bg-rose-900/55"
                  >
                    <span>過労 · 施設を強化 →</span>
                  </button>
                </div>
              )}

            <div className="mt-1 flex items-center gap-1.5">
              <div className="h-1 flex-1 overflow-hidden rounded-sm bg-[#120d0a]">
                <div
                  className="h-full bg-amber-500/85"
                  style={{ width: `${expPct}%` }}
                />
              </div>
              <span className="font-mono-tabular text-[9px] text-[#a89681]">
                {isAtMaxLv ? 'MAX' : `${party.exp}/${party.nextExp}`}
              </span>
            </div>

            {isBossQueued ? (
              <p className="mt-1 font-mono-tabular text-[10px] font-semibold text-red-300">
                ボス総力戦 参戦予定（1週決戦）
              </p>
            ) : siegeQuest && siegeEval ? (
              <p className="mt-1 font-mono-tabular text-[10px] text-amber-200">
                攻略 ★{siegeQuest.difficulty} · 進捗 {siegeEval.progressBefore}% · 残り
                {siegeEval.weeksRemaining}週 · 今週+{siegeEval.progressGain}%
              </p>
            ) : (
              assigned.length > 0 &&
              bundleEval && (
                <p className="mt-1 font-mono-tabular text-[10px] text-amber-200">
                  割当 {assigned.length}/{MAX_QUESTS_PER_PARTY} · ★
                  {bundleEval.combinedDifficulty} · {bundleEval.totalDays}週 · 成功
                  {bundleEval.successRate}%
                </p>
              )
            )}

            {isInjured && (
              <div className="mt-1.5 flex justify-end border-t border-[#2e241c] pt-1.5">
                <GameButton
                  size="md"
                  variant="secondary"
                  disabled={gold < healCost}
                  onClick={() => onHealInjury(party.id)}
                  className="!border-emerald-700/60 !bg-emerald-950/35 !text-emerald-200 hover:!bg-emerald-900/50"
                >
                  <HeartPulse size={11} aria-hidden="true" />
                  <span>治療薬 -1週（{healCost}G）</span>
                </GameButton>
              </div>
            )}
          </div>
        );
      })}

      <GameButton
        size="md"
        fullWidth
        variant="secondary"
        onClick={onOpenScout}
        className={
          heroCandidateRemainingWeeks > 0
            ? '!border-amber-500/65 !bg-amber-950/35 !text-amber-100 hover:!bg-amber-900/45'
            : freeTickets > 0
              ? '!border-emerald-600/60 !bg-emerald-950/30 !text-emerald-200 hover:!bg-emerald-900/40'
              : ''
        }
      >
        {freeTickets > 0 && heroCandidateRemainingWeeks === 0 ? (
          <Ticket size={14} className="text-emerald-300" aria-hidden="true" />
        ) : (
          <UserPlus
            size={14}
            className={heroCandidateRemainingWeeks > 0 ? 'text-amber-300' : ''}
            aria-hidden="true"
          />
        )}
        <span>
          {heroCandidateRemainingWeeks > 0
            ? '新たな部隊を招集（勇者候補あり）'
            : '新たな部隊を招集（4択）'}
        </span>
        <span className="ml-auto font-mono-tabular text-[10px]">
          {heroCandidateRemainingWeeks > 0
            ? `残${heroCandidateRemainingWeeks}週`
            : freeTickets > 0
              ? `無料 ${freeTickets}回`
              : `評判 ${reputation}`}
        </span>
      </GameButton>

      {chronicle && chronicle.length > 0 && (
        <div className="rounded-lg border border-[#332820] bg-[#19130f] p-2">
          <div className="flex items-center justify-between gap-2">
            <p className="text-[10px] font-semibold text-[#d8cbb9]">直近の日誌</p>
            <button
              type="button"
              onClick={onOpenRecords}
              className="text-[10px] font-semibold text-amber-300 hover:underline"
            >
              記録を開く
            </button>
          </div>
          <ul className="mt-1 space-y-1">
            {chronicle.slice(0, 3).map((entry, idx) => (
              <li
                key={`${entry.day}-${idx}`}
                className="truncate text-[10px] text-ink-muted"
              >
                <span className="font-mono-tabular">第{entry.day}週</span> ·{' '}
                {entry.message}
              </li>
            ))}
          </ul>
        </div>
      )}

      <p className="px-0.5 text-[10px] leading-snug text-[#8e7d6a]">
        {townLevel >= 2
          ? '空き枠と評判に応じて候補が変わります。'
          : '街Lv.2で契約枠が拡張されます。'}
      </p>
    </>
  );

  if (embedded) {
    return <div className="space-y-2">{content}</div>;
  }

  return (
    <Panel
      title="契約部隊"
      icon={<Users size={15} className="text-amber-400" aria-hidden="true" />}
      actions={
        <span className="font-mono-tabular text-[11px] font-semibold text-ink-muted">
          {parties.length}/{partyCap}組
        </span>
      }
      bodyClassName="space-y-2 p-2.5"
    >
      {content}
    </Panel>
  );
}
