import { useState } from 'react';
import {
  Award,
  Check,
  Compass,
  Hammer,
  HeartPulse,
  Lock,
  Pencil,
  Shield,
  Sparkles,
  UserMinus,
  X,
} from 'lucide-react';
import {
  EQUIPMENT_SLOT_ORDER,
  MAX_MEMBER_NAME_LENGTH,
  getEquipmentSlotMeta,
  getEquipmentStyleForRole,
  getMemberCombatPower,
  getMemberGearPower,
  getPartyEquipmentBonus,
} from '../data/equipmentData';
import {
  ELEMENT_INFO,
  getMaxLevelForParty,
} from '../data/guildData';
import {
  OVERWORK_FATIGUE_THRESHOLD,
  SURVEY_REGION_META,
  getPartyConditionModifiers,
} from '../data/sevenAxesData';
import {
  ARCHETYPE_META,
  getHealthStatusLabel,
  inferPartyArchetype,
} from '../data/archetypeData';
import {
  HERO_PORTRAIT_BORDER_CLASS,
  HERO_PORTRAIT_SRC,
  ROLE_PORTRAIT_BORDER_CLASS,
  ROLE_PORTRAIT_LABEL,
  ROLE_PORTRAIT_SRC,
} from '../data/visualAssets';
import {
  AdventurerParty,
  ElementType,
  FactionStanding,
  GuildFacilities,
  SurveyRegionId,
} from '../types/game';
import { getDismissSeveranceCost } from '../utils/gameLogic';
import { ElementSymbol, PartyEmblem } from './AttributeIcon';
import { SheetFrame } from './game/SheetFrame';

function RolePortrait({
  slot,
  alt,
  customSrc,
  isHeroLeader = false,
}: {
  slot: ElementType;
  alt: string;
  customSrc?: string;
  isHeroLeader?: boolean;
}) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const src = customSrc ?? ROLE_PORTRAIT_SRC[slot];
  const failed = failedSrc === src;
  const borderClass = isHeroLeader
    ? HERO_PORTRAIT_BORDER_CLASS
    : ROLE_PORTRAIT_BORDER_CLASS[slot];

  return (
    <div
      className={`relative h-[60px] w-[60px] shrink-0 overflow-hidden rounded-lg border bg-[#120d0a] ${borderClass}`}
      title={isHeroLeader ? '勇者専用肖像' : ROLE_PORTRAIT_LABEL[slot]}
    >
      {!failed ? (
        <img
          src={src}
          alt={alt}
          referrerPolicy="no-referrer"
          onError={() => setFailedSrc(src)}
          className="h-full w-full object-cover object-top"
        />
      ) : (
        <div className="flex h-full w-full items-center justify-center bg-[#1b140f]">
          <ElementSymbol element={slot} size={22} showLabel={false} />
        </div>
      )}
    </div>
  );
}

interface PartyDetailModalProps {
  party: AdventurerParty | null;
  currentReputation: number;
  gold: number;
  townLevel: number;
  facilities?: GuildFacilities;
  factions?: FactionStanding;
  surveyRegionId?: SurveyRegionId | null;
  canDismiss: boolean;
  freeDismissPenalty: number;
  healCost: number;
  onDismiss: (partyId: string, freeFallback: boolean) => void;
  onHealInjury: (partyId: string) => void;
  onRenameMember?: (partyId: string, memberId: string, nextName: string) => void;
  onOpenFacilities?: () => void;
  canUpgradeFatigueFacility?: boolean;
  onClose: () => void;
}

export function PartyDetailModal({
  party,
  currentReputation,
  gold,
  surveyRegionId = null,
  canDismiss,
  freeDismissPenalty,
  healCost,
  onDismiss,
  onHealInjury,
  onRenameMember,
  onOpenFacilities,
  canUpgradeFatigueFacility = false,
  onClose,
}: PartyDetailModalProps) {
  const [confirmPartyId, setConfirmPartyId] = useState<string | null>(null);
  const [editingMemberId, setEditingMemberId] = useState<string | null>(null);
  const [nameDraft, setNameDraft] = useState<string>('');

  const startRename = (memberId: string, currentName: string) => {
    setEditingMemberId(memberId);
    setNameDraft(currentName);
  };

  const cancelRename = () => {
    setEditingMemberId(null);
    setNameDraft('');
  };

  const commitRename = (partyId: string, memberId: string) => {
    const trimmed = nameDraft.trim();
    const clamped = [...trimmed].slice(0, MAX_MEMBER_NAME_LENGTH).join('');
    if (clamped.length > 0 && onRenameMember) {
      onRenameMember(partyId, memberId, clamped);
    }
    cancelRename();
  };

  if (!party) return null;

  const repShort = currentReputation < party.requiredReputation;
  const elementMeta = ELEMENT_INFO[party.element];
  const maxPartyLv = getMaxLevelForParty(Boolean(party.isHeroParty));
  const isAtMaxLv = party.level >= maxPartyLv;
  const expPct = isAtMaxLv
    ? 100
    : Math.min(100, Math.round((party.exp / party.nextExp) * 100));
  const severanceCost = getDismissSeveranceCost(party);
  const canPaySeverance = gold >= severanceCost;
  const isConfirming = confirmPartyId === party.id;
  const partyGearBonus = getPartyEquipmentBonus(party);
  const condMods = getPartyConditionModifiers(party);
  const archMeta = ARCHETYPE_META[inferPartyArchetype(party)];
  const healthStatus = getHealthStatusLabel(
    party.condition,
    condMods.fatigue,
    party.recoveryDays
  );
  const members = party.members ?? [];
  const isOnMission = party.condition === 'on_mission';

  const footer =
    isOnMission ? (
      <p className="text-xs text-[#8e7d6a]">
        ※ 遠征中のため契約解除できません。帰還後に見直せます。
      </p>
    ) : !canDismiss ? (
      <p className="text-xs text-[#8e7d6a]">
        ※ 最後の1組であり、新しい部隊を呼ぶ余力がないため契約解除できません。
      </p>
    ) : isConfirming ? (
      <div className="flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
        <div className="space-y-1 text-xs font-medium text-rose-200">
          <p>
            {canPaySeverance
              ? `本当に「${party.name}」の契約を解除しますか？（手切れ金 ${severanceCost}G · 評判低下なし）`
              : `資金不足のため手切れ金なしの契約解除となります（ギルド評判 -${freeDismissPenalty}）`}
          </p>
          {party.isHeroParty && (
            <p className="font-bold text-rose-300">
              ※ 勇者パーティーは通常募集には現れません（不在4週以降・評判50以上で稀に新候補の連続依頼が届きます）。
            </p>
          )}
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setConfirmPartyId(null);
              onDismiss(party.id, !canPaySeverance);
            }}
            className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-md bg-rose-700 px-3.5 text-xs font-semibold text-white transition-colors hover:bg-rose-600 sm:h-9 sm:min-h-0 sm:flex-none whitespace-nowrap shrink-0"
          >
            <UserMinus size={13} aria-hidden="true" />
            <span>
              {canPaySeverance
                ? `手切れ金 ${severanceCost}G で契約解除`
                : `無償で契約解除（評判-${freeDismissPenalty}）`}
            </span>
          </button>
          <button
            type="button"
            onClick={() => setConfirmPartyId(null)}
            className="inline-flex min-h-[44px] items-center justify-center rounded-md border border-[#4a3b2f] px-3.5 text-xs font-medium text-[#e5d7c6] hover:bg-[#2e241c] sm:h-9 sm:min-h-0 whitespace-nowrap shrink-0"
          >
            やめる
          </button>
        </div>
      </div>
    ) : (
      <div className="flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
        <span className="text-xs text-[#9e8c77]">
          {canPaySeverance
            ? `契約を解除して枠を空けられます（手切れ金 ${severanceCost}G · 評判維持）`
            : `手切れ金 ${severanceCost}G が不足しています（無償での契約解除は評判 -${freeDismissPenalty}）`}
        </span>
        <button
          type="button"
          onClick={() => setConfirmPartyId(party.id)}
          className="inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-md border border-rose-700/60 bg-rose-950/25 px-3.5 text-xs font-semibold text-rose-300 transition-colors hover:bg-rose-950/50 sm:h-9 sm:min-h-0 sm:w-auto whitespace-nowrap shrink-0"
        >
          <UserMinus size={13} aria-hidden="true" />
          <span>契約解除</span>
        </button>
      </div>
    );

  return (
    <SheetFrame
      open
      onClose={() => {
        setConfirmPartyId(null);
        onClose();
      }}
      size="2xl"
      zClassName="z-[70]"
      titleId="party-detail-title"
      headerContent={
        <div className="flex min-w-0 flex-1 items-center gap-3">
          <PartyEmblem element={party.element} size={40} />
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs text-amber-300">
              {party.originTag} · {party.classTitle}
            </p>
            <h2
              id="party-detail-title"
              className="truncate font-display text-lg font-bold sm:text-xl"
            >
              {party.name}
            </h2>
          </div>
          {party.condition === 'injured' && (
            <button
              type="button"
              disabled={gold < healCost}
              onClick={() => onHealInjury(party.id)}
              title={`治療薬を差し入れて療養を1週短縮（${healCost}G）`}
              aria-label={`治療薬を差し入れて療養を1週短縮（${healCost}G）`}
              className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border border-emerald-700/60 bg-emerald-950/35 px-3 text-xs font-semibold text-emerald-200 transition-colors hover:bg-emerald-900/50 disabled:cursor-not-allowed disabled:opacity-45 sm:h-10 sm:min-h-0"
            >
              <HeartPulse size={14} aria-hidden="true" />
              <span className="hidden sm:inline">
                治療薬 -1週（{healCost}G）
              </span>
              <span className="sm:hidden">治療 -1週</span>
            </button>
          )}
        </div>
      }
      footer={footer}
    >
      <div className="space-y-4 p-4 sm:space-y-5 sm:p-6">
        <div className="grid grid-cols-2 gap-3 rounded-lg border border-[#3a2e24] bg-[#19130f] p-3.5 text-xs sm:grid-cols-4">
          <div>
            <p className="text-[#9e8c77]">現在レベル / 編成型</p>
            <p className="mt-1 flex flex-wrap items-center gap-1.5 font-mono-tabular text-base font-bold text-amber-300">
              <span>
                Lv.{party.level}/{maxPartyLv}
                {party.isHeroParty ? ' · 勇者' : ''}
              </span>
              <span
                className={`rounded border px-1.5 py-0.5 font-sans text-[10px] font-semibold ${archMeta.badgeClass}`}
                title={`${archMeta.strengthNote} / ${archMeta.weaknessNote}`}
              >
                {archMeta.label}
              </span>
            </p>
          </div>
          <div>
            <p className="text-[#9e8c77]">人数</p>
            <p className="mt-1 font-mono-tabular text-base font-bold text-[#f5efe6]">
              {party.memberCount}名
            </p>
          </div>
          <div>
            <p className="text-[#9e8c77]">装備補正</p>
            <p className="mt-1 font-mono-tabular text-base font-bold text-[#f5efe6]">
              成功率 +{partyGearBonus.successBonusPct}%
            </p>
          </div>
          <div>
            <p className="text-[#9e8c77]">状態</p>
            <p className="mt-1 font-sans text-sm font-semibold text-[#cfc0ae]">
              {isOnMission && party.activeMission
                ? `遠征中（あと${party.activeMission.daysRemaining}週）`
                : party.condition === 'injured'
                  ? healthStatus.label
                  : surveyRegionId
                    ? `開拓予定（${SURVEY_REGION_META[surveyRegionId].name}）`
                    : repShort
                      ? '評判不足'
                      : healthStatus.label}
            </p>
          </div>
        </div>

        {/* Axis 7: Fatigue, Morale & Bond */}
        <div className="space-y-2.5 rounded-lg border border-[#3a2e24] bg-[#19130f] p-3.5 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-semibold text-[#e8dbc9]">
              部隊コンディション・絆（状態管理）
            </span>
            <span className="font-mono-tabular text-[11px] text-[#bba993]">
              成功率補正{' '}
              <strong
                className={
                  condMods.netSuccessModifierPct >= 0
                    ? 'text-emerald-300'
                    : 'text-orange-300'
                }
              >
                {condMods.netSuccessModifierPct >= 0
                  ? `+${condMods.netSuccessModifierPct}%`
                  : `${condMods.netSuccessModifierPct}%`}
              </strong>
              {' · '}経験値{' '}
              <strong className="text-amber-300">
                {condMods.expMultiplier.toFixed(2)}x
              </strong>
            </span>
          </div>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
            <div className="space-y-1 rounded border border-[#2d231b] bg-[#140f0c] p-2.5">
              <div className="flex items-center justify-between font-mono-tabular">
                <span className="text-[#bba993]">満足度</span>
                <span
                  className={
                    condMods.satisfactionTone === 'danger'
                      ? 'font-bold text-rose-400'
                      : condMods.satisfactionTone === 'warn'
                        ? 'font-semibold text-orange-300'
                        : condMods.satisfactionTone === 'high'
                          ? 'font-bold text-emerald-300'
                          : 'text-[#e8dbc9]'
                  }
                >
                  {condMods.satisfaction}（{condMods.satisfactionLabel}）
                </span>
              </div>
              <div className="gauge-track h-1.5 w-full">
                <div
                  className={`h-full ${
                    condMods.satisfactionTone === 'danger'
                      ? 'bg-rose-500'
                      : condMods.satisfactionTone === 'warn'
                        ? 'bg-orange-400'
                        : condMods.satisfactionTone === 'high'
                          ? 'bg-emerald-500'
                          : 'bg-amber-400'
                  }`}
                  style={{ width: `${condMods.satisfaction}%` }}
                />
              </div>
              <p
                className={`text-[10px] ${
                  condMods.departureChancePct > 0
                    ? 'font-semibold text-rose-300'
                    : 'text-[#8e7d6a]'
                }`}
              >
                {condMods.departureChancePct > 0
                  ? `今週の離脱確率 ${condMods.departureChancePct}%（0で確定）`
                  : party.level <= 1
                    ? 'Lv.1のパーティーは離脱しません（格上依頼・装備購入で満足上昇）'
                    : '格上依頼・装備購入で上昇 / Lv.5以上は★5で維持 / 格下で低下'}
              </p>
            </div>

            <div className="space-y-1 rounded border border-[#2d231b] bg-[#140f0c] p-2.5">
              <div className="flex items-center justify-between font-mono-tabular">
                <span className="text-[#bba993]">疲労</span>
                <span
                  className={
                    condMods.fatigue >= OVERWORK_FATIGUE_THRESHOLD
                      ? 'font-bold text-rose-400'
                      : condMods.fatigue >= 60
                        ? 'font-semibold text-orange-300'
                        : 'text-emerald-300'
                  }
                >
                  {condMods.fatigue}%（{condMods.fatigueStatusLabel}）
                </span>
              </div>
              <div className="gauge-track h-1.5 w-full">
                <div
                  className={`h-full ${
                    condMods.fatigue >= OVERWORK_FATIGUE_THRESHOLD
                      ? 'bg-rose-500'
                      : condMods.fatigue >= 60
                        ? 'bg-orange-400'
                        : 'bg-emerald-500'
                  }`}
                  style={{ width: `${condMods.fatigue}%` }}
                />
              </div>
              <p className="text-[10px] text-[#8e7d6a]">
                {condMods.fatiguePenaltyPct > 0
                  ? `成功率 -${condMods.fatiguePenaltyPct}%${condMods.extraInjuryDays > 0 ? ' · 負傷時+1週' : ''}`
                  : '休養（未派遣）で自然回復'}
              </p>
              {condMods.fatigue >= OVERWORK_FATIGUE_THRESHOLD &&
                canUpgradeFatigueFacility &&
                onOpenFacilities && (
                  <button
                    type="button"
                    onClick={onOpenFacilities}
                    className="mt-1 inline-flex min-h-[28px] w-full items-center justify-center rounded border border-amber-400/60 bg-amber-600/20 px-2 text-[10px] font-bold text-amber-200 hover:bg-amber-600/35"
                  >
                    救護室・酒場・温泉を強化 →
                  </button>
                )}
            </div>

            <div className="space-y-1 rounded border border-[#2d231b] bg-[#140f0c] p-2.5">
              <div className="flex items-center justify-between font-mono-tabular">
                <span className="text-[#bba993]">機嫌 / 士気</span>
                <span
                  className={
                    condMods.morale >= 80
                      ? 'font-bold text-amber-300'
                      : condMods.morale <= 25
                        ? 'font-semibold text-rose-400'
                        : 'text-emerald-300'
                  }
                >
                  {condMods.morale}（{condMods.moraleStatusLabel}）
                </span>
              </div>
              <div className="gauge-track h-1.5 w-full">
                <div
                  className="h-full bg-amber-400"
                  style={{ width: `${condMods.morale}%` }}
                />
              </div>
              <p className="text-[10px] text-[#8e7d6a]">
                {condMods.moraleBonusPct >= 0
                  ? `成功率 +${condMods.moraleBonusPct}%`
                  : `成功率 ${condMods.moraleBonusPct}%`}
              </p>
            </div>

            <div className="space-y-1 rounded border border-[#2d231b] bg-[#140f0c] p-2.5">
              <div className="flex items-center justify-between font-mono-tabular">
                <span className="text-[#bba993]">メンバー間の絆</span>
                <span className="font-bold text-sky-300">
                  {condMods.bondLevel}（段階{condMods.bondRank}）
                </span>
              </div>
              <div className="gauge-track h-1.5 w-full">
                <div
                  className="h-full bg-sky-400"
                  style={{ width: `${condMods.bondLevel}%` }}
                />
              </div>
              <p className="text-[10px] text-[#8e7d6a]">
                連携 +{condMods.bondBonusPct}% ·{' '}
                {condMods.dissatisfactionMitigationPct > 0 ? (
                  <span className="text-sky-300">
                    格下不満 -{condMods.dissatisfactionMitigationPct}%
                  </span>
                ) : (
                  '段階1(絆20)で格下不満-15%'
                )}
              </p>
            </div>
          </div>
        </div>

        <div className="space-y-2 rounded-lg border border-[#3a2e24] bg-[#19130f] p-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="inline-flex items-center gap-1.5 font-semibold text-[#e8dbc9]">
              <Compass size={14} className="text-amber-400" aria-hidden="true" />
              <span>パーティーの気質・性格</span>
            </span>
            <ElementSymbol element={party.element} size={15} variant="dark" />
          </div>
          <p className="text-xs leading-relaxed text-[#cfc0ae]">
            {elementMeta.specialty}。{party.trait}。
          </p>
          <div className="space-y-1 pt-1">
            <div className="flex items-center justify-between text-[11px]">
              <span className="inline-flex items-center gap-1 text-[#d8cbb9]">
                <Award size={12} className="text-amber-400" aria-hidden="true" />
                <span>次のレベルまでの経験値</span>
              </span>
              <span className="font-mono-tabular text-[#bba993]">
                {isAtMaxLv
                  ? '最大レベル到達（MAX）'
                  : `${party.exp} / ${party.nextExp} EXP`}
              </span>
            </div>
            <div className="gauge-track h-1.5 w-full">
              <div className="h-full bg-amber-500" style={{ width: `${expPct}%` }} />
            </div>
          </div>
        </div>

        {/* Equipment acquisition shortcut (consolidated into Facilities) */}
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#3a2e24] bg-[#18120e] px-3.5 py-2.5 text-xs">
          <div className="space-y-0.5">
            <p className="font-semibold text-[#e8dbc9]">
              装備の購入・更新は「施設」タブから行います
            </p>
            <p className="text-[11px] text-[#9e8c77]">
              装備は「施設」タブの鍛冶工房・板金工房（商業組合）と聖衣店（聖堂魔術院）で購入できます。
            </p>
          </div>
          {onOpenFacilities && (
            <button
              type="button"
              onClick={onOpenFacilities}
              className="inline-flex min-h-[36px] shrink-0 items-center gap-1.5 rounded-md border border-amber-400/65 bg-amber-600/20 px-3 text-xs font-bold text-amber-100 hover:bg-amber-600/35"
            >
              <Hammer size={13} aria-hidden="true" />
              <span>施設を開く →</span>
            </button>
          )}
        </div>

        {/* Horizontally Scrollable Vertical Member Status & Equipment Cards (read-only) */}
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="inline-flex items-center gap-1.5 font-semibold text-[#e8dbc9]">
              <Shield size={14} className="text-amber-400" aria-hidden="true" />
              <span>メンバー別ステータス・装備一覧（横スクロール）</span>
            </span>
            <span className="font-mono-tabular text-[11px] text-[#9e8c77]">
              {members.length}名 · 平均装備戦力 {partyGearBonus.avgGearPower}
            </span>
          </div>

          <div className="desk-scroll flex snap-x snap-mandatory gap-3 overflow-x-auto pb-2">
            {members.map((member, memberIdx) => {
              const gearPower = getMemberGearPower(member);
              const totalPower = getMemberCombatPower(member, party.level);
              const isHeroLeader = Boolean(party.isHeroParty) && memberIdx === 0;
              const heroGender = member.heroGender ?? 'male';
              const customSrc = isHeroLeader
                ? HERO_PORTRAIT_SRC[heroGender]
                : undefined;
              const isEditing = editingMemberId === member.id;
              const draftLen = [...nameDraft.trim()].length;

              return (
                <div
                  key={member.id}
                  className="flex w-[240px] shrink-0 snap-start flex-col justify-between rounded-xl border border-[#3d3025] bg-[#19130f] p-3.5 shadow-md"
                >
                  <div className="space-y-3">
                    <div className="border-b border-[#2e241c] pb-2.5">
                      <div className="flex items-start gap-2.5">
                        <RolePortrait
                          slot={member.specialtySlot}
                          customSrc={customSrc}
                          isHeroLeader={isHeroLeader}
                          alt={
                            isHeroLeader
                              ? `${member.name}（勇者・${heroGender === 'male' ? '男' : '女'}）`
                              : `${member.name}（${ROLE_PORTRAIT_LABEL[member.specialtySlot]}）`
                          }
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-start justify-between gap-1">
                            <p className="truncate text-[10px] font-medium text-amber-300/90">
                              {member.roleTitle}
                            </p>
                            {onRenameMember && !isEditing && (
                              <button
                                type="button"
                                onClick={() => startRename(member.id, member.name)}
                                title={`${member.name}の名前を変更（最大${MAX_MEMBER_NAME_LENGTH}文字）`}
                                aria-label={`${member.name}の名前を変更`}
                                className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded border border-[#4a3a2a] bg-[#140f0c] text-[#cbb89e] transition-colors hover:border-amber-400/70 hover:text-amber-200"
                              >
                                <Pencil size={10} aria-hidden="true" />
                              </button>
                            )}
                          </div>
                          {!isEditing && (
                            <h3 className="truncate font-display text-sm font-bold leading-snug text-[#f7efe4]">
                              {member.name}
                            </h3>
                          )}
                          <div className="mt-1 flex items-baseline justify-between gap-1 font-mono-tabular">
                            <span className="text-[10px] text-[#9e8c77]">総戦力</span>
                            <span className="text-sm font-bold text-amber-300">
                              {totalPower}
                            </span>
                          </div>
                        </div>
                      </div>
                      {isEditing && (
                        <form
                          onSubmit={(e) => {
                            e.preventDefault();
                            commitRename(party.id, member.id);
                          }}
                          className="mt-2 space-y-1.5 rounded-md border border-amber-500/45 bg-[#140f0c] p-2"
                        >
                          <div className="flex items-center justify-between text-[10px]">
                            <span className="font-semibold text-amber-200">名前を変更</span>
                            <span className="font-mono-tabular text-[#9e8c77]">
                              {draftLen}/{MAX_MEMBER_NAME_LENGTH}文字
                            </span>
                          </div>
                          <input
                            type="text"
                            value={nameDraft}
                            maxLength={MAX_MEMBER_NAME_LENGTH}
                            autoFocus
                            onChange={(e) =>
                              setNameDraft(
                                [...e.target.value]
                                  .slice(0, MAX_MEMBER_NAME_LENGTH)
                                  .join('')
                              )
                            }
                            onKeyDown={(e) => {
                              if (e.key === 'Escape') cancelRename();
                            }}
                            aria-label="メンバーの新規名"
                            placeholder={`1〜${MAX_MEMBER_NAME_LENGTH}文字`}
                            className="w-full rounded border border-[#4a3a2a] bg-[#1e1712] px-2 py-1 text-xs text-[#f7efe4] placeholder-[#7a6856] focus:border-amber-400 focus:outline-none"
                          />
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={cancelRename}
                              className="inline-flex min-h-[26px] items-center gap-0.5 rounded border border-[#4a3a2a] bg-[#1c1510] px-2 text-[10px] font-medium text-[#cbb89e] hover:text-ink"
                            >
                              <X size={10} aria-hidden="true" />
                              <span>取消</span>
                            </button>
                            <button
                              type="submit"
                              disabled={draftLen === 0}
                              className="inline-flex min-h-[26px] items-center gap-0.5 rounded border border-amber-400/70 bg-amber-600/30 px-2 text-[10px] font-bold text-amber-100 hover:bg-amber-600/45 disabled:opacity-40"
                            >
                              <Check size={10} aria-hidden="true" />
                              <span>変更</span>
                            </button>
                          </div>
                        </form>
                      )}
                      <div className="mt-2 flex items-center justify-between text-[11px] font-mono-tabular text-[#bba993]">
                        <span>
                          基礎 {10 + party.level * 5 + member.basePower}
                        </span>
                        <span className="text-emerald-300">
                          装備 +{gearPower}
                        </span>
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      {EQUIPMENT_SLOT_ORDER.map((slot) => {
                        const slotMeta = getEquipmentSlotMeta(
                          slot,
                          getEquipmentStyleForRole(member.roleTitle)
                        );
                        const item = member.equipment[slot];
                        const isKeepsake = Boolean(item?.isKeepsake);

                        return (
                          <div
                            key={slot}
                            title={item?.flavor ?? `${slotMeta.slotLabel}（${slotMeta.attributeLabel}）`}
                            className={`w-full rounded-md border px-2.5 py-2 text-left ${
                              isKeepsake
                                ? 'border-rose-500/45 bg-rose-950/20'
                                : 'border-[#2d231b] bg-[#140f0c]'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-1 text-[10px]">
                              <span className="inline-flex items-center gap-1 font-semibold text-[#cbb9a4]">
                                <ElementSymbol
                                  element={slot}
                                  size={11}
                                  showLabel={false}
                                />
                                <span>
                                  {slotMeta.slotLabel}（{slotMeta.attributeLabel}）
                                </span>
                              </span>
                              {item ? (
                                <span
                                  className={`font-mono-tabular font-bold ${
                                    isKeepsake
                                      ? 'text-rose-200'
                                      : 'text-emerald-300'
                                  }`}
                                >
                                  +{item.power}
                                </span>
                              ) : (
                                <span className="font-mono-tabular text-[#6f5e4d]">
                                  —
                                </span>
                              )}
                            </div>

                            {item ? (
                              <div className="mt-1 space-y-0.5">
                                <div className="flex items-center gap-1">
                                  {isKeepsake && (
                                    <Lock
                                      size={10}
                                      className="shrink-0 text-rose-300"
                                      aria-hidden="true"
                                    />
                                  )}
                                  {!isKeepsake && item.source === 'guild' && (
                                    <Sparkles
                                      size={10}
                                      className="shrink-0 text-amber-300"
                                      aria-hidden="true"
                                    />
                                  )}
                                  <p
                                    className={`truncate text-xs font-medium ${
                                      isKeepsake
                                        ? 'text-rose-100'
                                        : 'text-[#f0e6d8]'
                                    }`}
                                  >
                                    {item.name}
                                  </p>
                                </div>
                                {isKeepsake && (
                                  <p className="text-[10px] font-semibold text-rose-300">
                                    思い出の品 · 更新不可
                                  </p>
                                )}
                              </div>
                            ) : (
                              <p className="mt-1 text-[11px] text-[#6f5e4d]">
                                未装備
                              </p>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {isOnMission && party.activeMission && (
          <div className="rounded-lg border border-sky-700/40 bg-sky-950/25 p-3.5 text-xs text-sky-200">
            現在、
            {party.activeMission.quests.map((q) => `「${q.title}」`).join('・')}
            を遂行中（帰還まであと {party.activeMission.daysRemaining}週）。
          </div>
        )}
      </div>
    </SheetFrame>
  );
}
