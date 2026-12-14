import { ListChecks, Stamp, Users } from 'lucide-react';
import { GameButton } from './GameButton';

interface CommandBarProps {
  assignedQuestCount: number;
  assignedPartyCount: number;
  canAutoAssign: boolean;
  isAutoAssignUnlocked: boolean;
  onAutoAssign: () => void;
  canDispatch: boolean;
  onNextDay: () => void;
  ctaLabel: string;
}

export function CommandBar({
  assignedQuestCount,
  assignedPartyCount,
  canAutoAssign,
  isAutoAssignUnlocked,
  onAutoAssign,
  canDispatch,
  onNextDay,
  ctaLabel,
}: CommandBarProps) {
  return (
    <div className="relative z-30 hidden shrink-0 items-center justify-between gap-3 border-t border-[#342820] bg-[#19130f]/98 px-4 py-2 lg:flex">
      <div className="flex min-w-0 items-center gap-3">
        <span className="inline-flex items-center gap-1.5 font-mono-tabular text-xs font-semibold text-amber-200">
          <Users size={14} className="text-amber-400" aria-hidden="true" />
          割当 {assignedQuestCount}件
          <span className="text-[#9c8b78]">/ {assignedPartyCount}組</span>
        </span>
        <span className="text-[11px] text-[#9c8b78]">
          {assignedQuestCount > 0
            ? 'この内容で派遣できます'
            : '依頼カードを部隊へ渡してください'}
        </span>
        <GameButton
          size="sm"
          variant="secondary"
          onClick={onAutoAssign}
          disabled={!canAutoAssign}
          title={
            isAutoAssignUnlocked
              ? '成功率80%前後を目安に未割当の待機部隊へ自動で割り振ります'
              : '街Lv.2で解放されます'
          }
        >
          <ListChecks size={13} className="text-amber-400" aria-hidden="true" />
          <span>
            {isAutoAssignUnlocked ? '自動割り振り' : '自動割り振り（Lv.2〜）'}
          </span>
        </GameButton>
      </div>

      <GameButton
        size="md"
        variant="primary"
        onClick={onNextDay}
        disabled={!canDispatch}
        className="!px-5"
      >
        <Stamp size={15} aria-hidden="true" />
        <span>{ctaLabel}</span>
      </GameButton>
    </div>
  );
}
