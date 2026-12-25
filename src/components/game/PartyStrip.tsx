import { Compass, HeartPulse, UserPlus } from 'lucide-react';
import type { AdventurerParty } from '../../types/game';
import { PartyEmblem } from '../AttributeIcon';

interface PartyStripProps {
  parties: AdventurerParty[];
  openSlots: number;
  onOpenScout: () => void;
  onOpenDetail: (partyId: string) => void;
}

export function PartyStrip({
  parties,
  openSlots,
  onOpenScout,
  onOpenDetail,
}: PartyStripProps) {
  const shown = parties.slice(0, 3);
  const showInvite = openSlots > 0;

  return (
    <div
      aria-label="パーティー一覧"
      className="rounded-lg border border-[#3a2c22] bg-[#1a130f]/95 px-2.5 py-1.5"
    >
      {shown.length === 0 && !showInvite ? (
        <span className="block text-[11px] text-[#8e7d6a]">
          契約部隊なし
        </span>
      ) : (
        <div className="grid grid-cols-3 items-stretch gap-1.5">
          {shown.map((party) => {
            const isInjured = party.condition === 'injured';
            const isOnMission = party.condition === 'on_mission';
            const statusClass = isInjured
              ? 'border-rose-500/45 bg-[#231315] hover:border-rose-400/70'
              : isOnMission
                ? 'border-sky-500/40 bg-[#121a22] hover:border-sky-400/70'
                : 'border-[#3a2c22] bg-[#211813] hover:border-amber-400/70';
            const fullLabel =
              isOnMission && party.activeMission
                ? `${party.name}（遠征中 あと${party.activeMission.daysRemaining}週）`
                : isInjured
                  ? `${party.name}（療養中 あと${Math.max(1, party.recoveryDays)}週）`
                  : party.name;
            return (
              <button
                key={party.id}
                type="button"
                onClick={() => onOpenDetail(party.id)}
                title={fullLabel}
                aria-label={fullLabel}
                className={`flex min-h-[32px] w-full min-w-0 items-center gap-1.5 rounded-md border px-1.5 text-xs font-semibold text-[#f3e8d8] transition-colors ${statusClass}`}
              >
                <PartyEmblem element={party.element} size={20} />
                <span className="min-w-0 flex-1 truncate text-left">
                  {party.name}
                </span>
                {isOnMission && (
                  <span className="inline-flex shrink-0 items-center gap-0.5 text-[10px] font-semibold text-sky-300">
                    <Compass size={12} aria-hidden="true" />
                    <span>遠征中</span>
                  </span>
                )}
                {isInjured && (
                  <span className="inline-flex shrink-0 items-center gap-0.5 text-[10px] font-semibold text-rose-300">
                    <HeartPulse size={12} aria-hidden="true" />
                    <span>療養中</span>
                  </span>
                )}
              </button>
            );
          })}
          {showInvite && (
            <button
              type="button"
              onClick={onOpenScout}
              aria-label="新しいパーティーの勧誘（招集画面を開く）"
              title="新しいパーティーの勧誘"
              className="flex min-h-[32px] w-full min-w-0 items-center justify-center gap-1 rounded-md border border-dashed border-amber-500/55 bg-[#1f1712] px-1.5 text-[11px] font-semibold text-amber-200 transition-colors hover:border-amber-400/80 hover:bg-[#2a1f16]"
              style={{ gridColumn: `span ${Math.max(1, 3 - shown.length)}` }}
            >
              <UserPlus size={13} className="shrink-0" aria-hidden="true" />
              <span className="min-w-0 truncate">新しいパーティーの勧誘</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
}
