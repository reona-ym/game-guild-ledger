import {
  AlertTriangle,
  CalendarDays,
  Compass,
  Crown,
  Flag,
  Flame,
  Repeat,
  ScrollText,
  Shield,
  Swords,
  Users,
} from 'lucide-react';
import { EQUIPMENT_SLOT_META } from '../data/equipmentData';
import {
  DEV_SECTOR_LABELS,
  DEVELOPMENT_SECTOR_META,
  ELEMENT_INFO,
  QUEST_CATEGORY_DEVELOPMENT_SECTORS,
  QUEST_CATEGORY_META,
} from '../data/guildData';
import {
  FACTION_META,
  getQuestFaction,
  getQuestFatigueCost,
} from '../data/sevenAxesData';
import {
  PENALTY_BONUS_GOLD_PCT,
  QUEST_SUPPORT_META,
  getQuestSupports,
  hasActivePenaltyContract,
  isQuestPenaltyWaived,
} from '../data/npcCardData';
import {
  ARCHETYPE_META,
  inferQuestArchetype,
} from '../data/archetypeData';
import {
  AdventurerParty,
  FactionStanding,
  GuildFacilities,
  Quest,
  SurveyRegionState,
} from '../types/game';
import {
  SIEGE_FAIL_DEVELOPMENT_LOSS,
  SIEGE_FAIL_REP_PENALTY,
  SIEGE_FAIL_THREAT_ADD,
  SIEGE_IDLE_PROGRESS_LOSS,
  SIEGE_IDLE_THREAT,
  SIEGE_MOMENTUM_PENALTY_PER_WEEK,
  SIEGE_PROGRESS_MULT,
  SIEGE_WEEKLY_THREAT_BY_DIFFICULTY,
  getSiegeDeadlineWeeks,
} from '../data/balance';
import {
  evaluateBossAssault,
  getBossRaidDamageForQuest,
  getSiegeRemainingWeeks,
  isSiegeQuest,
} from '../utils/gameLogic';
import { DifficultyStars, ElementSymbol } from './AttributeIcon';
import { SheetFrame } from './game/SheetFrame';

interface QuestDetailModalProps {
  quest: Quest | null;
  isOpen: boolean;
  parties?: AdventurerParty[];
  townLevel?: number;
  facilities?: GuildFacilities;
  factions?: FactionStanding;
  surveyRegions?: SurveyRegionState[];
  bossAssaultCommitted?: boolean;
  onToggleBossAssault?: () => void;
  onOpenAssign: () => void;
  onClose: () => void;
}

export function QuestDetailModal({
  quest,
  isOpen,
  parties = [],
  townLevel = 1,
  facilities,
  factions,
  surveyRegions,
  bossAssaultCommitted = false,
  onToggleBossAssault,
  onOpenAssign,
  onClose,
}: QuestDetailModalProps) {
  if (!isOpen || !quest) return null;
  const bossAssessment =
    quest.isBoss && parties.length > 0
      ? evaluateBossAssault(parties, quest, townLevel, {
          facilities,
          factions,
          surveyRegions,
        })
      : null;
  const siege = isSiegeQuest(quest);
  const siegeProgress = Math.max(
    0,
    Math.min(100, Math.round(quest.siegeProgress ?? 0))
  );
  const siegeElapsed = Math.max(0, Math.floor(quest.siegeWeeksElapsed ?? 0));
  const siegeRemaining = getSiegeRemainingWeeks(quest);
  const siegeDeadline =
    quest.siegeDeadlineWeeks ?? getSiegeDeadlineWeeks(quest.difficulty);
  const siegeBand: 4 | 5 = quest.difficulty >= 5 ? 5 : 4;
  const siegeWeeklyThreat = SIEGE_WEEKLY_THREAT_BY_DIFFICULTY[siegeBand];

  return (
    <SheetFrame
      open
      onClose={onClose}
      size="lg"
      title="依頼書の詳細"
      titleId="quest-detail-modal-title"
      icon={<ScrollText size={19} className="shrink-0 text-amber-400" aria-hidden="true" />}
    >
      <div className="p-3.5 sm:p-5">
        <div className="parchment-sheet rounded-xl border border-[#C6B193] p-4 shadow-lg sm:p-6">
            <div className="space-y-3 sm:space-y-4">
              {quest.isBoss && (() => {
                const raid = getBossRaidDamageForQuest(quest);
                return (
                  <div className="space-y-1.5 rounded-md border border-red-700/60 bg-red-900/15 px-3 py-2 text-xs font-semibold text-red-950">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5">
                        <Swords size={14} className="text-red-700" aria-hidden="true" />
                        <span>
                          【1週総力決戦】{quest.scenarioStepLabel ?? '討伐目標（ボス）'}
                          {quest.bossTargetLevel ? ` · 推奨Lv.${quest.bossTargetLevel}` : ''}
                        </span>
                      </span>
                      <span className="font-mono-tabular font-normal text-red-950">
                        {raid.isApproaching
                          ? `接近中（第1週）· 今週放置で脅威+${raid.threatAdded}%／翌週から発展-${raid.tomorrowDamage}の襲撃`
                          : `襲撃中（${raid.raidDays}週目 · ${raid.multiplier}倍）· 放置・失敗で街発展-${raid.damage}＆脅威+${raid.threatAdded}%`}
                      </span>
                    </div>
                    {bossAssessment && (
                      <p className="text-[11px] font-normal text-red-950/90">
                        現在の参戦可能部隊: <strong>{bossAssessment.readyCount}/{bossAssessment.expectedFullCount}組</strong>
                        {' · '}
                        推定討伐率: <strong>{bossAssessment.successRate}%</strong>（{bossAssessment.tierLabel}）
                        {(bossAssessment.requiredGearPower ?? 0) > 0 && (
                          <>
                            {' · '}
                            装備戦力: <strong>{bossAssessment.avgGearPower ?? 0}/{bossAssessment.requiredGearPower}</strong>
                            {(bossAssessment.gearShortfallPenaltyPct ?? 0) > 0
                              ? `（不足 -${bossAssessment.gearShortfallPenaltyPct}%）`
                              : '（達成）'}
                          </>
                        )}
                      </p>
                    )}
                  </div>
                );
              })()}

              {quest.isScenario && !quest.isBoss && (
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-emerald-700/50 bg-emerald-900/10 px-3 py-2 text-xs font-semibold text-emerald-950">
                  <span className="inline-flex items-center gap-1.5">
                    <Flag size={14} className="text-emerald-700" aria-hidden="true" />
                    <span>【必須任務】{quest.scenarioStepLabel ?? '連続任務'}</span>
                  </span>
                  <span className="font-normal text-emerald-950/90">
                    差替不可 · 達成で章の討伐目標が近づきます
                  </span>
                </div>
              )}

              {quest.factionSpecial === 'lords' && (
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-amber-700/50 bg-amber-900/10 px-3 py-2 text-xs font-semibold text-amber-950">
                  <span>【領主衛兵隊・特別討伐要請】</span>
                  <span className="font-normal text-amber-950/90">
                    高報酬 · 達成で評判 +2 追加
                  </span>
                </div>
              )}

              {quest.factionSpecial === 'sanctuary' && (
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-sky-700/50 bg-sky-900/10 px-3 py-2 text-xs font-semibold text-sky-950">
                  <span>【聖堂魔術院・浄化要請】</span>
                  <span className="font-normal text-sky-950/90">
                    達成で士気 +6・満足度 +6
                  </span>
                </div>
              )}

              {siege && (
                <div className="space-y-1.5 rounded-md border border-amber-700/55 bg-amber-900/15 px-3 py-2 text-xs text-amber-950">
                  <div className="flex flex-wrap items-center justify-between gap-2 font-semibold">
                    <span className="inline-flex items-center gap-1.5">
                      <Swords size={14} className="text-amber-800" aria-hidden="true" />
                      <span>【攻略戦】累計 {siegeProgress}% / 100%</span>
                    </span>
                    <span className="font-mono-tabular">
                      経過 {siegeElapsed}/{siegeDeadline}週 · 残り {siegeRemaining}週
                    </span>
                  </div>
                  <div className="h-2.5 overflow-hidden rounded-full bg-amber-950/20">
                    <div
                      className="h-full rounded-full bg-amber-700 transition-all"
                      style={{ width: `${siegeProgress}%` }}
                    />
                  </div>
                  <ul className="space-y-0.5 text-[11px] leading-snug">
                    <li>
                      ・毎週の確定進捗: 攻略力 × {SIEGE_PROGRESS_MULT}（経過週ごとに -{SIEGE_MOMENTUM_PENALTY_PER_WEEK}）。単独派遣・合成不可。
                    </li>
                    <li>
                      ・反撃: 未完了なら依頼疲労 + 難度差×6（酒場補正込み）を加算。疲労が100に達すると強制撤退・療養。
                    </li>
                    <li>
                      ・放置: 未派遣なら進捗 -{SIEGE_IDLE_PROGRESS_LOSS}%・脅威 +{siegeWeeklyThreat + SIEGE_IDLE_THREAT}%（毎週の脅威 +{siegeWeeklyThreat}% を含む）。
                    </li>
                    <li>
                      ・未完了の週は毎週 脅威 +{siegeWeeklyThreat}%。
                    </li>
                    <li>
                      ・期限切れ: 評判 -{SIEGE_FAIL_REP_PENALTY[siegeBand]}・脅威 +{SIEGE_FAIL_THREAT_ADD[siegeBand]}%・発展 -{SIEGE_FAIL_DEVELOPMENT_LOSS[siegeBand]}。
                    </li>
                  </ul>
                </div>
              )}

              {!quest.isScenario && !quest.isTrouble && quest.isPersistent && (() => {
                const sector = quest.persistenceSector ?? QUEST_CATEGORY_META[quest.category].sector;
                const sectorMeta = DEVELOPMENT_SECTOR_META[sector];
                const kind = quest.persistenceKind ?? 'patron';
                const isDesignated = Boolean(quest.designatedPartyId);
                const bannerStyle =
                  kind === 'escalating'
                    ? 'border-rose-700/55 bg-rose-900/15 text-rose-950'
                    : kind === 'recurring'
                      ? 'border-sky-700/45 bg-sky-900/10 text-sky-950'
                      : 'border-purple-700/50 bg-purple-900/15 text-purple-950';
                const reasonText = isDesignated
                  ? `依頼主から「${quest.designatedPartyName}」への名指し依頼です。他のパーティーには割り振れません。`
                  : quest.persistenceReason ??
                    (kind === 'escalating'
                      ? sectorMeta.escalatingReason
                      : kind === 'recurring'
                        ? sectorMeta.recurringReason
                        : sectorMeta.patronReason);
                return (
                  <div className={`space-y-1 rounded-md border px-3 py-2 text-xs ${bannerStyle}`}>
                    <div className="flex flex-wrap items-center justify-between gap-2 font-semibold">
                      <span className="inline-flex items-center gap-1.5">
                        {kind === 'escalating' ? (
                          <Flame size={14} className="text-rose-700" aria-hidden="true" />
                        ) : kind === 'recurring' ? (
                          <Repeat size={14} className="text-sky-700" aria-hidden="true" />
                        ) : (
                          <Crown size={14} className="text-purple-700" aria-hidden="true" />
                        )}
                        <span>
                          {isDesignated
                            ? `指名依頼 · ${quest.designatedPartyName} 専用`
                            : kind === 'escalating'
                              ? `放置悪化 · ${quest.boardDaysStayed ?? 1}週目（${sectorMeta.label}）`
                              : kind === 'recurring'
                                ? `連週再掲 · ${quest.boardDaysStayed ?? 1}/${quest.maxBoardDays ?? 3}週目（${sectorMeta.label}）`
                                : `有力者からの依頼（${sectorMeta.label}）`}
                        </span>
                      </span>
                      <span className="font-mono-tabular font-normal opacity-90">
                        {isDesignated
                          ? '報酬・経験値+25%・達成評判+3 / 放置ペナルティなし'
                          : kind === 'escalating'
                            ? `放置で脅威度+${3 + Math.min(4, quest.boardDaysStayed ?? 1)}% · 発展-2`
                            : kind === 'recurring'
                              ? `最大${quest.maxBoardDays ?? 3}週間掲示`
                              : '完了・辞退まで継続'}
                      </span>
                    </div>
                    <p className="text-[11px] leading-snug opacity-90">{reasonText}</p>
                  </div>
                );
              })()}

              {quest.isTrouble && (() => {
                const isEscalated = (quest.boardDaysStayed ?? 1) >= 2;
                return (
                  <div
                    className={`space-y-1 rounded-md border px-3 py-2 text-xs ${
                      isEscalated
                        ? 'border-rose-700/55 bg-rose-900/15 text-rose-950'
                        : 'border-orange-700/50 bg-orange-900/15 text-orange-950'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 font-semibold">
                      <span className="inline-flex items-center gap-1.5">
                        {isEscalated ? (
                          <Flame size={14} className="text-rose-700" aria-hidden="true" />
                        ) : (
                          <AlertTriangle size={14} className="text-orange-700" aria-hidden="true" />
                        )}
                        <span>
                          {isEscalated
                            ? `【治安悪化】町の厄介ごと（放置悪化 ${quest.boardDaysStayed}週目）`
                            : '【予兆】町の厄介ごと（発見1週目）'}
                        </span>
                      </span>
                      <span className="font-mono-tabular font-normal">
                        {isEscalated
                          ? `放置・失敗で脅威 +${quest.troubleThreatValue ?? 15}% · 分野発展-2`
                          : '今週放置で脅威 +5%（翌週から悪化）'}
                      </span>
                    </div>
                  </div>
                );
              })()}

              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#5E4D3E]">
                <span className="inline-flex items-center gap-1.5 font-semibold text-[#3B2C20]">
                  単体難易度{' '}
                  <DifficultyStars difficulty={quest.difficulty} variant="parchment" />
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-semibold text-[#4A3828]">
                  {QUEST_CATEGORY_META[quest.category].label}
                </span>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1 font-mono-tabular font-semibold text-[#3B2C20]">
                  <CalendarDays size={13} aria-hidden="true" />
                  <span>
                    {siege
                      ? `攻略 残り${siegeRemaining}週`
                      : `所要 ${quest.durationDays}週`}
                  </span>
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-mono-tabular font-semibold text-[#5A3D28]">
                  疲労+{getQuestFatigueCost(quest)}%
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  勢力: {FACTION_META[getQuestFaction(quest)].name}（{quest.client}）
                </span>
                {hasActivePenaltyContract(quest) && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span
                      className={
                        isQuestPenaltyWaived(quest)
                          ? 'font-bold text-emerald-800'
                          : 'font-bold text-rose-800'
                      }
                    >
                      {isQuestPenaltyWaived(quest)
                        ? `免責済（報酬+${quest.penaltyBonusGoldPct ?? PENALTY_BONUS_GOLD_PCT}%維持・違約金なし）`
                        : `違約契約（報酬+${quest.penaltyBonusGoldPct ?? PENALTY_BONUS_GOLD_PCT}% / 失敗時 双方-${quest.penaltyAmount}G）`}
                    </span>
                  </>
                )}
                {getQuestSupports(quest).length > 0 && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="font-bold text-emerald-800">
                      付与:{' '}
                      {getQuestSupports(quest)
                        .map((s) => QUEST_SUPPORT_META[s].shortBadge)
                        .join(' / ')}
                      （クリア時発動）
                    </span>
                  </>
                )}
              </div>

              <div>
                <p className="text-xs text-[#6B5847]">現場: {quest.location}</p>
                <h3 className="mt-1 font-display text-xl font-bold leading-snug text-[#1E1610] sm:text-2xl [text-wrap:balance]">
                  {quest.title}
                </h3>
              </div>

              <p className="text-sm leading-relaxed text-[#33271D]">
                {quest.description}
              </p>

              <div className="rounded-lg border border-[#CBB89C] bg-[#EDE2CE]/80 p-3 sm:p-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#4A3828]">
                    <Compass size={14} aria-hidden="true" />
                    <span>現地の調査メモ</span>
                  </span>
                  <span className="inline-flex flex-wrap items-center gap-1.5 text-xs font-semibold text-[#2E2218]">
                    <span>
                      向いている性格:{' '}
                      <ElementSymbol
                        element={quest.weakness}
                        size={14}
                        variant="parchment"
                      />
                    </span>
                    <span className="rounded border border-[#8E7457]/60 bg-[#DFD0B8] px-1.5 py-px text-[11px] font-bold text-[#3B2C20]">
                      推奨型：{ARCHETYPE_META[inferQuestArchetype(quest)].label}
                    </span>
                  </span>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-[#463628]">
                  {quest.hint}（{ELEMENT_INFO[quest.weakness].specialty}）
                </p>
                {(() => {
                  const primarySector = QUEST_CATEGORY_META[quest.category].sector;
                  const meta = DEVELOPMENT_SECTOR_META[primarySector];
                  const boostMeta = DEVELOPMENT_SECTOR_META[meta.rippleBoostSector];
                  const strainMeta = DEVELOPMENT_SECTOR_META[meta.rippleStrainSector];
                  const allocationSectors =
                    QUEST_CATEGORY_DEVELOPMENT_SECTORS[quest.category] ?? [
                      primarySector,
                    ];
                  const allocationLabel = allocationSectors
                    .map((sector) => DEV_SECTOR_LABELS[sector])
                    .join('・');
                  return (
                    <p className="mt-1.5 border-t border-[#D3C2A8]/80 pt-1.5 text-[11px] text-[#5E4D3E]">
                      発展配分:{' '}
                      <strong className="text-[#2E2218]">
                        {allocationLabel}
                        {allocationSectors.length > 1 ? '（均等）' : ''}
                      </strong>
                      {' · '}
                      波及: <span className="text-emerald-800">{boostMeta.label}+</span>
                      {' · '}
                      <span className="text-rose-800">{strainMeta.label}-</span>
                    </p>
                  );
                })()}
              </div>

              <div
                className={`grid gap-2 border-y border-[#D3C2A8] py-2.5 text-center sm:gap-3 sm:py-3 ${
                  (quest.rewardMaterials ?? 0) > 0 ? 'grid-cols-4' : 'grid-cols-3'
                }`}
              >
                <div>
                  <p className="text-[11px] text-[#6B5847]">ギルドの取り分</p>
                  <p className="font-mono-tabular text-base font-bold text-[#2B1F16]">
                    +{quest.rewardGold} G
                  </p>
                </div>
                <div className="border-x border-[#D3C2A8]">
                  <p className="text-[11px] text-[#6B5847]">街の発展度</p>
                  <p className="font-mono-tabular text-base font-bold text-[#2B1F16]">
                    +{quest.rewardProsperity}
                  </p>
                </div>
                <div className={(quest.rewardMaterials ?? 0) > 0 ? 'border-r border-[#D3C2A8]' : ''}>
                  <p className="text-[11px] text-[#6B5847]">基本経験値</p>
                  <p className="font-mono-tabular text-base font-bold text-[#2B1F16]">
                    +{quest.rewardExp} EXP
                  </p>
                </div>
                {(quest.rewardMaterials ?? 0) > 0 && (
                  <div>
                    <p className="text-[11px] text-[#6B5847]">開拓資材</p>
                    <p className="font-mono-tabular text-base font-bold text-sky-900">
                      +{quest.rewardMaterials}
                    </p>
                  </div>
                )}
              </div>

              {quest.rewardEquipment && (
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-emerald-700/45 bg-emerald-900/10 px-3 py-2 text-xs text-emerald-950">
                  <span className="inline-flex items-center gap-1.5 font-semibold">
                    <Shield size={14} className="text-emerald-800" aria-hidden="true" />
                    <span>追加装備報酬：{quest.rewardEquipment.name}</span>
                  </span>
                  <span className="font-mono-tabular font-semibold text-emerald-900">
                    {EQUIPMENT_SLOT_META[quest.rewardEquipment.slot].shortLabel} · 戦力 +
                    {quest.rewardEquipment.power}
                  </span>
                </div>
              )}
            </div>

            <div className="mt-4 border-t border-[#D3C2A8] pt-3">
              <div className="flex flex-col gap-2">
                {quest.isBoss && onToggleBossAssault ? (
                  <button
                    type="button"
                    disabled={!bossAssaultCommitted && (bossAssessment?.readyCount ?? 0) === 0}
                    onClick={() => {
                      onToggleBossAssault();
                      onClose();
                    }}
                    className={`inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-lg px-4 text-sm font-semibold text-white shadow-sm transition-colors disabled:cursor-not-allowed disabled:opacity-45 whitespace-nowrap ${
                      bossAssaultCommitted
                        ? 'bg-[#4a3b2f] hover:bg-[#5c4a3c]'
                        : 'bg-red-700 hover:bg-red-600'
                    }`}
                  >
                    <Swords size={16} aria-hidden="true" />
                    <span>
                      {bossAssaultCommitted
                        ? '総力戦の出撃予定を解除する'
                        : (bossAssessment?.readyCount ?? 0) === 0
                          ? '待機部隊がいないため出撃不可'
                          : `全待機PTで討伐へセット（${bossAssessment?.readyCount ?? 0}/${bossAssessment?.expectedFullCount ?? 2}組 · 1週）`}
                    </span>
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={bossAssaultCommitted}
                    onClick={onOpenAssign}
                    className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-lg bg-amber-600 px-4 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-amber-500 disabled:cursor-not-allowed disabled:bg-[#8E7D6A] whitespace-nowrap"
                  >
                    <Users size={16} aria-hidden="true" />
                    <span>
                      {bossAssaultCommitted
                        ? 'ボス総力戦の予定中は割当不可'
                        : quest.designatedPartyId
                          ? `${quest.designatedPartyName}へ渡す`
                          : siege
                            ? '単独で攻略を依頼する'
                            : '契約パーティーに依頼する'}
                    </span>
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
    </SheetFrame>
  );
}
