import {
  AlertTriangle,
  ArrowRight,
  Award,
  BookOpen,
  Building2,
  CheckCircle2,
  Clock,
  Compass,
  ShieldAlert,
  Skull,
  Sparkles,
  Ticket,
  UserMinus,
} from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { DayReport, DispatchOutcome } from '../types/game';
import { getThreatStage, getTownStage } from '../utils/gameLogic';
import { ElementSymbol, PartyEmblem } from './AttributeIcon';

interface RoundSummaryModalProps {
  report: DayReport | null;
  onProceed: () => void;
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

export function RoundSummaryModal({ report, onProceed }: RoundSummaryModalProps) {
  const reduceMotion = useReducedMotion();

  if (!report) return null;

  const leveledTown = report.townLevelAfter > report.townLevelBefore;
  const newStage = getTownStage(report.townLevelAfter);
  const threatStage = getThreatStage(report.threatAfter);
  const nothingHappened =
    report.resolutions.length === 0 && report.ongoingMissions.length === 0;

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
              {report.day}日目 · 夕方の帰還・経過報告
            </p>
            <h2 id="round-summary-title" className="font-display text-lg font-bold sm:text-xl">
              本日の明細と受付日誌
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
              <strong className="text-emerald-400">
                +{report.totalProsperityDelta}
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
          </div>
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto overscroll-contain p-4 desk-scroll sm:p-6">
          {/* Daily Receptionist Diary */}
          <div className="parchment-sheet rounded-lg border border-[#C6B193] p-4">
            <div className="mb-1.5 flex items-center gap-2 text-xs font-bold text-[#4A3828]">
              <BookOpen size={14} aria-hidden="true" />
              <span>本日の受付日誌（{report.day}日目）</span>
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
                </div>
              </div>
            </div>
          )}

          {/* Reputation & Threat summary block */}
          {(report.reputationNotes.length > 0 ||
            report.threatNotes.length > 0 ||
            report.securityDeductionGold > 0) && (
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
                  <p className="text-[#8E7D6A]">本日の評判変動はありません。</p>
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
                  <p className="text-[#8E7D6A]">本日の脅威度変動はありません。</p>
                )}
                {report.securityDeductionGold > 0 && (
                  <p className="text-orange-300">
                    ※ 治安悪化に伴う警備・復旧費として収入から {report.securityDeductionGold} G が差し引かれました。
                  </p>
                )}
              </div>
            </div>
          )}

          {nothingHappened && (
            <div className="rounded-lg border border-[#3A2E24] bg-[#19130F] p-4 text-center text-sm text-[#CBBAA5]">
              <p>本日は新規の派遣および帰還報告はありませんでした。</p>
              {report.unrestReputationPenalty > 0 && (
                <p className="mt-1.5 text-xs text-rose-400">
                  待機可能な冒険者を遊ばせたため、ギルドの評判が低下しました（評判 -{report.unrestReputationPenalty}）。
                </p>
              )}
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
                            合成難易度 ★{res.combinedDifficulty}
                          </span>
                          <span>·</span>
                          <span className="font-mono-tabular">
                            {res.quests.length}件（所要 {res.totalDays}日 · 性格一致 {res.matchedElementsCount}/{res.quests.length}）
                          </span>
                          <span>·</span>
                          <span className="font-mono-tabular">
                            成功率 {res.successRateUsed}%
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
                        <p className="text-xs font-medium text-orange-300">
                          負傷のため {res.injuryDaysInflicted}日間の療養に入ります（取り分なし）。
                        </p>
                      )}
                      {(res.outcome === 'failure' || res.outcome === 'wiped_out') &&
                        res.quests.some((q) => q.isPersistent) && (
                          <p className="text-xs font-semibold text-rose-300">
                            ※ 権力者からの依頼が含まれていたため、翌日の依頼束に再び残ります。
                          </p>
                        )}
                    </div>

                    <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-[#2E241C] pt-2.5 text-xs font-mono-tabular text-[#BBA993]">
                      <span>取り分 +{res.goldEarned} G</span>
                      <span>·</span>
                      <span>発展度 +{res.prosperityEarned}</span>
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
                      {res.patienceRecovered && (
                        <>
                          <span>·</span>
                          <span className="text-emerald-300">生活余裕全快</span>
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

          {/* Ongoing Multi-Day Missions */}
          {report.ongoingMissions.length > 0 && (
            <div className="space-y-2.5">
              <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-300">
                <Compass size={14} aria-hidden="true" />
                <span>遠征継続中のパーティー（翌日以降に帰還）</span>
              </p>
              {report.ongoingMissions.map((m) => (
                <div
                  key={m.partyId}
                  className="rounded-lg border border-sky-800/40 bg-sky-950/20 p-3.5 space-y-1.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-[#F5EFE6]">
                      {m.partyName}（全{m.totalDays}日行程）
                    </span>
                    <span className="font-mono-tabular font-semibold text-sky-300">
                      帰還まであと {m.daysRemaining}日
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

          {/* Idle party patience updates */}
          {report.idleUpdates.length > 0 && (
            <div className="rounded-lg border border-[#3B2F25] bg-[#19130F] p-4 space-y-2">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#D8CBB9]">
                <Clock size={14} className="text-amber-300" aria-hidden="true" />
                <span>未派遣パーティーの暮らし状況</span>
              </div>
              <div className="space-y-1.5">
                {report.idleUpdates.map((u) => (
                  <div
                    key={u.partyId}
                    className="flex flex-wrap items-center justify-between gap-2 text-xs"
                  >
                    <span className="font-medium text-[#F5EFE6]">{u.partyName}</span>
                    {u.departed ? (
                      <span className="inline-flex items-center gap-1 font-semibold text-rose-400">
                        <UserMinus size={13} aria-hidden="true" />
                        <span>仕事がなく暮らしが立ち行かず、街を去りました（評判 -6）</span>
                      </span>
                    ) : (
                      <span
                        className={`font-mono-tabular ${
                          u.patienceAfter <= 1 ? 'font-semibold text-orange-300' : 'text-[#BBA993]'
                        }`}
                      >
                        仕事なしでも暮らせる日数: {u.patienceBefore}日 → 残り {u.patienceAfter}日
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="flex shrink-0 flex-col gap-2.5 border-t border-[#3A2E24] bg-[#1B1511] px-4 pt-3 pb-[max(0.875rem,env(safe-area-inset-bottom))] sm:flex-row sm:items-center sm:justify-between sm:px-6 sm:py-4">
          <p className="text-[11px] sm:text-xs text-[#A89681]">
            {report.carriedPersistentCount > 0
              ? `権力者からの依頼 ${report.carriedPersistentCount}枚は翌朝も残り、他 ${report.discardedDeskCount}枚は廃棄されます`
              : report.discardedDeskCount === 0
                ? '手元の残り依頼表はなく、翌朝新たに8枚配られます'
                : `机上の残り依頼表 ${report.discardedDeskCount}枚は廃棄され、翌朝新たに8枚配られます`}
          </p>
          <button
            type="button"
            onClick={onProceed}
            className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-lg bg-amber-600 px-5 text-sm font-semibold text-white transition-colors hover:bg-amber-500 sm:h-11 sm:min-h-0 sm:w-auto whitespace-nowrap shrink-0"
          >
            <span>次の日へ進む</span>
            <ArrowRight size={16} aria-hidden="true" />
          </button>
        </div>
      </motion.div>
    </div>
  );
}
