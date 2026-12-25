import { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Compass,
  Shield,
  Skull,
  Sparkles,
} from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { EQUIPMENT_SLOT_META } from '../../data/equipmentData';
import {
  DispatchOutcome,
  OngoingMissionUpdate,
  PartyIdleUpdate,
  QuestResolution,
} from '../../types/game';
import { PartyEmblem } from '../AttributeIcon';

interface ResolutionParchmentStackProps {
  resolutions: QuestResolution[];
  ongoingMissions: OngoingMissionUpdate[];
  idleUpdates: PartyIdleUpdate[];
}

const OUTCOME_PARCHMENT_META: Record<
  DispatchOutcome,
  { text: string; colorClass: string; icon: typeof Sparkles }
> = {
  great_success: {
    text: '大成功',
    colorClass: 'text-amber-800',
    icon: Sparkles,
  },
  success: {
    text: '成功',
    colorClass: 'text-emerald-800',
    icon: CheckCircle2,
  },
  failure: {
    text: '失敗・負傷',
    colorClass: 'text-red-800',
    icon: AlertTriangle,
  },
  wiped_out: {
    text: '全滅',
    colorClass: 'text-red-900',
    icon: Skull,
  },
};

const isFailedOutcome = (outcome: DispatchOutcome) =>
  outcome === 'failure' || outcome === 'wiped_out';

const getOutcomeTier = (outcome: DispatchOutcome) => {
  if (isFailedOutcome(outcome)) return 0;
  return outcome === 'great_success' ? 1 : 2;
};

type StackItem =
  | {
      kind: 'resolution';
      key: string;
      tier: number;
      statusKey: string;
      res: QuestResolution;
    }
  | {
      kind: 'ongoing';
      key: string;
      tier: number;
      statusKey: string;
      mission: OngoingMissionUpdate;
    }
  | {
      kind: 'idle';
      key: string;
      tier: number;
      statusKey: string;
      idle: PartyIdleUpdate;
    };

const buildItems = (
  resolutions: QuestResolution[],
  ongoingMissions: OngoingMissionUpdate[],
  idleUpdates: PartyIdleUpdate[]
): StackItem[] => [
  ...resolutions.map((res) => ({
    kind: 'resolution' as const,
    key: `resolution:${res.partyId}`,
    tier: getOutcomeTier(res.outcome),
    statusKey: res.outcome,
    res,
  })),
  ...ongoingMissions.map((mission) => ({
    kind: 'ongoing' as const,
    key: `ongoing:${mission.partyId}`,
    tier: 3,
    statusKey: `remaining:${mission.daysRemaining}`,
    mission,
  })),
  ...idleUpdates.map((idle) => ({
    kind: 'idle' as const,
    key: `idle:${idle.partyId}`,
    tier: 4,
    statusKey: idle.leveledUp
      ? `lv:${idle.partyLevelAfter ?? ''}`
      : 'idle',
    idle,
  })),
];

const buildInitialOrder = (items: StackItem[]) =>
  items
    .map((item, index) => ({ item, index }))
    .sort((a, b) => a.item.tier - b.item.tier || a.index - b.index)
    .map(({ item }) => item.key);

const buildSignature = (items: StackItem[]) =>
  items.map((item) => `${item.key}:${item.statusKey}`).join('|');

const getTabMeta = (
  item: StackItem
): { text: string; colorClass: string; icon: typeof Sparkles } => {
  if (item.kind === 'resolution') {
    return OUTCOME_PARCHMENT_META[item.res.outcome];
  }
  if (item.kind === 'ongoing') {
    return {
      text: `遠征中（残り${item.mission.daysRemaining}週）`,
      colorClass: 'text-sky-800',
      icon: Compass,
    };
  }
  return {
    text: '休養・訓練',
    colorClass: 'text-amber-800',
    icon: Sparkles,
  };
};

const getTabAriaLabel = (item: StackItem) => {
  if (item.kind === 'resolution') {
    return `${item.res.partyName}の結果（${OUTCOME_PARCHMENT_META[item.res.outcome].text}）を表示`;
  }
  if (item.kind === 'ongoing') {
    return `${item.mission.partyName}の遠征状況（残り${item.mission.daysRemaining}週）を表示`;
  }
  return `${item.idle.partyName}の休養・訓練報告を表示`;
};

function ResolutionParchmentCard({ res }: { res: QuestResolution }) {
  const meta = OUTCOME_PARCHMENT_META[res.outcome];
  const OutcomeIcon = meta.icon;
  const failed = isFailedOutcome(res.outcome);
  const fatigueDelta = res.fatigueDelta ?? 0;

  return (
    <div className="parchment-sheet relative overflow-hidden rounded-lg border border-[#C6B193] p-4 shadow-md">
      {failed && (
        <div
          className="parchment-stain-failure pointer-events-none absolute inset-0"
          aria-hidden="true"
        />
      )}
      <div className="relative z-10">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-base font-semibold text-[#1F1711]">
              {res.partyName}（{res.memberCount}名）
            </h3>
            {res.leveledUp && (
              <span className="inline-flex items-center rounded border border-amber-700/50 bg-amber-900/15 px-1.5 py-0.5 text-[11px] font-bold text-amber-900">
                成長！ Lv.{res.partyLevelBefore} → Lv.{res.partyLevelAfter}
              </span>
            )}
          </div>

          <div
            className={`inline-flex items-center gap-1.5 text-sm font-bold ${meta.colorClass}`}
          >
            <OutcomeIcon size={16} aria-hidden="true" />
            <span>
              {meta.text}
              {res.outcome === 'failure' &&
                res.injuryDaysInflicted > 0 &&
                `（${res.injuryDaysInflicted}週）`}
            </span>
          </div>
        </div>

        <div className="mt-3 space-y-1.5 rounded-md border border-[#CBB89C] bg-[#EDE2CE]/80 p-3">
          {res.detailLines.map((line, i) => (
            <p key={i} className="text-xs leading-relaxed text-[#33271D]">
              {line}
            </p>
          ))}
          {res.outcome === 'failure' && res.lostEquipmentName && (
            <p className="text-xs font-semibold text-red-800">
              ※ 装備喪失：{res.lostEquipmentSlotLabel ?? '装備'}「
              {res.lostEquipmentName}」を紛失しました。
            </p>
          )}
        </div>

        {(res.equipmentGains?.length ?? 0) > 0 && (
          <div className="mt-2.5 space-y-1 rounded-md border border-emerald-700/45 bg-emerald-900/10 px-3 py-2 text-xs">
            {res.equipmentGains!.map((eg, idx) => (
              <div
                key={`${eg.item.id}-${idx}`}
                className="flex flex-wrap items-center justify-between gap-2 text-emerald-950"
              >
                <span className="inline-flex items-center gap-1.5 font-semibold">
                  <Shield
                    size={12}
                    className="text-emerald-800"
                    aria-hidden="true"
                  />
                  <span>
                    {eg.item.name}（
                    {EQUIPMENT_SLOT_META[eg.item.slot].slotLabel} · +
                    {eg.item.power}）
                  </span>
                </span>
                <span className="text-[11px] text-emerald-900/90">
                  {eg.equipped
                    ? `${eg.memberName}が装備${
                        eg.replacedItemName
                          ? `（旧:${eg.replacedItemName}）`
                          : ''
                      }`
                    : `売却換金 +${eg.salvageGold ?? 0}G`}
                </span>
              </div>
            ))}
          </div>
        )}

        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-[#D3C2A8] pt-2.5 text-xs font-mono-tabular text-[#4A3828]">
          <span>取り分 +{res.goldEarned} G</span>
          <span>経験値 +{res.expEarned} EXP</span>
          <span
            className={
              fatigueDelta > 0
                ? 'font-semibold text-orange-800'
                : fatigueDelta < 0
                  ? 'font-semibold text-sky-800'
                  : ''
            }
          >
            疲労 {fatigueDelta >= 0 ? `+${fatigueDelta}` : fatigueDelta}%
          </span>
        </div>
      </div>
    </div>
  );
}

function OngoingParchmentCard({
  mission,
}: {
  mission: OngoingMissionUpdate;
}) {
  return (
    <div className="parchment-sheet relative overflow-hidden rounded-lg border border-[#C6B193] p-4 shadow-md">
      <div className="relative z-10">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2">
            <PartyEmblem element={mission.partyElement} size={26} />
            <h3 className="text-base font-semibold text-[#1F1711]">
              {mission.partyName}（全{mission.totalDays}週行程）
            </h3>
          </div>
          <div className="inline-flex items-center gap-1.5 text-sm font-bold text-sky-800">
            <Compass size={16} aria-hidden="true" />
            <span>帰還まであと {mission.daysRemaining}週</span>
          </div>
        </div>

        <div className="mt-3 space-y-1.5 rounded-md border border-[#CBB89C] bg-[#EDE2CE]/80 p-3">
          <p className="text-xs leading-relaxed text-[#33271D]">
            {mission.detailLine}
          </p>
          {mission.quests.length > 0 && (
            <p className="text-xs leading-relaxed text-[#5E4D3E]">
              派遣依頼：
              {mission.quests.map((q) => `「${q.title}」`).join('・')}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

function IdleParchmentCard({ idle }: { idle: PartyIdleUpdate }) {
  return (
    <div className="parchment-sheet relative overflow-hidden rounded-lg border border-[#C6B193] p-4 shadow-md">
      <div className="relative z-10">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-base font-semibold text-[#1F1711]">
              {idle.partyName}
            </h3>
            {idle.leveledUp && idle.partyLevelAfter && (
              <span className="inline-flex items-center rounded border border-amber-700/50 bg-amber-900/15 px-1.5 py-0.5 text-[11px] font-bold text-amber-900">
                成長！ Lv.{idle.partyLevelAfter}昇格!
              </span>
            )}
          </div>
          <div className="inline-flex items-center gap-1.5 text-sm font-bold text-amber-800">
            <Sparkles size={16} aria-hidden="true" />
            <span>休養・訓練</span>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 rounded-md border border-[#CBB89C] bg-[#EDE2CE]/80 p-3 font-mono-tabular text-xs text-[#33271D]">
          <span>
            疲労 {idle.fatigueBefore}% →{' '}
            <strong className="text-emerald-800">{idle.fatigueAfter}%</strong>
          </span>
          <span>
            士気 {idle.moraleBefore} →{' '}
            <strong className="text-amber-800">{idle.moraleAfter}</strong>
          </span>
          <span>
            絆 <strong className="text-sky-800">+{idle.bondGain}</strong>
          </span>
          <span>
            訓練 <strong className="text-[#2B1F16]">+{idle.trainingExpGained}EXP</strong>
          </span>
        </div>
      </div>
    </div>
  );
}

function renderCard(item: StackItem) {
  if (item.kind === 'resolution') {
    return <ResolutionParchmentCard res={item.res} />;
  }
  if (item.kind === 'ongoing') {
    return <OngoingParchmentCard mission={item.mission} />;
  }
  return <IdleParchmentCard idle={item.idle} />;
}

export function ResolutionParchmentStack({
  resolutions,
  ongoingMissions,
  idleUpdates,
}: ResolutionParchmentStackProps) {
  const reduceMotion = useReducedMotion();
  const items = buildItems(resolutions, ongoingMissions, idleUpdates);
  const signature = buildSignature(items);
  const [order, setOrder] = useState<string[]>(() => buildInitialOrder(items));
  const [seenSignature, setSeenSignature] = useState(signature);
  const [hasSwitched, setHasSwitched] = useState(false);

  if (seenSignature !== signature) {
    setSeenSignature(signature);
    setOrder(buildInitialOrder(items));
    setHasSwitched(false);
  }

  if (items.length === 0) return null;

  const byKey = new Map(items.map((item) => [item.key, item]));
  const ordered: StackItem[] = [
    ...order.flatMap((key) => {
      const item = byKey.get(key);
      return item ? [item] : [];
    }),
    ...items
      .filter((item) => !order.includes(item.key))
      .sort((a, b) => a.tier - b.tier),
  ];

  const top = ordered[0];
  const rest = ordered.slice(1);

  const bringToFront = (key: string) => {
    setHasSwitched(true);
    setOrder((prev) => {
      const base = prev.length > 0 ? prev : ordered.map((item) => item.key);
      return [key, ...base.filter((k) => k !== key)];
    });
  };

  return (
    <div className="relative">
      {rest.length > 0 && (
        <div className="relative z-0 flex flex-col">
          {[...rest].reverse().map((item, revIdx) => {
            const meta = getTabMeta(item);
            const TabIcon = meta.icon;
            const isTopmost = revIdx === 0;
            const partyName =
              item.kind === 'resolution'
                ? item.res.partyName
                : item.kind === 'ongoing'
                  ? item.mission.partyName
                  : item.idle.partyName;
            const subText =
              item.kind === 'resolution'
                ? `（${item.res.memberCount}名）`
                : item.kind === 'ongoing'
                  ? `（全${item.mission.totalDays}週行程）`
                  : item.idle.leveledUp && item.idle.partyLevelAfter
                    ? `Lv.${item.idle.partyLevelAfter}昇格!`
                    : '';
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => bringToFront(item.key)}
                aria-label={getTabAriaLabel(item)}
                className={`parchment-sheet-muted relative flex min-h-[40px] w-full items-center justify-between gap-2 border border-b-0 border-[#C6B193] px-3 py-1.5 text-left text-xs shadow-sm transition-[filter] hover:brightness-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-700/70 ${
                  isTopmost ? 'rounded-t-lg' : ''
                }`}
                style={{ zIndex: rest.length - revIdx }}
              >
                <span className="inline-flex min-w-0 items-center gap-1.5">
                  <span className="truncate font-semibold text-[#3B2C20]">
                    {partyName}
                  </span>
                  {subText && (
                    <span
                      className={`shrink-0 text-[11px] ${
                        item.kind === 'idle'
                          ? 'font-mono-tabular font-bold text-amber-800'
                          : 'text-[#6B5847]'
                      }`}
                    >
                      {subText}
                    </span>
                  )}
                </span>
                <span
                  className={`inline-flex shrink-0 items-center gap-1 font-bold ${meta.colorClass}`}
                >
                  <TabIcon size={13} aria-hidden="true" />
                  <span>{meta.text}</span>
                </span>
              </button>
            );
          })}
        </div>
      )}

      <motion.div
        key={top.key}
        className={`relative z-10 ${rest.length > 0 ? '-mt-1' : ''}`}
        initial={
          reduceMotion || !hasSwitched
            ? false
            : { opacity: 0, y: -10, scale: 0.985 }
        }
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: reduceMotion ? 0 : 0.2, ease: 'easeOut' }}
      >
        {renderCard(top)}
      </motion.div>
    </div>
  );
}
