import {
  AlertTriangle,
  CalendarDays,
  Compass,
  Crown,
  Flag,
  Flame,
  RefreshCw,
  Repeat,
  ScrollText,
  Shield,
  Swords,
  Users,
} from 'lucide-react';
import { EQUIPMENT_SLOT_META } from '../data/equipmentData';
import {
  DEVELOPMENT_SECTOR_META,
  ELEMENT_INFO,
  QUEST_CATEGORY_META,
} from '../data/guildData';
import {
  FACTION_META,
  getQuestFaction,
  getQuestFatigueCost,
} from '../data/sevenAxesData';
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
  evaluateBossAssault,
  getBossRaidDamageForQuest,
  getQuestSwapOptionPricing,
} from '../utils/gameLogic';
import { DifficultyStars, ElementSymbol } from './AttributeIcon';
import { SheetFrame } from './game/SheetFrame';

interface QuestDetailModalProps {
  quest: Quest | null;
  isOpen: boolean;
  gold: number;
  swapCost: number;
  dailySwapCount: number;
  parties?: AdventurerParty[];
  townLevel?: number;
  facilities?: GuildFacilities;
  factions?: FactionStanding;
  surveyRegions?: SurveyRegionState[];
  bossAssaultCommitted?: boolean;
  onToggleBossAssault?: () => void;
  onOpenAssign: () => void;
  onSwapQuest: () => void;
  onClose: () => void;
}

export function QuestDetailModal({
  quest,
  isOpen,
  gold,
  swapCost,
  dailySwapCount,
  parties = [],
  townLevel = 1,
  facilities,
  factions,
  surveyRegions,
  bossAssaultCommitted = false,
  onToggleBossAssault,
  onOpenAssign,
  onSwapQuest,
  onClose,
}: QuestDetailModalProps) {
  if (!isOpen || !quest) return null;
  const isNormalSwap =
    !quest.isScenario && !quest.isTrouble && !quest.designatedPartyId;
  const omakasePricing = getQuestSwapOptionPricing(
    dailySwapCount,
    quest.category,
    null
  );
  const bossAssessment =
    quest.isBoss && parties.length > 0
      ? evaluateBossAssault(parties, quest, townLevel, {
          facilities,
          factions,
          surveyRegions,
        })
      : null;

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
                    <p className="text-[11px] leading-snug opacity-90">
                      {isEscalated
                        ? '放置されて事態が悪化しています。早急に部隊を向かわせるか、下のボタンで報酬を上乗せして他へまわしてください。'
                        : '手が回らない時は、下のボタンで報酬を上乗せして他へまわすこともできます。'}
                    </p>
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
                  <span>所要 {quest.durationDays}週</span>
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-mono-tabular font-semibold text-[#5A3D28]">
                  疲労+{getQuestFatigueCost(quest)}%
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  勢力: {FACTION_META[getQuestFaction(quest)].name}（{quest.client}）
                </span>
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
                  return (
                    <p className="mt-1.5 border-t border-[#D3C2A8]/80 pt-1.5 text-[11px] text-[#5E4D3E]">
                      発展波及: <strong className="text-[#2E2218]">{meta.label}++</strong>
                      {' · '}
                      <span className="text-emerald-800">{boostMeta.label}+</span>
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
                          : '契約パーティーに依頼する'}
                    </span>
                  </button>
                )}
                <button
                  type="button"
                  disabled={Boolean(quest.isScenario) || (!isNormalSwap && gold < swapCost)}
                  onClick={onSwapQuest}
                  className={`inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-md border px-3 text-xs font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-45 sm:h-10 sm:min-h-0 whitespace-nowrap ${
                    quest.isTrouble
                      ? 'border-orange-700/70 bg-orange-900/15 text-orange-950 hover:bg-orange-900/25'
                      : quest.designatedPartyId
                        ? 'border-purple-700/60 bg-purple-900/10 text-purple-950 hover:bg-purple-900/20'
                        : 'border-[#9E876A] bg-[#EDE2CE] text-[#2E2218] hover:bg-[#E2D2B7]'
                  }`}
                >
                  <RefreshCw size={13} aria-hidden="true" />
                  <span>
                    {quest.isScenario
                      ? '重要任務のため差し替え不可'
                      : quest.isTrouble
                        ? `報酬を上乗せして他にまわす（${swapCost}G）`
                        : quest.designatedPartyId
                          ? `キャンセル料を払って断る（${swapCost}G）`
                          : omakasePricing.cost === 0
                            ? `他の依頼を探す（同属性 無料 · 通常${swapCost}G）`
                            : `他の依頼を探す（${omakasePricing.cost}G〜 · 今週${dailySwapCount + 1}回目）`}
                  </span>
                </button>
              </div>
            </div>
          </div>
        </div>
    </SheetFrame>
  );
}
