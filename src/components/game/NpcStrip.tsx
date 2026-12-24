import {
  AlertTriangle,
  Coins,
  FastForward,
  Lock,
  Shield,
  Sparkles,
} from 'lucide-react';
import { MAX_NPC_THREAT_LEVEL, getNpcBossPenaltyPct } from '../../data/npcCardData';
import { NpcActionCard, NpcActorState, TurnPhase } from '../../types/game';

interface NpcStripProps {
  npcs: NpcActorState[];
  townLevel: number;
  turnPhase: TurnPhase;
  activeRevealAction: NpcActionCard | null;
  revealProgressText?: string;
  onSkipNpcTurn: () => void;
}

function getNpcIcon(id: NpcActorState['id']) {
  if (id === 'merchant') return Coins;
  if (id === 'commander') return Shield;
  return Sparkles;
}

export function NpcStrip({
  npcs,
  townLevel,
  turnPhase,
  activeRevealAction,
  revealProgressText,
  onSkipNpcTurn,
}: NpcStripProps) {
  const bossPenalty = getNpcBossPenaltyPct(npcs);

  return (
    <section
      aria-label="町の主要NPCと先行行動"
      className="game-panel min-w-0 p-2.5 sm:p-3"
    >
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2 border-b border-[#33271e] pb-1.5">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
          <h2 className="font-display text-xs font-bold tracking-wide text-amber-200 sm:text-sm">
            町の主要NPC（先行行動）
          </h2>
          {bossPenalty > 0 && (
            <span className="inline-flex items-center gap-1 font-mono-tabular text-[11px] font-semibold text-rose-300">
              <AlertTriangle size={11} aria-hidden="true" />
              脅威化 · 最終ボス -{bossPenalty}%
            </span>
          )}
        </div>
        {turnPhase === 'npc_turn' ? (
          <button
            type="button"
            onClick={onSkipNpcTurn}
            className="inline-flex min-h-[36px] shrink-0 items-center gap-1 whitespace-nowrap rounded-md border border-amber-500/50 bg-amber-600/20 px-3 text-[11px] font-bold text-amber-100 transition-colors hover:bg-amber-600/35"
          >
            <FastForward size={12} aria-hidden="true" />
            <span>演出スキップ{revealProgressText ? ` ${revealProgressText}` : ''}</span>
          </button>
        ) : (
          <span className="font-mono-tabular text-[10px] text-[#b4a28c]">
            手番：あなたの対策フェーズ
          </span>
        )}
      </div>

      {turnPhase === 'npc_turn' && activeRevealAction && (
        <div
          role="status"
          aria-live="polite"
          className="mb-2 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-amber-400/60 bg-[#2a1d13] px-3 py-2 transition-opacity duration-200"
        >
          <div className="min-w-0">
            <p className="text-xs font-bold text-amber-200">
              {activeRevealAction.npcName} が「{activeRevealAction.title}」を使用
              {activeRevealAction.weakened ? '（牽制で弱体化）' : ''}
            </p>
            <p className="mt-0.5 text-[11px] text-[#eadccc]">
              {activeRevealAction.summary}
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap items-center gap-x-2 font-mono-tabular text-[11px]">
            <span className="font-semibold text-emerald-300">
              +{activeRevealAction.upsideText}
            </span>
            <span aria-hidden="true" className="text-[#786554]">
              /
            </span>
            <span className="font-semibold text-rose-300">
              {activeRevealAction.downsideText}
            </span>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
        {npcs.map((npc) => {
          const unlocked = townLevel >= npc.unlockTownLevel;
          const Icon = getNpcIcon(npc.id);
          const last = npc.lastActionCard;
          const isActingNow =
            turnPhase === 'npc_turn' && activeRevealAction?.npcId === npc.id;

          if (!unlocked) {
            return (
              <div
                key={npc.id}
                className="flex items-center justify-between gap-2 rounded-lg border border-[#2c221b] bg-[#16100c] px-2.5 py-2 text-[#8f7e6c]"
              >
                <div className="flex min-w-0 items-center gap-1.5">
                  <Lock size={12} className="shrink-0" aria-hidden="true" />
                  <span className="truncate text-xs font-semibold">
                    {npc.title}
                  </span>
                </div>
                <span className="shrink-0 font-mono-tabular text-[10px]">
                  街Lv.{npc.unlockTownLevel}参入
                </span>
              </div>
            );
          }

          return (
            <div
              key={npc.id}
              className={`rounded-lg border px-2.5 py-2 transition-transform duration-200 ${
                isActingNow
                  ? 'scale-[1.01] border-amber-400/75 bg-[#291e14]'
                  : npc.threatLevel > 0
                    ? 'border-rose-500/40 bg-[#1f1414]'
                    : 'border-[#3a2d24] bg-[#1a130f]'
              }`}
            >
              <div className="flex items-center justify-between gap-1.5">
                <div className="flex min-w-0 items-center gap-1.5">
                  <Icon
                    size={13}
                    className={
                      npc.id === 'merchant'
                        ? 'shrink-0 text-amber-300'
                        : npc.id === 'commander'
                          ? 'shrink-0 text-orange-300'
                          : 'shrink-0 text-violet-300'
                    }
                    aria-hidden="true"
                  />
                  <span className="truncate text-xs font-bold text-ink">
                    {npc.name}
                  </span>
                  <span className="hidden truncate text-[10px] text-[#a99681] xl:inline">
                    · {npc.title.split('（')[0]}
                  </span>
                </div>
                <span
                  className={`shrink-0 font-mono-tabular text-[10px] font-bold ${
                    npc.threatLevel > 0 ? 'text-rose-300' : 'text-[#a99681]'
                  }`}
                >
                  脅威 {npc.threatLevel}/{MAX_NPC_THREAT_LEVEL}
                </span>
              </div>

              <div className="mt-1.5">
                <div className="flex items-center justify-between text-[10px]">
                  <span className="text-[#b8a691]">
                    {npc.gaugeName}
                    {npc.weakenedThisWeek ? ' · 牽制中' : ''}
                  </span>
                  <span className="font-mono-tabular font-semibold text-amber-200">
                    {npc.gauge}%
                  </span>
                </div>
                <div className="mt-0.5 h-1.5 w-full overflow-hidden rounded-sm bg-[#120d0a]">
                  <div
                    className={`h-full transition-[width] duration-200 ${
                      npc.gauge >= 80
                        ? 'bg-rose-400'
                        : npc.gauge >= 50
                          ? 'bg-amber-400'
                          : 'bg-amber-500/80'
                    }`}
                    style={{ width: `${Math.min(100, npc.gauge)}%` }}
                  />
                </div>
              </div>

              <div className="mt-1.5 border-t border-[#2d231b] pt-1 text-[10px]">
                {last ? (
                  <p className="truncate text-[#d9cbb8]" title={`${last.title}: ${last.summary}`}>
                    <strong className="text-amber-200">{last.title}</strong>
                    {' · '}
                    <span className="text-emerald-300">{last.upsideText}</span>
                    {' / '}
                    <span className="text-rose-300">{last.downsideText}</span>
                  </p>
                ) : (
                  <p className="truncate text-[#8f7e6c]">今週の行動を待機中</p>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
