import { Award, Building2, ScrollText, Stamp, Swords, Users } from 'lucide-react';

export type ActiveArea = 'desk' | 'town' | 'party' | 'records';

interface MobileDockProps {
  activeArea: ActiveArea;
  onChangeArea: (area: ActiveArea) => void;
  assignedQuestCount: number;
  assignedPartyCount: number;
  onOpenAssignments: () => void;
  canDispatch: boolean;
  onNextDay: () => void;
  injuredPartyCount: number;
  bossAssaultCommitted?: boolean;
  bossReadyCount?: number;
}

const TABS: { key: ActiveArea; label: string; icon: typeof ScrollText }[] = [
  { key: 'desk', label: '受付', icon: ScrollText },
  { key: 'town', label: '街', icon: Building2 },
  { key: 'party', label: '部隊', icon: Users },
  { key: 'records', label: '記録', icon: Award },
];

export function MobileDock({
  activeArea,
  onChangeArea,
  assignedQuestCount,
  assignedPartyCount,
  onOpenAssignments,
  canDispatch,
  onNextDay,
  injuredPartyCount,
  bossAssaultCommitted = false,
  bossReadyCount = 0,
}: MobileDockProps) {
  return (
    <div className="fixed inset-x-0 bottom-0 z-30 border-t border-[#342820] bg-frame/98 shadow-[0_-8px_24px_rgba(0,0,0,0.5)] lg:hidden">
      <div className="flex items-center justify-between gap-2 px-3 pt-2">
        {bossAssaultCommitted ? (
          <div className="min-h-[44px] min-w-0 flex-1 rounded-lg border border-red-500/60 bg-red-950/35 px-2.5 py-1 text-left">
            <p className="font-mono-tabular text-[11px] font-semibold text-red-200">
              ボス総力戦 · {bossReadyCount}組 参戦予定
            </p>
            <p className="truncate text-[9px] text-red-200/80">
              全待機PTで1日決戦へ出撃します
            </p>
          </div>
        ) : (
          <button
            type="button"
            onClick={onOpenAssignments}
            aria-label={`割当 ${assignedQuestCount}件 / ${assignedPartyCount}組を確認・キャンセル`}
            className={`min-h-[44px] min-w-0 flex-1 rounded-lg border px-2.5 py-1 text-left transition-colors active:translate-y-px ${
              assignedQuestCount > 0
                ? 'border-amber-500/50 bg-amber-950/25 hover:bg-amber-950/40'
                : 'border-[#342820] bg-[#1e1712] hover:border-[#4a3b2f]'
            }`}
          >
            <p className="font-mono-tabular text-[11px] font-semibold text-amber-200">
              割当 {assignedQuestCount}件
              <span className="text-[#b8a792]"> / {assignedPartyCount}組</span>
            </p>
            <p className="truncate text-[9px] text-[#b8a792]">
              {assignedQuestCount > 0
                ? 'タップして割当を確認・キャンセル'
                : '依頼カードを部隊へ渡してください'}
            </p>
          </button>
        )}
        <button
          type="button"
          onClick={onNextDay}
          disabled={!canDispatch}
          className={`inline-flex h-11 shrink-0 items-center gap-1.5 rounded-lg px-4 text-sm font-semibold text-white shadow-sm transition-colors active:translate-y-px disabled:bg-[#352a21] disabled:text-[#8e7d6a] ${
            bossAssaultCommitted
              ? 'bg-red-700 hover:bg-red-600'
              : 'bg-brass hover:bg-brass-soft'
          }`}
        >
          {bossAssaultCommitted ? (
            <Swords size={15} aria-hidden="true" />
          ) : (
            <Stamp size={15} aria-hidden="true" />
          )}
          <span>{bossAssaultCommitted ? '総力戦へ' : '次の日へ'}</span>
        </button>
      </div>

      <nav
        aria-label="主要画面の切り替え"
        className="mt-1 grid grid-cols-4 border-t border-[#241c16]"
        style={{ paddingBottom: 'max(0.25rem, env(safe-area-inset-bottom))' }}
      >
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeArea === tab.key;
          const injuredCount =
            tab.key === 'party' ? Math.min(injuredPartyCount, 3) : 0;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => onChangeArea(tab.key)}
              aria-current={isActive ? 'page' : undefined}
              aria-label={
                injuredCount > 0 ? `部隊（療養${injuredPartyCount}組）` : undefined
              }
              className={`flex min-h-[52px] flex-col items-center justify-center gap-0.5 px-1 text-[11px] font-semibold transition-colors active:bg-panel-raised ${
                isActive
                  ? 'text-amber-300'
                  : 'text-[#9c8b78] hover:text-[#d8cbb9]'
              }`}
            >
              <span className="relative inline-flex">
                <Icon size={18} aria-hidden="true" />
                {injuredCount > 0 && (
                  <span
                    aria-hidden="true"
                    className="absolute -right-2 -top-1 inline-flex h-[15px] min-w-[15px] items-center justify-center rounded-full bg-rose-600 px-1 text-[9px] font-bold leading-none text-white"
                  >
                    {injuredCount}
                  </span>
                )}
              </span>
              <span>{tab.label}</span>
              <span
                aria-hidden="true"
                className={`h-0.5 w-6 rounded-full ${
                  isActive ? 'bg-amber-400' : 'bg-transparent'
                }`}
              />
            </button>
          );
        })}
      </nav>
    </div>
  );
}
