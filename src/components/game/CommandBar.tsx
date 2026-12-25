import { ListChecks, Stamp, Swords, Users } from 'lucide-react';
import { GameButton } from './GameButton';

interface CommandBarProps {
  assignedQuestCount: number;
  assignedPartyCount: number;
  onOpenAssignments: () => void;
  canAutoAssign: boolean;
  isAutoAssignUnlocked: boolean;
  onAutoAssign: () => void;
  canDispatch: boolean;
  onNextDay: () => void;
  ctaLabel: string;
  bossAssaultCommitted?: boolean;
  bossReadyCount?: number;
}

export function CommandBar({
  assignedQuestCount,
  assignedPartyCount,
  onOpenAssignments,
  canAutoAssign,
  isAutoAssignUnlocked,
  onAutoAssign,
  canDispatch,
  onNextDay,
  ctaLabel,
  bossAssaultCommitted = false,
  bossReadyCount = 0,
}: CommandBarProps) {
  return (
    <div className="relative z-30 hidden shrink-0 items-center justify-between gap-3 border-t border-[#342820] bg-[#19130f]/98 px-4 py-2 lg:flex">
      <div className="flex min-w-0 items-center gap-3">
        {bossAssaultCommitted ? (
          <div className="inline-flex min-h-[34px] shrink-0 items-center gap-1.5 rounded-lg border border-red-500/60 bg-red-950/40 px-2.5 py-1 font-mono-tabular text-xs font-semibold text-red-200 whitespace-nowrap">
            <Swords size={14} className="text-red-400" aria-hidden="true" />
            <span>ボス総力戦 · 待機 {bossReadyCount}組 参戦予定（1週）</span>
          </div>
        ) : (
          <button
            type="button"
            onClick={onOpenAssignments}
            title="割り振り済みの依頼を確認・キャンセルする"
            className={`inline-flex min-h-[34px] shrink-0 items-center gap-1.5 rounded-lg border px-2.5 py-1 font-mono-tabular text-xs font-semibold transition-colors whitespace-nowrap ${
              assignedQuestCount > 0
                ? 'border-amber-500/50 bg-amber-950/30 text-amber-200 hover:border-amber-400 hover:bg-amber-950/50'
                : 'border-[#4a3b2f] bg-[#241b15] text-[#d8cbb9] hover:border-amber-500/50 hover:text-amber-200'
            }`}
          >
            <Users size={14} className="text-amber-400" aria-hidden="true" />
            <span>
              割当 {assignedQuestCount}件
              <span className="text-[#b8a792]"> / {assignedPartyCount}組</span>
            </span>
            {assignedQuestCount > 0 && (
              <span className="ml-0.5 text-[10px] font-medium text-amber-300/90">
                確認・戻す
              </span>
            )}
          </button>
        )}
        <span className="text-[11px] text-[#9c8b78]">
          {bossAssaultCommitted
            ? '「次の週へ」で全待機部隊による総力戦が始まります'
            : assignedQuestCount > 0
              ? 'この内容で派遣できます'
              : '依頼カードを部隊へ渡してください'}
        </span>
        <GameButton
          size="sm"
          variant="secondary"
          onClick={onAutoAssign}
          disabled={!canAutoAssign}
          title={
            bossAssaultCommitted
              ? 'ボス総力戦の予定を解除すると自動割り振りできます'
              : isAutoAssignUnlocked
                ? '成功率80%前後を目安に未割当の待機部隊へ通常依頼を自動で割り振ります（攻略依頼は対象外）'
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
        variant={bossAssaultCommitted ? 'danger' : 'primary'}
        onClick={onNextDay}
        disabled={!canDispatch}
        className="!px-5"
      >
        {bossAssaultCommitted ? (
          <Swords size={15} aria-hidden="true" />
        ) : (
          <Stamp size={15} aria-hidden="true" />
        )}
        <span>{ctaLabel}</span>
      </GameButton>
    </div>
  );
}
