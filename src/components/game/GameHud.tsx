import {
  Award,
  Coins,
  Hammer,
  Package,
  ShieldAlert,
  Ticket,
  TrendingUp,
  Users,
} from 'lucide-react';
import { StatMeter } from './StatMeter';

type Tone = 'brass' | 'positive' | 'warning' | 'danger' | 'muted';

function reputationTone(reputation: number): Tone {
  if (reputation < 25) return 'danger';
  if (reputation < 50) return 'warning';
  if (reputation < 75) return 'brass';
  return 'positive';
}

function threatTone(threat: number): Tone {
  if (threat >= 75) return 'danger';
  if (threat >= 50) return 'warning';
  if (threat >= 25) return 'brass';
  return 'positive';
}

interface GameHudProps {
  day: number;
  gold: number;
  materials: number;
  townLevel: number;
  currentStageTitle: string;
  prosperity: number;
  prosperityGoal: number | null;
  reputation: number;
  repLabel: string;
  repColorClass: string;
  repPenaltyGold: number;
  threat: number;
  threatLabel: string;
  threatColorClass: string;
  freeRecruitTickets: number;
  partiesLength: number;
  readyPartyCount: number;
  ongoingPartyCount: number;
  onOpenRecords: () => void;
  onOpenFacilities?: () => void;
}

export function DesktopHud({
  day,
  gold,
  materials,
  townLevel,
  currentStageTitle,
  prosperity,
  prosperityGoal,
  reputation,
  repLabel,
  repColorClass,
  repPenaltyGold,
  threat,
  threatLabel,
  threatColorClass,
  freeRecruitTickets,
  partiesLength,
  readyPartyCount,
  ongoingPartyCount,
  onOpenRecords,
  onOpenFacilities,
}: GameHudProps) {
  const devPct = prosperityGoal
    ? Math.min(100, Math.round((prosperity / prosperityGoal) * 100))
    : 100;

  return (
    <div className="relative z-20 hidden shrink-0 items-center gap-4 border-b border-[#342820] bg-[#19130f]/95 px-4 py-2 lg:flex">
      <div className="flex shrink-0 flex-col">
        <span className="font-mono-tabular text-[13px] font-bold text-amber-300">
          第{day}週 · 受付
        </span>
        <span className="text-[10px] text-[#9c8b78]">
          Lv.{townLevel} {currentStageTitle}
        </span>
      </div>

      <div className="grid min-w-0 flex-1 grid-cols-3 gap-3">
        <StatMeter
          label="発展度"
          value={
            <>
              {prosperity}
              {prosperityGoal ? (
                <span className="text-[10px] font-normal text-[#9c8b78]">
                  /{prosperityGoal}
                </span>
              ) : (
                <span className="text-[10px] font-normal text-[#9c8b78]">最大</span>
              )}
            </>
          }
          pct={devPct}
          tone="positive"
          icon={<TrendingUp size={12} className="text-emerald-400" aria-hidden="true" />}
        />
        <StatMeter
          label="評判"
          value={
            <>
              {reputation}
              <span className={`text-[10px] font-semibold ${repColorClass}`}>
                {repLabel}
              </span>
              {repPenaltyGold > 0 && (
                <span className="text-[10px] font-normal text-[#9c8b78]">
                  -{repPenaltyGold}G/週
                </span>
              )}
            </>
          }
          pct={reputation}
          tone={reputationTone(reputation)}
          icon={<Award size={12} aria-hidden="true" />}
          onClick={onOpenRecords}
          ariaLabel={`評判 ${reputation}。記録を開く`}
        />
        <StatMeter
          label="脅威度"
          value={
            <>
              {threat}%
              <span className={`text-[10px] font-semibold ${threatColorClass}`}>
                {threatLabel}
              </span>
            </>
          }
          pct={threat}
          tone={threatTone(threat)}
          icon={<ShieldAlert size={12} aria-hidden="true" />}
          onClick={onOpenRecords}
          ariaLabel={`脅威度 ${threat}%。記録を開く`}
        />
      </div>

      <div className="flex shrink-0 items-center gap-3 border-l border-[#342820] pl-3 font-mono-tabular text-xs">
        <span className="inline-flex items-center gap-1 font-bold text-amber-300">
          <Coins size={13} aria-hidden="true" />
          {gold} G
        </span>
        <span
          className="inline-flex items-center gap-1 font-semibold text-sky-300"
          title="開拓資材（ギルド施設の建設・強化に使用）"
        >
          <Package size={12} aria-hidden="true" />
          {materials} 資材
        </span>
        {freeRecruitTickets > 0 && (
          <span className="inline-flex items-center gap-1 font-semibold text-emerald-300">
            <Ticket size={12} aria-hidden="true" />
            {freeRecruitTickets}回
          </span>
        )}
        <span className="inline-flex items-center gap-1 text-[#d8cbb9]">
          <Users size={12} className="text-amber-400" aria-hidden="true" />
          待機 {readyPartyCount} · 遠征 {ongoingPartyCount}/{partiesLength}
        </span>
        {onOpenFacilities && (
          <button
            type="button"
            onClick={onOpenFacilities}
            className="inline-flex min-h-[34px] items-center gap-1 rounded-md border border-amber-500/45 bg-panel-raised px-2 text-[11px] font-semibold text-amber-100 hover:border-amber-400/80"
          >
            <Hammer size={12} className="text-amber-300" aria-hidden="true" />
            <span>施設強化</span>
          </button>
        )}
      </div>
    </div>
  );
}

export function MobileHud({
  day,
  gold,
  materials,
  prosperity,
  prosperityGoal,
  reputation,
  repLabel,
  repColorClass,
  threat,
  threatLabel,
  threatColorClass,
  freeRecruitTickets,
  partiesLength,
  readyPartyCount,
  onOpenRecords,
}: GameHudProps) {
  const devPct = prosperityGoal
    ? Math.min(100, Math.round((prosperity / prosperityGoal) * 100))
    : 100;

  return (
    <div className="sticky top-0 z-20 border-b border-[#342820] bg-[#19130f]/98 px-2.5 py-1.5 lg:hidden">
      <div className="flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-baseline gap-2">
          <span className="font-mono-tabular text-xs font-bold text-amber-300 whitespace-nowrap">
            第{day}週
          </span>
          <span className="font-mono-tabular text-sm font-bold text-amber-200 whitespace-nowrap">
            {gold} G
          </span>
          <span className="font-mono-tabular text-[11px] font-semibold text-sky-300 whitespace-nowrap">
            資材{materials}
          </span>
          {freeRecruitTickets > 0 && (
            <span className="inline-flex items-center gap-0.5 font-mono-tabular text-[10px] font-semibold text-emerald-300 whitespace-nowrap">
              <Ticket size={10} aria-hidden="true" />
              {freeRecruitTickets}
            </span>
          )}
        </div>
        <span className="shrink-0 font-mono-tabular text-[10px] text-[#d8cbb9]">
          待機 {readyPartyCount}/{partiesLength}組
        </span>
      </div>

      <div className="mt-1 grid grid-cols-3 gap-2">
        <StatMeter
          label="発展度"
          value={prosperity}
          pct={devPct}
          tone="positive"
          compact
        />
        <StatMeter
          label="評判"
          value={
            <>
              {reputation}
              <span className={`text-[9px] ${repColorClass}`}>{repLabel}</span>
            </>
          }
          pct={reputation}
          tone={reputationTone(reputation)}
          compact
          onClick={onOpenRecords}
          ariaLabel={`評判 ${reputation}。記録を開く`}
        />
        <StatMeter
          label="脅威"
          value={
            <>
              {threat}%
              <span className={`text-[9px] ${threatColorClass}`}>{threatLabel}</span>
            </>
          }
          pct={threat}
          tone={threatTone(threat)}
          compact
          onClick={onOpenRecords}
          ariaLabel={`脅威度 ${threat}%。記録を開く`}
        />
      </div>
    </div>
  );
}
