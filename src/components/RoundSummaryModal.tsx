import {
  AlertTriangle,
  ArrowRight,
  Award,
  BookOpen,
  Building2,
  CheckCircle2,
  Compass,
  Flag,
  Flame,
  Hammer,
  Handshake,
  MapPinned,
  Shield,
  ShieldAlert,
  Skull,
  Sparkles,
  Swords,
  Ticket,
  TrendingUp,
  UserMinus,
} from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { EQUIPMENT_SLOT_META } from '../data/equipmentData';
import { DEVELOPMENT_SECTOR_META } from '../data/guildData';
import { SCENARIO_ROUTES } from '../data/scenarioData';
import {
  FACTION_META,
  FACTION_ORDER,
  OVERWORK_FATIGUE_THRESHOLD,
} from '../data/sevenAxesData';
import { DayReport, DevelopmentSector, DispatchOutcome } from '../types/game';
import { getThreatStage, getTownStage } from '../utils/gameLogic';
import { ElementSymbol, PartyEmblem } from './AttributeIcon';

interface RoundSummaryModalProps {
  report: DayReport | null;
  onProceed: () => void;
  onOpenFacilities?: () => void;
  canUpgradeFatigueFacility?: boolean;
}

const OUTCOME_LABEL: Record<
  DispatchOutcome,
  { text: string; colorClass: string }
> = {
  great_success: { text: '大成功', colorClass: 'text-amber-300' },
  success: { text: '成功', colorClass: 'text-emerald-400' },
  failure: { text: '失敗・負傷', colorClass: 'text-orange-400' },
  wiped_out: { text: '全滅', colorClass: 'text-rose-400' },
};

export function RoundSummaryModal({
  report,
  onProceed,
  onOpenFacilities,
  canUpgradeFatigueFacility = false,
}: RoundSummaryModalProps) {
  const reduceMotion = useReducedMotion();

  if (!report) return null;

  const leveledTown = report.townLevelAfter > report.townLevelBefore;
  const droppedTown = report.townLevelAfter < report.townLevelBefore;
  const newStage = getTownStage(report.townLevelAfter);
  const threatStage = getThreatStage(
    report.threatAfter,
    report.highestTownLevelAfter ?? report.townLevelBefore
  );
  const netProsperity =
    report.totalProsperityDelta - (report.totalProsperityLost ?? 0);
  const nothingHappened =
    report.resolutions.length === 0 &&
    (report.siegeUpdates?.length ?? 0) === 0 &&
    (report.surveyResolutions?.length ?? 0) === 0 &&
    !report.bossAssault &&
    report.ongoingMissions.length === 0 &&
    (report.enemyRaidEvents?.length ?? 0) === 0 &&
    (report.bossApproachingEvents?.length ?? 0) === 0;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center overscroll-contain bg-black/80 p-0 backdrop-blur-xs sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="round-summary-title"
    >
      <motion.div
        className="flex h-dvh w-full max-w-3xl flex-col overflow-hidden bg-[#211A15] text-[#F5EFE6] shadow-2xl sm:h-auto sm:max-h-[90dvh] sm:rounded-xl sm:border sm:border-[#4A3B2F]"
        initial={reduceMotion ? false : { opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: reduceMotion ? 0 : 0.18, ease: 'easeOut' }}
      >
        <div className="flex shrink-0 flex-wrap items-center justify-between gap-2.5 border-b border-[#3A2E24] px-4 py-3.5 sm:gap-4 sm:px-6 sm:py-4">
          <div>
            <p className="text-xs font-mono-tabular text-amber-300">
              第{report.day}週 · 帰還・経過報告
            </p>
            <h2 id="round-summary-title" className="font-display text-lg font-bold sm:text-xl">
              今週の明細と受付日誌
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs sm:gap-3 sm:text-sm font-mono-tabular">
            <span>
              資金:{' '}
              <strong className="text-amber-300">
                {report.totalGoldDelta >= 0 ? `+${report.totalGoldDelta}` : report.totalGoldDelta} G
              </strong>
            </span>
            <span className="text-[#695645]">·</span>
            <span>
              発展度:{' '}
              <strong className={netProsperity >= 0 ? 'text-emerald-400' : 'text-rose-400'}>
                {netProsperity >= 0 ? `+${netProsperity}` : netProsperity}
              </strong>
            </span>
            <span className="text-[#695645]">·</span>
            <span>
              評判:{' '}
              <strong
                className={
                  report.reputationDelta >= 0 ? 'text-emerald-300' : 'text-rose-400'
                }
              >
                {report.reputationDelta >= 0
                  ? `+${report.reputationDelta}`
                  : report.reputationDelta}
              </strong>
            </span>
            <span className="text-[#695645]">·</span>
            <span>
              脅威度:{' '}
              <strong className={threatStage.colorClass}>
                {report.threatAfter}%（
                {report.threatDelta >= 0
                  ? `+${report.threatDelta}`
                  : report.threatDelta}
                %）
              </strong>
            </span>
            <span className="text-[#695645]">·</span>
            <span>
              開拓資材:{' '}
              <strong className="text-emerald-300">
                {report.materialsAfter ?? 0}（
                {(report.materialsDelta ?? 0) >= 0
                  ? `+${report.materialsDelta ?? 0}`
                  : report.materialsDelta}
                ）
              </strong>
            </span>
          </div>
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto overscroll-contain p-4 desk-scroll sm:p-6">
          {/* Daily Receptionist Diary */}
          <div className="parchment-sheet rounded-lg border border-[#C6B193] p-4">
            <div className="mb-1.5 flex items-center gap-2 text-xs font-bold text-[#4A3828]">
              <BookOpen size={14} aria-hidden="true" />
              <span>今週の受付日誌（第{report.day}週）</span>
            </div>
            <p className="text-sm leading-relaxed text-[#2B1F16]">
              {report.receptionistNote}
            </p>
          </div>

          {leveledTown && (
            <div className="rounded-lg border border-amber-500/40 bg-amber-950/35 p-4">
              <div className="flex items-start gap-3">
                <Building2 size={20} className="mt-0.5 shrink-0 text-amber-300" aria-hidden="true" />
                <div className="space-y-1">
                  <p className="font-display text-base font-bold text-amber-200">
                    街が発展しました！ Lv.{report.townLevelBefore} → Lv.{report.townLevelAfter}「{newStage.title}」
                  </p>
                  <p className="text-xs text-[#E5D7C6]">{newStage.unlockNote}</p>
                  {report.freeTicketsGained > 0 && (
                    <p className="inline-flex items-center gap-1.5 pt-1 text-xs font-semibold text-emerald-300">
                      <Ticket size={14} aria-hidden="true" />
                      <span>
                        発展記念として「パーティー無料招待枠」を +{report.freeTicketsGained}回 獲得しました！
                      </span>
                    </p>
                  )}
                  {(report.rankUpProsperityBonus ?? 0) > 0 && (
                    <p className="pt-1 text-xs font-semibold text-emerald-300">
                      発展記念の基盤整備として街の発展度 +{report.rankUpProsperityBonus} を獲得しました！
                    </p>
                  )}
                  {(report.rankUpGoldBonus ?? 0) > 0 && (
                    <p className="pt-1 text-xs font-semibold text-amber-300">
                      発展祝金として +{report.rankUpGoldBonus} G を獲得しました！
                    </p>
                  )}
                </div>
              </div>
            </div>
          )}

          {(report.dominanceEvents?.length ?? 0) > 0 && (
            <div className="rounded-lg border border-rose-600/60 bg-rose-950/35 p-4">
              <div className="flex items-start gap-3">
                <AlertTriangle size={20} className="mt-0.5 shrink-0 text-rose-300" aria-hidden="true" />
                <div className="space-y-1.5">
                  <p className="font-display text-base font-bold text-rose-200">
                    【勢力専横】勢力バランスが崩れています
                  </p>
                  {report.dominanceEvents!.map((ev, idx) => (
                    <p key={idx} className="text-xs text-rose-100/90">
                      <strong className="text-rose-200">{ev.title}：</strong>
                      {ev.summary}
                    </p>
                  ))}
                </div>
              </div>
            </div>
          )}

          {(report.bossApproachingEvents?.length ?? 0) > 0 && (
            <div className="rounded-lg border border-orange-600/60 bg-orange-950/35 p-4">
              <div className="flex items-start gap-3">
                <AlertTriangle size={20} className="mt-0.5 shrink-0 text-orange-300" aria-hidden="true" />
                <div className="space-y-1.5">
                  <p className="font-display text-base font-bold text-orange-200">
                    【敵接近警告】脅威が街へ迫っています！
                  </p>
                  {report.bossApproachingEvents!.map((ev, idx) => (
                    <p key={idx} className="text-xs text-orange-100/90">
                      「{ev.enemyTitle}」が街へ迫っています！ 脅威度{' '}
                      <strong className="font-mono-tabular text-orange-300">+{ev.threatAdded}%</strong>・評判{' '}
                      <strong className="font-mono-tabular text-rose-300">-{ev.repPenalty}</strong>
                      （翌週も放置すると発展{' '}
                      <strong className="font-mono-tabular text-red-300">-{ev.raidDamageTomorrow}</strong>{' '}
                      の襲撃が始まります）
                    </p>
                  ))}
                </div>
              </div>
            </div>
          )}

          {(report.enemyRaidEvents?.length ?? 0) > 0 && (
            <div className="rounded-lg border border-red-700/60 bg-red-950/40 p-4">
              <div className="flex items-start gap-3">
                <Swords size={20} className="mt-0.5 shrink-0 text-red-400" aria-hidden="true" />
                <div className="space-y-1.5">
                  <p className="font-display text-base font-bold text-red-200">
                    敵の襲撃により街に被害が出ました！
                  </p>
                  {report.enemyRaidEvents!.map((ev, idx) => (
                    <p key={idx} className="text-xs text-red-100/90">
                      「{ev.enemyTitle}」を{ev.reason === 'ignored' ? '迎撃せず放置した' : '討伐しきれなかった'}
                      {(ev.consecutiveDays ?? 1) >= 2
                        ? `（連週${ev.consecutiveDays}週目・被害${ev.multiplier ?? 1}倍）`
                        : ''}
                      ため、街の発展度が <strong className="font-mono-tabular text-red-300">-{ev.prosperityLost}</strong> 失われました。
                    </p>
                  ))}
                  {droppedTown && (
                    <p className="text-xs font-bold text-rose-300">
                      街ランクが Lv.{report.townLevelBefore} → Lv.{report.townLevelAfter}「{newStage.title}」へ低下しました！
                    </p>
                  )}
                  {report.townCollapsed && (
                    <p className="text-xs font-bold text-rose-200">
                      {report.townLevelAfter < 2 &&
                      Math.max(
                        report.townLevelBefore,
                        report.highestTownLevelAfter ?? report.townLevelBefore
                      ) >= 2
                        ? '【防衛崩壊】街ランクがLv.1へ転落し、街の防衛が崩壊しました！'
                        : '【防衛崩壊】街の発展度が0となり、街の防衛が崩壊しました！'}
                    </p>
                  )}
                </div>
              </div>
            </div>
          )}

          {((report.completedScenarioTitles?.length ?? 0) > 0 ||
            Boolean(report.unlockedBossTitle) ||
            Boolean(report.lockedScenarioRoute) ||
            Boolean(report.defeatedAttributeRoute) ||
            Boolean(report.finalBossDefeated)) && (
            <div className="rounded-lg border border-emerald-600/50 bg-emerald-950/30 p-4">
              <div className="flex items-start gap-3">
                <Flag size={18} className="mt-0.5 shrink-0 text-emerald-300" aria-hidden="true" />
                <div className="space-y-1 text-xs">
                  {report.lockedScenarioRoute && (
                    <p className="flex flex-wrap items-center gap-1.5 font-bold text-amber-200">
                      <span>主軸ルート確定（第4章・最終章解放）：</span>
                      <ElementSymbol
                        element={report.lockedScenarioRoute}
                        size={13}
                        showLabel={false}
                      />
                      <span>
                        {SCENARIO_ROUTES[report.lockedScenarioRoute].routeTitle}
                      </span>
                    </p>
                  )}
                  {report.defeatedAttributeRoute && !report.lockedScenarioRoute && (
                    <p className="flex flex-wrap items-center gap-1.5 font-bold text-emerald-200">
                      <span>属性試練制覇：</span>
                      <ElementSymbol
                        element={report.defeatedAttributeRoute}
                        size={13}
                        showLabel={false}
                      />
                      <span>
                        {SCENARIO_ROUTES[report.defeatedAttributeRoute].routeTitle}（第3章ボス討伐）
                      </span>
                    </p>
                  )}
                  {report.completedScenarioTitles?.map((title) => (
                    <p key={title} className="font-semibold text-emerald-200">
                      シナリオ任務達成：「{title}」
                    </p>
                  ))}
                  {report.unlockedBossTitle && (
                    <p className="font-bold text-amber-300">
                      前提任務をすべて達成し、討伐目標「{report.unlockedBossTitle}」が出現しました！
                    </p>
                  )}
                  {report.finalBossDefeated && (
                    <p className="font-bold text-amber-200">
                      最終目標「{report.defeatedFinalBossTitle ?? '最終決戦'}」を達成しました！ ギルドの凱旋・結末報告へ進めます。
                    </p>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Reputation & Threat summary block */}
          {(report.reputationNotes.length > 0 ||
            report.threatNotes.length > 0 ||
            report.securityDeductionGold > 0 ||
            (report.securityUpkeepGold ?? 0) > 0 ||
            (report.reputationPenaltyGold ?? 0) > 0 ||
            (report.contractPenaltyGold ?? 0) > 0 ||
            (report.contractPenaltyShortfall ?? 0) > 0 ||
            report.bankrupt) && (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="rounded-lg border border-[#3B2F25] bg-[#19130F] p-3.5 text-xs space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-[#E8DBC9]">
                    <Award size={14} className="text-amber-300" aria-hidden="true" />
                    <span>ギルドの評判変動</span>
                  </span>
                  <span className="font-mono-tabular font-semibold text-amber-300">
                    {report.reputationBefore} → {report.reputationAfter}
                  </span>
                </div>
                {report.reputationNotes.length > 0 ? (
                  <p className="text-[#BBA993] leading-relaxed">
                    内訳: {report.reputationNotes.join(' / ')}
                  </p>
                ) : (
                  <p className="text-[#8E7D6A]">今週の評判変動はありません。</p>
                )}
                {(report.reputationPenaltyGold ?? 0) > 0 && (
                  <p className="text-rose-300">
                    ※ 低評判による信用保証・違約金として {report.reputationPenaltyGold} G が徴収されました。
                  </p>
                )}
                {((report.contractPenaltyGold ?? 0) > 0 ||
                  (report.contractPenaltyShortfall ?? 0) > 0) && (
                  <p className="text-rose-300">
                    ※ 違約契約付き依頼の失敗により、ギルド違約金 -{report.contractPenaltyGold ?? 0} G が発生しました
                    {(report.contractPenaltyShortfall ?? 0) > 0
                      ? `（資金不足により ${report.contractPenaltyShortfall} G 未納）`
                      : ''}
                    。
                  </p>
                )}
                {report.scandalEvent && (
                  <p className="text-rose-300">
                    ※ 【不祥事】{report.scandalEvent.title}：{report.scandalEvent.description}（評判 -{report.scandalEvent.reputationLoss}）
                  </p>
                )}
              </div>

              <div className="rounded-lg border border-[#3B2F25] bg-[#19130F] p-3.5 text-xs space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-[#E8DBC9]">
                    <ShieldAlert size={14} className={threatStage.colorClass} aria-hidden="true" />
                    <span>地域の脅威度（{threatStage.label}）</span>
                  </span>
                  <span className={`font-mono-tabular font-semibold ${threatStage.colorClass}`}>
                    {report.threatBefore}% → {report.threatAfter}%
                  </span>
                </div>
                {report.threatNotes.length > 0 ? (
                  <p className="text-[#BBA993] leading-relaxed">
                    内訳: {report.threatNotes.join(' / ')}
                  </p>
                ) : (
                  <p className="text-[#8E7D6A]">今週の脅威度変動はありません。</p>
                )}
                {(report.securityDeductionGold > 0 || (report.securityUpkeepGold ?? 0) > 0) && (
                  <p className="text-orange-300">
                    ※ 治安対策費として
                    {report.securityDeductionGold > 0
                      ? ` 収入控除 ${report.securityDeductionGold}G`
                      : ''}
                    {(report.securityUpkeepGold ?? 0) > 0
                      ? ` 警備負担 ${report.securityUpkeepGold}G`
                      : ''}
                    が差し引かれました。
                  </p>
                )}
              </div>

              {report.bankrupt && (
                <div className="sm:col-span-2 rounded-lg border border-rose-600/70 bg-rose-950/45 p-3.5 text-xs text-rose-100">
                  <p className="font-bold text-rose-300">
                    【支払不能・資金破綻】治安対策費・違約金の負担（不足 {report.bankruptShortfall ?? 0} G）によりギルド資金が尽きました！
                  </p>
                </div>
              )}
            </div>
          )}

          {/* V2.0: NPC Threat-up, Inn Fees, Purse/Debt & Disbands */}
          {((report.npcThreatEvents?.length ?? 0) > 0 ||
            (report.debtDisbands?.length ?? 0) > 0 ||
            (report.debtWarnings?.length ?? 0) > 0 ||
            (report.innFeeEvents?.length ?? 0) > 0 ||
            (report.partyPurseUpdates?.length ?? 0) > 0) && (
            <div className="rounded-lg border border-[#3B2F25] bg-[#19130F] p-3.5 text-xs space-y-2">
              <p className="font-semibold text-amber-200">
                主要NPC・宿代・冒険者財布の精算
              </p>
              {report.npcThreatEvents?.map((ev, idx) => (
                <p key={`npct-${idx}`} className="font-semibold text-rose-300">
                  【脅威化】{ev.npcName} — {ev.title}（脅威{ev.threatLevelAfter}/3 · {ev.effectSummary}）
                </p>
              ))}
              {report.debtDisbands?.map((d) => (
                <p key={`dd-${d.partyId}`} className="font-bold text-rose-300">
                  【借金解散】「{d.partyName}」が借金 {d.debt}G を返済できず解散しました（評判 -20）。
                </p>
              ))}
              {report.debtWarnings?.map((w) => (
                <p key={`dw-${w.partyId}`} className="text-orange-300">
                  【借金注意】「{w.partyName}」借金 {w.debt}G（
                  {w.pausedOnMission
                    ? '遠征中につき帰還まで猶予'
                    : w.graceWeeks > 0
                      ? `猶予残り ${w.graceWeeks}週`
                      : '次週返済できなければ解散！'}
                  ）
                </p>
              ))}
              {report.innFeeEvents?.map((ev) => (
                <p key={`inn-${ev.partyId}`} className="font-mono-tabular text-[#cbb89e]">
                  宿休養「{ev.partyName}」：
                  {ev.coveredByCard
                    ? 'カードで宿代立替済（0G）'
                    : `宿代 ${ev.fee}G（財布から ${ev.paid}G${ev.debtAdded > 0 ? ` · 不足 ${ev.debtAdded}G を借金化` : ''}）`}
                </p>
              ))}
              {report.partyPurseUpdates?.map((u) => (
                <p key={`pu-${u.partyId}`} className="font-mono-tabular text-emerald-300/90">
                  報酬配分「{u.partyName}」：取り分 +{u.purseEarned}G
                  {u.debtPaid > 0 ? `（借金返済 -${u.debtPaid}G）` : ''}
                  {` · 財布 ${u.purseAfter}G`}
                  {u.debtAfter > 0 ? ` / 残借金 ${u.debtAfter}G` : ''}
                </p>
              ))}
            </div>
          )}

          {/* Escalated Unattended Quests */}
          {(report.escalatedQuests?.length ?? 0) > 0 && (
            <div className="rounded-lg border border-rose-700/55 bg-rose-950/30 p-4 space-y-1.5">
              <div className="flex items-center gap-2 text-xs font-semibold text-rose-300">
                <Flame size={15} aria-hidden="true" />
                <span>放置により事態が悪化した依頼</span>
              </div>
              {report.escalatedQuests!.map((eq, idx) => (
                <p key={idx} className="text-xs text-rose-100/90">
                  「{eq.title}」（{DEVELOPMENT_SECTOR_META[eq.sector]?.label ?? '発展'}・滞留{eq.boardDaysStayed}週目）が放置され、脅威度 <strong className="font-mono-tabular text-orange-300">+{eq.threatAdded}%</strong>・分野発展 <strong className="font-mono-tabular text-rose-300">-2</strong>
                  {eq.difficultyIncreased ? '（難易度も上昇）' : ''} となりました。
                </p>
              ))}
            </div>
          )}

          {/* Sector Micro-Impacts Strip */}
          {report.developmentDeltas &&
            (Object.keys(report.developmentDeltas) as DevelopmentSector[]).some(
              (s) => report.developmentDeltas![s] !== 0
            ) && (
              <div className="rounded-lg border border-[#3B2F25] bg-[#19130F] p-3.5 text-xs space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-[#E8DBC9]">
                    <TrendingUp size={14} className="text-amber-300" aria-hidden="true" />
                    <span>街の投資分野への波及（微増減）</span>
                  </span>
                  <span className="text-[11px] text-[#9E8C77]">
                    依頼達成・悪化の影響
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono-tabular">
                  {(['fire', 'water', 'wind', 'earth'] as DevelopmentSector[]).map(
                    (sector) => {
                      const delta = report.developmentDeltas![sector] ?? 0;
                      if (delta === 0) return null;
                      return (
                        <span key={sector} className="inline-flex items-center gap-1 text-[#DDD0BF]">
                          <ElementSymbol element={sector} size={12} showLabel={false} />
                          <span>{DEVELOPMENT_SECTOR_META[sector].label}</span>
                          <strong className={delta > 0 ? 'text-emerald-300' : 'text-rose-300'}>
                            {delta > 0 ? `+${delta}` : delta}
                          </strong>
                        </span>
                      );
                    }
                  )}
                </div>
              </div>
            )}

          {nothingHappened && (
            <div className="rounded-lg border border-[#3A2E24] bg-[#19130F] p-4 text-center text-sm text-[#CBBAA5]">
              <p>今週は新規の派遣および帰還報告はありませんでした。</p>
              {report.unrestReputationPenalty > 0 && (
                <p className="mt-1.5 text-xs text-rose-400">
                  待機可能な冒険者を遊ばせたため、ギルドの評判が低下しました（評判 -{report.unrestReputationPenalty}）。
                </p>
              )}
            </div>
          )}

          {/* All-Party 1-Day Boss Assault Report */}
          {report.bossAssault && (() => {
            const ba = report.bossAssault;
            const meta = OUTCOME_LABEL[ba.outcome];
            const isWin = ba.outcome === 'great_success' || ba.outcome === 'success';
            const OutcomeIcon =
              ba.outcome === 'great_success'
                ? Sparkles
                : ba.outcome === 'success'
                  ? CheckCircle2
                  : ba.outcome === 'failure'
                    ? AlertTriangle
                    : Skull;

            return (
              <div
                className={`rounded-xl border p-4 ${
                  isWin
                    ? 'border-amber-500/60 bg-gradient-to-br from-[#2a1f14] to-[#19130f]'
                    : 'border-red-600/65 bg-gradient-to-br from-[#2a1414] to-[#19130f]'
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#cbb9a4]">
                      <span className="inline-flex items-center gap-1 font-semibold text-red-300">
                        <Swords size={13} aria-hidden="true" />
                        <span>全待機PT 総力決戦（1週）</span>
                      </span>
                      <span>·</span>
                      <span className="font-mono-tabular">
                        参戦 {ba.readyCount}/{ba.expectedFullCount}組
                      </span>
                      <span>·</span>
                      <span className="font-mono-tabular">
                        成功率 {ba.successRateUsed}%
                      </span>
                    </div>
                    <h3 className="mt-1 font-display text-base font-bold text-white sm:text-lg">
                      {ba.quest.title}
                    </h3>
                  </div>
                  <div className={`inline-flex items-center gap-1.5 text-sm font-bold ${meta.colorClass}`}>
                    <OutcomeIcon size={16} aria-hidden="true" />
                    <span>{meta.text}</span>
                  </div>
                </div>

                <div className="mt-3 space-y-1.5 rounded-md border border-[#3a2a24] bg-[#140f0c] p-3">
                  {ba.detailLines.map((line, idx) => (
                    <p key={idx} className="text-xs leading-relaxed text-[#e5d8c8]">
                      {line}
                    </p>
                  ))}
                </div>

                <div className="mt-3 grid grid-cols-1 gap-1.5 sm:grid-cols-3">
                  {ba.participants.map((pt) => (
                    <div
                      key={pt.partyId}
                      className="flex items-center justify-between gap-2 rounded-md border border-[#342820] bg-[#16110e] px-2.5 py-1.5 text-[11px]"
                    >
                      <div className="flex min-w-0 items-center gap-1.5">
                        <PartyEmblem element={pt.partyElement} size={20} />
                        <span className="truncate font-semibold text-[#f5efe6]">
                          {pt.partyName}
                        </span>
                      </div>
                      <div className="shrink-0 text-right font-mono-tabular">
                        {pt.wipedOut ? (
                          <span className="font-bold text-rose-400">消息不明</span>
                        ) : (
                          <>
                            <span className="text-amber-300">+{pt.expEarned}EXP</span>
                            {pt.leveledUp && (
                              <span className="ml-1 font-bold text-emerald-300">
                                Lv.{pt.levelAfter}
                              </span>
                            )}
                            {pt.injuryDaysInflicted > 0 && (
                              <span className="ml-1 text-orange-300">
                                負傷{pt.injuryDaysInflicted}週
                              </span>
                            )}
                          </>
                        )}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-[#342820] pt-2.5 text-xs font-mono-tabular text-[#bba993]">
                  <span>取り分 +{ba.goldEarned} G</span>
                  <span>·</span>
                  <span>発展度 +{ba.prosperityEarned}</span>
                  {(ba.materialsEarned ?? 0) > 0 && (
                    <>
                      <span>·</span>
                      <span className="text-emerald-300">資材 +{ba.materialsEarned}</span>
                    </>
                  )}
                  <span>·</span>
                  <span className={ba.reputationDelta >= 0 ? 'text-emerald-300' : 'text-rose-400'}>
                    評判 {ba.reputationDelta >= 0 ? `+${ba.reputationDelta}` : ba.reputationDelta}
                  </span>
                  {ba.threatDelta !== 0 && (
                    <>
                      <span>·</span>
                      <span className={ba.threatDelta < 0 ? 'text-emerald-300' : 'text-orange-300'}>
                        脅威 {ba.threatDelta > 0 ? `+${ba.threatDelta}%` : `${ba.threatDelta}%`}
                      </span>
                    </>
                  )}
                </div>
              </div>
            );
          })()}

          {/* Siege Progress Updates */}
          {(report.siegeUpdates?.length ?? 0) > 0 && (
            <div className="space-y-3">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-200">
                <Swords size={14} aria-hidden="true" />
                <span>攻略戦の経過</span>
              </div>
              {report.siegeUpdates!.map((su, idx) => {
                const remaining = Math.max(
                  0,
                  su.deadlineWeeks - su.weeksElapsedAfter
                );
                const isDanger = su.wipedOut || su.deadlineFailed;
                const isWarning = su.retreatForced || su.progressGain < 0;
                const statusLabel = su.progressAfter >= 100
                  ? '攻略完了'
                  : su.wipedOut
                    ? '全滅'
                    : su.deadlineFailed
                      ? '期限切れ'
                      : su.retreatForced
                        ? '強制撤退'
                        : !su.partyId
                          ? '未派遣'
                          : `継続 ${su.progressAfter}%`;
                return (
                  <div
                    key={`${su.questId}-${idx}`}
                    className={`rounded-lg border p-3.5 ${
                      isDanger
                        ? 'border-rose-600/55 bg-[#201314]'
                        : isWarning
                          ? 'border-orange-600/50 bg-[#221813]'
                          : su.progressAfter >= 100
                            ? 'border-amber-500/55 bg-[#221a12]'
                            : 'border-[#3B2F25] bg-[#19130F]'
                    }`}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2 text-xs">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5 text-[#BBA993]">
                          <span className="font-mono-tabular font-semibold text-amber-300">
                            攻略 ★{su.difficulty}
                          </span>
                          <span>·</span>
                          <span className="font-semibold text-[#F5EFE6]">
                            {su.partyName ?? '未派遣'}
                          </span>
                          <span>·</span>
                          <span className="font-mono-tabular">
                            経過 {su.weeksElapsedAfter}/{su.deadlineWeeks}週（残り{remaining}週）
                          </span>
                        </div>
                        <h3 className="mt-1 text-sm font-semibold text-[#F5EFE6]">
                          {su.questTitle}
                        </h3>
                      </div>
                      <span
                        className={`inline-flex shrink-0 items-center gap-1.5 text-xs font-bold ${
                          isDanger
                            ? 'text-rose-400'
                            : isWarning
                              ? 'text-orange-300'
                              : su.progressAfter >= 100
                                ? 'text-amber-300'
                                : 'text-emerald-300'
                        }`}
                      >
                        {statusLabel}
                      </span>
                    </div>

                    <div className="mt-2.5 space-y-1">
                      <div className="flex flex-wrap items-center justify-between gap-2 font-mono-tabular text-[11px] text-[#DDD0BF]">
                        <span>
                          進捗 {su.progressBefore}% → {su.progressAfter}%（
                          {su.progressGain >= 0
                            ? `+${su.progressGain}%`
                            : `${su.progressGain}%`}
                          ）
                        </span>
                        {su.combatRatio !== undefined && (
                          <span>攻略力 {su.combatRatio}%</span>
                        )}
                      </div>
                      <div className="h-2 overflow-hidden rounded-full bg-[#120D0A]">
                        <div
                          className={`h-full rounded-full ${
                            isDanger
                              ? 'bg-rose-500'
                              : su.progressAfter >= 100
                                ? 'bg-amber-500'
                                : 'bg-amber-600/85'
                          }`}
                          style={{ width: `${su.progressAfter}%` }}
                        />
                      </div>
                    </div>

                    <div className="mt-2.5 space-y-1 rounded-md border border-[#2E241C] bg-[#140F0C] p-2.5">
                      {su.detailLines.map((line, i) => (
                        <p
                          key={i}
                          className="text-xs leading-relaxed text-[#E2D5C4]"
                        >
                          {line}
                        </p>
                      ))}
                    </div>

                    <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-[#342820] pt-2 font-mono-tabular text-[11px] text-[#BBA993]">
                      {su.counterFatigue > 0 && (
                        <>
                          <span>
                            反撃疲労 +{su.counterFatigue}%
                            {su.fatigueAfter !== undefined
                              ? `（疲労 ${su.fatigueAfter}%）`
                              : ''}
                          </span>
                          <span>·</span>
                        </>
                      )}
                      <span
                        className={
                          su.threatDelta > 0 ? 'text-orange-300' : 'text-emerald-300'
                        }
                      >
                        脅威 {su.threatDelta > 0 ? `+${su.threatDelta}%` : `${su.threatDelta}%`}
                      </span>
                      {su.reputationDelta !== 0 && (
                        <>
                          <span>·</span>
                          <span
                            className={
                              su.reputationDelta > 0
                                ? 'text-emerald-300'
                                : 'text-rose-400'
                            }
                          >
                            評判 {su.reputationDelta > 0 ? `+${su.reputationDelta}` : su.reputationDelta}
                          </span>
                        </>
                      )}
                      {su.developmentLoss && (
                        <>
                          <span>·</span>
                          <span className="text-rose-400">
                            {DEVELOPMENT_SECTOR_META[su.developmentLoss.sector].label} -
                            {su.developmentLoss.amount}
                          </span>
                        </>
                      )}
                      {su.injuryDaysInflicted > 0 && (
                        <>
                          <span>·</span>
                          <span className="text-orange-300">
                            療養 {su.injuryDaysInflicted}週
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Completed / Returned Resolutions */}
          {report.resolutions.length > 0 && (
            <div className="space-y-3">
              {report.resolutions.map((res) => {
                const meta = OUTCOME_LABEL[res.outcome];
                const OutcomeIcon =
                  res.outcome === 'great_success'
                    ? Sparkles
                    : res.outcome === 'success'
                      ? CheckCircle2
                      : res.outcome === 'failure'
                        ? AlertTriangle
                        : Skull;

                return (
                  <div
                    key={res.partyId}
                    className="rounded-lg border border-[#3B2F25] bg-[#19130F] p-4"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <div className="flex flex-wrap items-center gap-2 text-xs text-[#BBA993]">
                          <span className="font-mono-tabular font-semibold text-amber-300">
                            {res.isSiege ? '攻略難易度' : '合成難易度'} ★
                            {res.combinedDifficulty}
                          </span>
                          <span>·</span>
                          <span className="font-mono-tabular">
                            {res.isSiege
                              ? `攻略 ${res.siegeWeeksSpent ?? res.totalDays}週（進捗 ${res.siegeProgressBefore ?? 0}% → ${res.siegeProgressAfter ?? 100}%）`
                              : `${res.quests.length}件（所要 ${res.totalDays}週 · 性格一致 ${res.matchedElementsCount}/${res.quests.length}）`}
                          </span>
                          <span>·</span>
                          <span className="font-mono-tabular">
                            {res.isSiege ? '攻略力' : '成功率'} {res.successRateUsed}%
                          </span>
                        </div>
                        <h3 className="mt-1 text-base font-semibold text-[#F5EFE6]">
                          {res.partyName}（{res.memberCount}名）
                        </h3>
                      </div>

                      <div className={`inline-flex items-center gap-1.5 text-sm font-bold ${meta.colorClass}`}>
                        <OutcomeIcon size={16} aria-hidden="true" />
                        <span>{meta.text}</span>
                      </div>
                    </div>

                    <div className="mt-3 space-y-1.5 rounded-md border border-[#2E241C] bg-[#140F0C] p-3">
                      {res.detailLines.map((line, i) => (
                        <p key={i} className="text-xs leading-relaxed text-[#E2D5C4]">
                          {line}
                        </p>
                      ))}
                      {res.outcome === 'failure' && (
                        <div className="space-y-1">
                          <p
                            className={`text-xs font-medium ${
                              res.failureSeverity === 'severe'
                                ? 'text-rose-300'
                                : 'text-orange-300'
                            }`}
                          >
                            {res.failureSeverity === 'severe'
                              ? '【重傷敗退】'
                              : res.failureSeverity === 'moderate'
                                ? '【敗退】'
                                : '【軽傷撤退】'}
                            負傷のため {res.injuryDaysInflicted}週間の療養に入ります（取り分なし）。
                          </p>
                          {res.lostEquipmentName && (
                            <p className="text-xs font-semibold text-rose-300">
                              ※ 装備喪失：{res.lostEquipmentSlotLabel ?? '装備'}「{res.lostEquipmentName}」を紛失しました。
                            </p>
                          )}
                        </div>
                      )}
                      {(res.outcome === 'failure' || res.outcome === 'wiped_out') &&
                        res.quests.some((q) => q.isPersistent) && (
                          <p className="text-xs font-semibold text-rose-300">
                            ※ 残留依頼・重要任務が含まれていたため、翌週の依頼束に再び残ります。
                          </p>
                        )}
                    </div>

                    {(res.equipmentGains?.length ?? 0) > 0 && (
                      <div className="mt-2.5 space-y-1 rounded-md border border-emerald-700/40 bg-emerald-950/20 px-3 py-2 text-xs">
                        {res.equipmentGains!.map((eg, idx) => (
                          <div
                            key={`${eg.item.id}-${idx}`}
                            className="flex flex-wrap items-center justify-between gap-2 text-emerald-200"
                          >
                            <span className="inline-flex items-center gap-1.5 font-semibold">
                              <Shield size={12} className="text-emerald-300" aria-hidden="true" />
                              <span>
                                {eg.item.name}（{EQUIPMENT_SLOT_META[eg.item.slot].slotLabel} · +
                                {eg.item.power}）
                              </span>
                            </span>
                            <span className="text-[11px] text-emerald-100/90">
                              {eg.equipped
                                ? `${eg.memberName}が装備${eg.replacedItemName ? `（旧:${eg.replacedItemName}）` : ''}`
                                : `売却換金 +${eg.salvageGold ?? 0}G`}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}

                    <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-[#2E241C] pt-2.5 text-xs font-mono-tabular text-[#BBA993]">
                      <span>取り分 +{res.goldEarned} G</span>
                      <span>·</span>
                      <span>発展度 +{res.prosperityEarned}</span>
                      {(res.materialsEarned ?? 0) > 0 && (
                        <>
                          <span>·</span>
                          <span className="text-emerald-300">
                            資材 +{res.materialsEarned}
                          </span>
                        </>
                      )}
                      <span>·</span>
                      <span
                        className={
                          res.reputationDelta >= 0 ? 'text-emerald-300' : 'text-rose-400'
                        }
                      >
                        評判 {res.reputationDelta >= 0 ? `+${res.reputationDelta}` : res.reputationDelta}
                      </span>
                      {res.threatDelta !== 0 && (
                        <>
                          <span>·</span>
                          <span
                            className={
                              res.threatDelta < 0 ? 'text-emerald-300' : 'text-orange-300'
                            }
                          >
                            脅威 {res.threatDelta > 0 ? `+${res.threatDelta}%` : `${res.threatDelta}%`}
                          </span>
                        </>
                      )}
                      <span>·</span>
                      <span>経験値 +{res.expEarned} EXP</span>
                      {(res.fatigueDelta ?? 0) > 0 && (
                        <>
                          <span>·</span>
                          <span className="text-orange-300">
                            疲労 +{res.fatigueDelta}%
                          </span>
                        </>
                      )}
                      {(res.bondDelta ?? 0) > 0 && (
                        <>
                          <span>·</span>
                          <span className="text-sky-300">絆 +{res.bondDelta}</span>
                        </>
                      )}
                      {typeof res.satisfactionDelta === 'number' &&
                        res.satisfactionDelta !== 0 && (
                          <>
                            <span>·</span>
                            <span
                              className={
                                res.satisfactionDelta > 0
                                  ? 'text-emerald-300'
                                  : 'font-semibold text-orange-300'
                              }
                            >
                              満足{' '}
                              {res.satisfactionDelta > 0
                                ? `+${res.satisfactionDelta}`
                                : res.satisfactionDelta}
                            </span>
                          </>
                        )}
                      {res.leveledUp && (
                        <>
                          <span>·</span>
                          <span className="font-bold text-amber-300">
                            成長！ Lv.{res.partyLevelBefore} → Lv.{res.partyLevelAfter}
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Surrounding Survey Dispatches */}
          {(report.surveyResolutions?.length ?? 0) > 0 && (
            <div className="space-y-2.5 rounded-lg border border-emerald-700/45 bg-emerald-950/20 p-4">
              <div className="flex items-center gap-2 text-xs font-semibold text-emerald-300">
                <MapPinned size={14} aria-hidden="true" />
                <span>周辺地域の調査・開拓報告</span>
              </div>
              <div className="space-y-2">
                {report.surveyResolutions!.map((sr) => (
                  <div
                    key={`${sr.partyId}-${sr.regionId}`}
                    className="rounded-md border border-emerald-800/35 bg-[#141a16] p-3 text-xs space-y-1.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <PartyEmblem element={sr.partyElement} size={20} />
                        <span className="font-semibold text-[#F5EFE6]">
                          {sr.partyName}
                        </span>
                        <span className="text-[#bba993]">→ {sr.regionName}</span>
                      </div>
                      <span className="font-mono-tabular font-semibold text-emerald-300">
                        進捗 {sr.progressBefore}% → {sr.progressAfter}%
                        {sr.milestoneCompleted ? '（開拓完了！）' : ''}
                      </span>
                    </div>
                    <p className="text-[#D7E5DA]">{sr.detailLine}</p>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono-tabular text-[11px] text-[#bba993]">
                      <span className="text-emerald-300">資材 +{sr.materialsEarned}</span>
                      <span>·</span>
                      <span className="text-amber-300">+{sr.goldEarned}G</span>
                      <span>·</span>
                      <span>+{sr.expEarned} EXP</span>
                      {typeof sr.satisfactionDelta === 'number' &&
                        sr.satisfactionDelta !== 0 && (
                          <>
                            <span>·</span>
                            <span
                              className={
                                sr.satisfactionDelta > 0
                                  ? 'text-emerald-300'
                                  : 'text-orange-300'
                              }
                            >
                              満足{' '}
                              {sr.satisfactionDelta > 0
                                ? `+${sr.satisfactionDelta}`
                                : sr.satisfactionDelta}
                            </span>
                          </>
                        )}
                      {sr.equipmentGained && (
                        <>
                          <span>·</span>
                          <span className="text-emerald-200">
                            {sr.equipmentGained.equipped
                              ? `装備獲得: ${sr.equipmentGained.item.name}`
                              : `発見品換金 +${sr.equipmentGained.salvageGold ?? 0}G`}
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Ongoing Multi-Day Missions */}
          {report.ongoingMissions.length > 0 && (
            <div className="space-y-2.5">
              <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-300">
                <Compass size={14} aria-hidden="true" />
                <span>遠征継続中のパーティー（翌週以降に帰還）</span>
              </p>
              {report.ongoingMissions.map((m) => (
                <div
                  key={m.partyId}
                  className="rounded-lg border border-sky-800/40 bg-sky-950/20 p-3.5 space-y-1.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-[#F5EFE6]">
                      {m.partyName}（全{m.totalDays}週行程）
                    </span>
                    <span className="font-mono-tabular font-semibold text-sky-300">
                      帰還まであと {m.daysRemaining}週
                    </span>
                  </div>
                  <p className="text-xs leading-relaxed text-[#D7E3EE]">
                    {m.detailLine}
                  </p>
                </div>
              ))}
            </div>
          )}

          {/* Reputation departures */}
          {report.reputationDepartures.length > 0 && (
            <div className="rounded-lg border border-rose-700/50 bg-rose-950/25 p-4 space-y-2">
              <div className="flex items-center gap-2 text-xs font-semibold text-rose-300">
                <UserMinus size={14} aria-hidden="true" />
                <span>ギルド評判不足による離脱</span>
              </div>
              <div className="space-y-1.5">
                {report.reputationDepartures.map((d) => (
                  <p key={d.partyId} className="text-xs text-rose-200">
                    {d.partyName}（Lv.{d.partyLevel}）はギルド評判（{report.reputationAfter}）が要求評判（{d.requiredReputation}）を下回ったため、見切りをつけて街を去りました。
                  </p>
                ))}
              </div>
            </div>
          )}

          {/* Satisfaction departures */}
          {(report.satisfactionDepartures?.length ?? 0) > 0 && (
            <div className="rounded-lg border border-rose-600/60 bg-rose-950/35 p-4 space-y-2">
              <div className="flex items-center gap-2 text-xs font-semibold text-rose-300">
                <UserMinus size={14} aria-hidden="true" />
                <span>満足度低下による離脱</span>
              </div>
              <div className="space-y-1.5">
                {report.satisfactionDepartures!.map((d) => (
                  <p key={d.partyId} className="text-xs text-rose-200">
                    {d.partyName}（Lv.{d.partyLevel}）は格下依頼への不満などにより満足度が{' '}
                    <strong className="font-mono-tabular text-rose-300">
                      {d.satisfaction}
                    </strong>{' '}
                    （離脱率 {d.departureChancePct}%）まで低下し、ギルドから離脱しました（評判 -4）。
                  </p>
                ))}
              </div>
            </div>
          )}

          {/* Factions & Facilities summary */}
          {((report.factionDeltas &&
            FACTION_ORDER.some((f) => (report.factionDeltas?.[f] ?? 0) !== 0)) ||
            (report.facilitySummaryLines?.length ?? 0) > 0) && (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {report.factionDeltas &&
                FACTION_ORDER.some(
                  (f) => (report.factionDeltas?.[f] ?? 0) !== 0
                ) && (
                  <div className="rounded-lg border border-[#3B2F25] bg-[#19130F] p-3.5 text-xs space-y-1.5">
                    <div className="flex items-center gap-1.5 font-semibold text-[#E8DBC9]">
                      <Handshake size={14} className="text-amber-300" aria-hidden="true" />
                      <span>勢力信用の変動</span>
                    </div>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono-tabular">
                      {FACTION_ORDER.map((fId) => {
                        const delta = report.factionDeltas?.[fId] ?? 0;
                        if (delta === 0) return null;
                        return (
                          <span key={fId} className="text-[#DDD0BF]">
                            {FACTION_META[fId].name}{' '}
                            <strong
                              className={
                                delta > 0 ? 'text-emerald-300' : 'text-rose-300'
                              }
                            >
                              {delta > 0 ? `+${delta}` : delta}
                            </strong>
                          </span>
                        );
                      })}
                    </div>
                  </div>
                )}

              {(report.facilitySummaryLines?.length ?? 0) > 0 && (
                <div className="rounded-lg border border-[#3B2F25] bg-[#19130F] p-3.5 text-xs space-y-1.5">
                  <div className="flex items-center gap-1.5 font-semibold text-[#E8DBC9]">
                    <Hammer size={14} className="text-amber-300" aria-hidden="true" />
                    <span>ギルド施設効果</span>
                  </div>
                  <ul className="space-y-1 text-[#BBA993]">
                    {report.facilitySummaryLines!.map((line, idx) => (
                      <li key={idx}>{line}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}

          {(report.sanctuaryWardNotes?.length ?? 0) > 0 && (
            <div className="rounded-lg border border-emerald-500/55 bg-emerald-950/30 p-3.5 text-xs space-y-1.5">
              <div className="font-bold text-emerald-200">
                聖堂の加護（週1発動）
              </div>
              <ul className="space-y-1 text-emerald-100/90">
                {report.sanctuaryWardNotes!.map((note, idx) => (
                  <li key={idx}>{note}</li>
                ))}
              </ul>
            </div>
          )}

          {(report.overworkedPartyAlerts?.length ?? 0) > 0 && (
            <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-lg border border-rose-500/60 bg-rose-950/35 p-3.5 text-xs">
              <div className="min-w-0 space-y-1">
                <div className="flex items-center gap-1.5 font-bold text-rose-200">
                  <AlertTriangle size={14} className="text-rose-400" aria-hidden="true" />
                  <span>過労状態の部隊（疲労{OVERWORK_FATIGUE_THRESHOLD}%+）</span>
                </div>
                <p className="text-rose-100/90">
                  {report.overworkedPartyAlerts!
                    .map((a) => `${a.partyName}（${a.fatigue}%）`)
                    .join('・')}
                  ：疲労が高いと成功率が下がり、負傷期間も延びます。
                  {canUpgradeFatigueFacility && onOpenFacilities
                    ? '翌週へ進む前に救護室・酒場・温泉を拡張できます。'
                    : ''}
                </p>
              </div>
              {canUpgradeFatigueFacility && onOpenFacilities && (
                <button
                  type="button"
                  onClick={onOpenFacilities}
                  className="inline-flex min-h-[36px] shrink-0 items-center gap-1.5 rounded-md border border-amber-400/70 bg-amber-600/25 px-3 text-xs font-bold text-amber-100 hover:bg-amber-600/40"
                >
                  <Hammer size={13} aria-hidden="true" />
                  <span>施設を強化してから翌週へ →</span>
                </button>
              )}
            </div>
          )}

          {/* Idle party rest & training updates */}
          {report.idleUpdates.length > 0 && (
            <div className="rounded-lg border border-[#3B2F25] bg-[#19130F] p-4 space-y-2">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#D8CBB9]">
                <Sparkles size={14} className="text-amber-300" aria-hidden="true" />
                <span>ギルド休養・訓練報告（待機部隊）</span>
              </div>
              <div className="space-y-1.5">
                {report.idleUpdates.map((u) => (
                  <div
                    key={u.partyId}
                    className="flex flex-wrap items-center justify-between gap-2 text-xs"
                  >
                    <span className="font-medium text-[#F5EFE6]">
                      {u.partyName}
                      {u.leveledUp && u.partyLevelAfter && (
                        <span className="ml-1.5 font-mono-tabular font-bold text-amber-300">
                          Lv.{u.partyLevelAfter}昇格!
                        </span>
                      )}
                    </span>
                    <span className="font-mono-tabular text-[#BBA993]">
                      疲労 {u.fatigueBefore}% →{' '}
                      <strong className="text-emerald-300">{u.fatigueAfter}%</strong>
                      {' · '}士気 {u.moraleBefore} →{' '}
                      <strong className="text-amber-300">{u.moraleAfter}</strong>
                      {' · '}絆 <strong className="text-sky-300">+{u.bondGain}</strong>
                      {' · '}訓練{' '}
                      <strong className="text-[#E8DBC9]">
                        +{u.trainingExpGained}EXP
                      </strong>
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="flex shrink-0 flex-col gap-2.5 border-t border-[#3A2E24] bg-[#1B1511] px-4 pt-3 pb-[max(0.875rem,env(safe-area-inset-bottom))] sm:flex-row sm:items-center sm:justify-between sm:px-6 sm:py-4">
          <p className="text-[11px] sm:text-xs text-[#A89681]">
            {report.carriedPersistentCount > 0
              ? `残留依頼・重要任務 ${report.carriedPersistentCount}枚は翌週も残り、他 ${report.discardedDeskCount}枚は整理されます${
                  report.expiredRecurringCount
                    ? `（掲載期限切れ ${report.expiredRecurringCount}枚を回収）`
                    : ''
                }`
              : report.discardedDeskCount === 0
                ? '手元の残り依頼表はなく、翌週新しい依頼が届きます'
                : `机上の残り依頼表 ${report.discardedDeskCount}枚は整理され、翌週新しい依頼が届きます`}
          </p>
          <button
            type="button"
            onClick={onProceed}
            className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-lg bg-amber-600 px-5 text-sm font-semibold text-white transition-colors hover:bg-amber-500 sm:h-11 sm:min-h-0 sm:w-auto whitespace-nowrap shrink-0"
          >
            <span>次の週へ進む</span>
            <ArrowRight size={16} aria-hidden="true" />
          </button>
        </div>
      </motion.div>
    </div>
  );
}
