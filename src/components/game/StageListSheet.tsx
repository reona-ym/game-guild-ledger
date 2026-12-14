import { CheckCircle2, ListOrdered } from 'lucide-react';
import { TOWN_STAGES } from '../../data/guildData';
import { getTownSettlementLabel, getTownStage } from '../../utils/gameLogic';
import { InfoHint } from './Panel';
import { SheetFrame } from './SheetFrame';

interface StageListSheetProps {
  open: boolean;
  onClose: () => void;
  townLevel: number;
  prosperity: number;
  onOpenHelp: () => void;
}

export function StageListSheet({
  open,
  onClose,
  townLevel,
  prosperity,
  onOpenHelp,
}: StageListSheetProps) {
  const currentStage = getTownStage(townLevel);

  return (
    <SheetFrame
      open={open}
      onClose={onClose}
      size="xl"
      title="発展段階一覧"
      titleId="stage-list-title"
      icon={<ListOrdered size={18} className="shrink-0 text-amber-400" aria-hidden="true" />}
      subtitle={`${getTownSettlementLabel(townLevel)} · 総合発展度 ${prosperity}`}
    >
      <div className="space-y-3 p-4 sm:p-6">
        <div className="rounded-lg border border-[#3a2e24] bg-[#19130f] p-3 text-xs text-[#d8cbb9]">
          現在：
          <strong className="text-amber-300">
            Lv.{townLevel} {currentStage.title}
          </strong>
          （総合発展度 {prosperity}）
          <div className="mt-1.5">
            <InfoHint onOpenHelp={onOpenHelp} label="ランクアップと低下の条件" />
          </div>
        </div>

        <div className="space-y-2">
          {TOWN_STAGES.map((stage) => {
            const unlocked = townLevel >= stage.level;
            const isCurrent = townLevel === stage.level;
            return (
              <div
                key={stage.level}
                className={`rounded-lg border p-3.5 text-xs ${
                  isCurrent
                    ? 'border-amber-500/70 bg-amber-950/30 text-ink'
                    : unlocked
                      ? 'border-amber-700/40 bg-[#1b1510] text-ink'
                      : 'border-[#332820] bg-[#16110d] text-[#8e7d6a]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    {unlocked && (
                      <CheckCircle2
                        size={14}
                        className={isCurrent ? 'text-amber-300' : 'text-emerald-400'}
                        aria-hidden="true"
                      />
                    )}
                    <span className="font-mono-tabular font-bold text-amber-300">
                      Lv.{stage.level}
                    </span>
                    <span className="font-display text-sm font-bold">{stage.title}</span>
                  </div>
                  <span className="font-mono-tabular text-[11px]">
                    {stage.minProsperity === 0
                      ? '初期段階'
                      : `必要発展度 ${stage.minProsperity}`}
                  </span>
                </div>
                <p className="mt-1 text-[11px] text-[#cbbaa5]">{stage.subtitle}</p>
                <p className="mt-1 text-[11px] font-medium text-amber-200/90">
                  {stage.unlockNote}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </SheetFrame>
  );
}
