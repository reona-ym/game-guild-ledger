import { useEffect, useState } from 'react';
import {
  Award,
  Coins,
  Handshake,
  Lock,
  Package,
  Sparkles,
} from 'lucide-react';
import {
  buildGuildSupplyItem,
  buildMerchantCustomOrderItem,
  buildSanctuaryCustomOrderItem,
  canEquipItemOnMember,
  getEquipmentSlotMeta,
  getEquipmentStyleForRole,
  getGuildSupplyCost,
  getMerchantCustomOrderBonus,
  GUILD_SUPPLY_TIER_CONFIG,
} from '../../data/equipmentData';
import { getMaxLevelForParty } from '../../data/guildData';
import {
  FACILITY_META,
  FACTION_META,
  getEquipmentShopPolicy,
  getFactionTierLabel,
  getMarketPolicy,
  getTrainingPolicy,
} from '../../data/sevenAxesData';
import {
  AdventurerParty,
  EquipmentSlot,
  FactionStanding,
  GuildFacilities,
} from '../../types/game';
import { ElementSymbol, PartyEmblem } from '../AttributeIcon';
import { FacilityThumbnail } from './FacilityThumbnail';
import { GameButton } from './GameButton';
import { SheetFrame } from './SheetFrame';

export type ServiceFacilityId =
  | 'smithy'
  | 'armory'
  | 'vestment'
  | 'training'
  | 'market';

interface FacilityServiceModalProps {
  facilityId: ServiceFacilityId | null;
  townLevel: number;
  gold: number;
  materials: number;
  facilities: GuildFacilities;
  factions: FactionStanding;
  parties: AdventurerParty[];
  weeklyMarketPurchased: number;
  merchantDiscountTicket?: boolean;
  onBuyEquipment: (
    facilityId: 'smithy' | 'armory' | 'vestment',
    partyId: string,
    memberId: string,
    slot: EquipmentSlot,
    tier: 1 | 2 | 3 | 4 | 5,
    isCustomOrder?: boolean
  ) => void;
  onTrainParty: (
    partyId: string,
    courseId: 'basic' | 'practical' | 'elite'
  ) => void;
  onBuyMaterials: (lotId: 'small' | 'medium' | 'large') => void;
  onOpenDiplomacy: () => void;
  onClose: () => void;
}

export function FacilityServiceModal({
  facilityId,
  townLevel,
  gold,
  materials,
  facilities,
  factions,
  parties,
  weeklyMarketPurchased,
  merchantDiscountTicket = false,
  onBuyEquipment,
  onTrainParty,
  onBuyMaterials,
  onOpenDiplomacy,
  onClose,
}: FacilityServiceModalProps) {
  const [selectedSlot, setSelectedSlot] = useState<EquipmentSlot>('fire');
  const [selectedTier, setSelectedTier] = useState<1 | 2 | 3 | 4 | 5>(1);
  const [isCustomOrder, setIsCustomOrder] = useState<boolean>(false);
  const [selectedPartyId, setSelectedPartyId] = useState<string>('');
  const [selectedCourseId, setSelectedCourseId] = useState<
    'basic' | 'practical' | 'elite'
  >('basic');

  const availableParties = parties.filter((p) => p.condition !== 'on_mission');

  useEffect(() => {
    if (!facilityId) return;
    if (facilityId === 'smithy') {
      const policy = getEquipmentShopPolicy(
        'smithy',
        facilities,
        factions,
        townLevel
      );
      setSelectedSlot('fire');
      setSelectedTier(policy.maxTier);
    } else if (facilityId === 'armory') {
      const policy = getEquipmentShopPolicy(
        'armory',
        facilities,
        factions,
        townLevel
      );
      setSelectedSlot('earth');
      setSelectedTier(policy.maxTier);
    } else if (facilityId === 'vestment') {
      const policy = getEquipmentShopPolicy(
        'vestment',
        facilities,
        factions,
        townLevel
      );
      setSelectedSlot('fire');
      setSelectedTier(policy.maxTier);
    }
    setSelectedPartyId((cur) =>
      cur && availableParties.some((p) => p.id === cur)
        ? cur
        : (availableParties[0]?.id ?? '')
    );
    setSelectedCourseId('basic');
    setIsCustomOrder(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [facilityId]);

  if (!facilityId) return null;

  const meta = FACILITY_META[facilityId];
  const lv = facilities[facilityId] ?? 0;

  const icon = <FacilityThumbnail facilityId={facilityId} size={40} />;

  const renderFactionHeader = (
    factionId: 'merchants' | 'lords' | 'sanctuary' | 'explorers'
  ) => {
    const fMeta = FACTION_META[factionId];
    const standing = Math.round(factions[factionId] ?? 50);
    const tier = getFactionTierLabel(standing);
    return (
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#3a2e24] bg-[#18120e] px-3 py-2 text-xs">
        <div className="flex flex-wrap items-center gap-2">
          <Handshake size={14} className="text-amber-300" aria-hidden="true" />
          <span className="font-semibold text-ink">{fMeta.name}</span>
          <span
            className={`font-mono-tabular font-bold ${
              tier.tone === 'high'
                ? 'text-emerald-300'
                : tier.tone === 'low'
                  ? 'text-rose-300'
                  : 'text-amber-300'
            }`}
          >
            {standing} · {tier.label}
          </span>
        </div>
        <div className="flex items-center gap-3 font-mono-tabular">
          <span className="inline-flex items-center gap-1 text-amber-300">
            <Coins size={12} aria-hidden="true" />
            {gold}G
          </span>
          <span className="inline-flex items-center gap-1 text-sky-300">
            <Package size={12} aria-hidden="true" />
            {materials}資材
          </span>
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenDiplomacy();
            }}
            className="rounded border border-line-strong px-2 py-0.5 text-[11px] font-medium text-[#d8cbb9] hover:border-amber-400/60 hover:text-amber-200"
          >
            人脈へ
          </button>
        </div>
      </div>
    );
  };

  let body = null;

  if (
    facilityId === 'smithy' ||
    facilityId === 'armory' ||
    facilityId === 'vestment'
  ) {
    const isVestment = facilityId === 'vestment';
    const shopStyle = isVestment ? 'caster' : 'martial';
    const policy = getEquipmentShopPolicy(
      facilityId,
      facilities,
      factions,
      townLevel
    );
    const activeSlot = policy.slots.includes(selectedSlot)
      ? selectedSlot
      : policy.slots[0];
    const effectiveTier = Math.min(selectedTier, policy.maxTier) as
      | 1
      | 2
      | 3
      | 4
      | 5;
    const customFactionStanding = isVestment
      ? (factions.sanctuary ?? 50)
      : (factions.merchants ?? 50);
    const canUseCustomOrder = customFactionStanding >= 75;
    const activeCustomOrder = canUseCustomOrder && isCustomOrder;
    const itemPreview = isVestment
      ? activeCustomOrder
        ? buildSanctuaryCustomOrderItem(activeSlot, effectiveTier)
        : buildGuildSupplyItem(activeSlot, effectiveTier, 'caster')
      : activeCustomOrder
        ? buildMerchantCustomOrderItem(activeSlot, effectiveTier, 'martial')
        : buildGuildSupplyItem(activeSlot, effectiveTier, 'martial');
    const rawTierCost = activeCustomOrder
      ? Math.round(getGuildSupplyCost(effectiveTier) * 1.25)
      : getGuildSupplyCost(effectiveTier);
    const discountedTierCost = rawTierCost * (1 - policy.discountRate);
    const applyMerchantTicket = !isVestment && merchantDiscountTicket;
    const itemCost = Math.max(
      10,
      Math.round(applyMerchantTicket ? discountedTierCost * 0.85 : discountedTierCost)
    );
    const discountPct = Math.round(policy.discountRate * 100);
    const targetParty =
      availableParties.find((p) => p.id === selectedPartyId) ??
      availableParties[0] ??
      null;
    const members = targetParty?.members ?? [];

    body = (
      <div className="space-y-3 p-4">
        {renderFactionHeader(policy.factionId)}

        <div className="rounded-md border border-[#32271e] bg-[#16100c] px-3 py-2 text-[11px] text-[#cbb89e]">
          段階解放：中立(35)＝Lv.2まで / 友好(60)＝Lv.3まで・割引8% / 親密(75)＝街Lv相応の全品・割引16%
          {lv >= 2 && (
            <span className="ml-1.5 font-semibold text-emerald-300">
              （施設Lv.{lv}追加割引 +{(lv - 1) * 6}%）
            </span>
          )}
        </div>

        {!policy.unlocked ? (
          <div className="rounded-lg border border-rose-500/45 bg-rose-950/25 p-4 text-center text-xs text-rose-200">
            <Lock size={16} className="mx-auto mb-1 text-rose-300" aria-hidden="true" />
            <p className="font-semibold">{policy.lockedReason}</p>
          </div>
        ) : (
          <>
            <div className="space-y-2">
              <p className="text-[11px] font-semibold text-[#d8cbb9]">
                1. 部位とグレードを選択（{isVestment ? '魔法・聖職系' : '戦士・物理系'}・戦力値は共通）
              </p>
              <div className="flex flex-wrap gap-1.5">
                {policy.slots.map((slot) => {
                  const sMeta = getEquipmentSlotMeta(slot, shopStyle);
                  const active = activeSlot === slot;
                  return (
                    <button
                      key={slot}
                      type="button"
                      onClick={() => setSelectedSlot(slot)}
                      className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-md border px-3 text-xs font-semibold transition-colors ${
                        active
                          ? isVestment
                            ? 'border-violet-400 bg-violet-500/20 text-violet-100'
                            : 'border-amber-400 bg-amber-500/20 text-amber-200'
                          : 'border-[#3a2e24] bg-[#1b140f] text-[#cbb9a4] hover:border-[#6a5440]'
                      }`}
                    >
                      <ElementSymbol element={slot} size={12} showLabel={false} />
                      <span>{sMeta.slotLabel}</span>
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                {([1, 2, 3, 4, 5] as const).map((tier) => {
                  const cfg = GUILD_SUPPLY_TIER_CONFIG[tier];
                  const allowed = tier <= policy.maxTier;
                  const baseC = activeCustomOrder
                    ? Math.round(getGuildSupplyCost(tier) * 1.25)
                    : getGuildSupplyCost(tier);
                  const dC = baseC * (1 - policy.discountRate);
                  const tCost = Math.max(
                    10,
                    Math.round(applyMerchantTicket ? dC * 0.85 : dC)
                  );
                  const active = effectiveTier === tier;
                  return (
                    <button
                      key={tier}
                      type="button"
                      disabled={!allowed}
                      onClick={() => setSelectedTier(tier)}
                      className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-md border px-2.5 text-[11px] font-mono-tabular transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${
                        active
                          ? 'border-emerald-400 bg-emerald-950/50 font-bold text-emerald-200'
                          : 'border-[#3a2e24] bg-[#18120e] text-[#cbb9a4]'
                      }`}
                    >
                      <span>Lv.{tier}</span>
                      <span>
                        (+{activeCustomOrder ? cfg.power + getMerchantCustomOrderBonus(tier) : cfg.power})
                      </span>
                      <span className="text-amber-300">{tCost}G</span>
                    </button>
                  );
                })}
              </div>

              {canUseCustomOrder && (
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setIsCustomOrder((v) => !v)}
                    aria-pressed={activeCustomOrder}
                    className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-md border px-3 text-[11px] font-semibold transition-colors ${
                      activeCustomOrder
                        ? 'border-amber-400 bg-amber-950/50 text-amber-200'
                        : 'border-[#3a2e24] bg-[#18120e] text-[#cbb9a4] hover:border-amber-500/60'
                    }`}
                  >
                    <Sparkles size={12} aria-hidden="true" />
                    <span>
                      {isVestment ? '聖堂特注品' : '組合特注逸品'}（戦力+{getMerchantCustomOrderBonus(effectiveTier)} / 価格1.25倍）
                    </span>
                  </button>
                </div>
              )}

              {applyMerchantTicket && (
                <div className="rounded border border-emerald-500/45 bg-emerald-950/35 px-2.5 py-1 text-[11px] font-semibold text-emerald-200">
                  「卸売仕入れ」の -15%割引券が適用されます（この購入で消費）
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-[#3a2d22] bg-[#140f0c] px-3 py-2 text-xs">
                <div className="flex items-center gap-2">
                  <ElementSymbol element={activeSlot} size={14} showLabel={false} />
                  <span className="font-bold text-ink">{itemPreview.name}</span>
                  <span className="text-[11px] text-[#9e8c77]">
                    （{GUILD_SUPPLY_TIER_CONFIG[effectiveTier].tierLabel}
                    {activeCustomOrder ? '・特注' : ''}）
                  </span>
                </div>
                <span className="font-mono-tabular font-bold text-emerald-300">
                  戦力 +{itemPreview.power} ·{' '}
                  <span className="text-amber-300">{itemCost}G</span>
                  {discountPct > 0 && (
                    <span className="ml-1 text-[10px] text-emerald-300">
                      (-{discountPct}%)
                    </span>
                  )}
                  {applyMerchantTicket && (
                    <span className="ml-1 text-[10px] text-amber-300">
                      (券-15%)
                    </span>
                  )}
                </span>
              </div>
            </div>

            <div className="space-y-2 border-t border-[#2e241c] pt-3">
              <p className="text-[11px] font-semibold text-[#d8cbb9]">
                2. 支給先の部隊・メンバーを選択（購入すると満足度+8）
              </p>
              {availableParties.length === 0 ? (
                <p className="rounded-md border border-dashed border-line p-3 text-center text-xs text-[#9e8c77]">
                  遠征中でない部隊がありません。
                </p>
              ) : (
                <>
                  <div className="flex flex-wrap gap-1.5">
                    {availableParties.map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => setSelectedPartyId(p.id)}
                        className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-md border px-2.5 text-xs font-semibold ${
                          targetParty?.id === p.id
                            ? 'border-amber-400 bg-amber-500/20 text-amber-100'
                            : 'border-[#3a2e24] bg-[#18120e] text-[#cbb9a4]'
                        }`}
                      >
                        <PartyEmblem element={p.element} size={18} />
                        <span>{p.name}</span>
                      </button>
                    ))}
                  </div>

                  <div className="grid gap-2 sm:grid-cols-2">
                    {members.map((member) => {
                      const curItem = member.equipment[activeSlot];
                      const check = canEquipItemOnMember(member, itemPreview);
                      const canBuy = check.canEquip && gold >= itemCost;
                      let label = `購入・支給（${itemCost}G）`;
                      if (check.reason === 'keepsake') label = '思い出の品（不可）';
                      else if (check.reason === 'weaker_or_equal') label = '同等以上を装備中';
                      else if (gold < itemCost) label = `資金不足（${itemCost}G）`;

                      return (
                        <div
                          key={member.id}
                          className="flex flex-col justify-between gap-2 rounded-lg border border-[#3a2e24] bg-[#19130f] p-2.5 text-xs"
                        >
                          <div className="space-y-0.5">
                            <div className="flex items-center justify-between gap-1.5">
                              <p className="font-bold text-ink">{member.name}</p>
                              {getEquipmentStyleForRole(member.roleTitle) === shopStyle && (
                                <span
                                  className={`rounded border px-1.5 py-px text-[9px] font-bold ${
                                    isVestment
                                      ? 'border-violet-400/50 bg-violet-950/50 text-violet-200'
                                      : 'border-amber-400/50 bg-amber-950/40 text-amber-200'
                                  }`}
                                >
                                  適性
                                </span>
                              )}
                            </div>
                            <p className="text-[10px] text-[#9e8c77]">
                              {member.roleTitle}
                            </p>
                            <p className="font-mono-tabular text-[11px] text-[#cbb89e]">
                              現在：{curItem ? `${curItem.name} (+${curItem.power})` : '未装備'}
                            </p>
                          </div>
                          <GameButton
                            size="sm"
                            variant={canBuy ? 'primary' : 'secondary'}
                            disabled={!canBuy}
                            onClick={() =>
                              targetParty &&
                              onBuyEquipment(
                                facilityId,
                                targetParty.id,
                                member.id,
                                activeSlot,
                                effectiveTier,
                                activeCustomOrder
                              )
                            }
                            className="w-full"
                          >
                            <span>{label}</span>
                          </GameButton>
                        </div>
                      );
                    })}
                  </div>
                </>
              )}
            </div>
          </>
        )}
      </div>
    );
  } else if (facilityId === 'training') {
    const policy = getTrainingPolicy(facilities, factions);
    const activeCourse =
      policy.courses.find((c) => c.id === selectedCourseId && c.unlocked) ??
      policy.courses.find((c) => c.unlocked) ??
      policy.courses[0];
    const targetParty =
      availableParties.find((p) => p.id === selectedPartyId) ??
      availableParties[0] ??
      null;

    body = (
      <div className="space-y-3 p-4">
        {renderFactionHeader('lords')}

        <div className="rounded-md border border-[#32271e] bg-[#16100c] px-3 py-2 text-[11px] text-[#cbb89e]">
          段階解放：中立(35)＝基礎訓練 / 友好(60)＝実践訓練 / 親密(75)＝精鋭訓練
        </div>

        {!policy.unlocked ? (
          <div className="rounded-lg border border-rose-500/45 bg-rose-950/25 p-4 text-center text-xs text-rose-200">
            <Lock size={16} className="mx-auto mb-1 text-rose-300" aria-hidden="true" />
            <p className="font-semibold">{policy.lockedReason}</p>
          </div>
        ) : (
          <>
            <div className="grid gap-2 sm:grid-cols-3">
              {policy.courses.map((course) => {
                const isSelected = activeCourse.id === course.id;
                return (
                  <button
                    key={course.id}
                    type="button"
                    disabled={!course.unlocked}
                    onClick={() => setSelectedCourseId(course.id)}
                    className={`rounded-lg border p-2.5 text-left text-xs transition-colors disabled:cursor-not-allowed disabled:opacity-45 ${
                      isSelected
                        ? 'border-emerald-400 bg-emerald-950/40 text-emerald-100'
                        : 'border-[#3a2e24] bg-[#19130f] text-[#cbb89e]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="font-bold">{course.label}</span>
                      {!course.unlocked && (
                        <Lock size={11} className="text-[#9e8c77]" aria-hidden="true" />
                      )}
                    </div>
                    <p className="mt-1 font-mono-tabular text-[11px] text-emerald-300">
                      EXP +{course.expGain} · 絆 +{course.bondGain}
                    </p>
                    <p className="mt-0.5 font-mono-tabular text-[11px] text-amber-300">
                      {course.unlocked
                        ? `${course.cost}G`
                        : `信用${course.requiredStanding}で解放`}
                    </p>
                  </button>
                );
              })}
            </div>

            <div className="space-y-2 border-t border-[#2e241c] pt-3">
              <p className="text-[11px] font-semibold text-[#d8cbb9]">
                訓練する部隊を選択（遠征中以外）
              </p>
              {availableParties.length === 0 ? (
                <p className="rounded-md border border-dashed border-line p-3 text-center text-xs text-[#9e8c77]">
                  現在訓練できる部隊がありません。
                </p>
              ) : (
                <div className="space-y-2">
                  {availableParties.map((p) => {
                    const maxLv = getMaxLevelForParty(Boolean(p.isHeroParty));
                    const isMax = p.level >= maxLv;
                    const canTrain =
                      !isMax && activeCourse.unlocked && gold >= activeCourse.cost;
                    return (
                      <div
                        key={p.id}
                        className={`flex flex-wrap items-center justify-between gap-2 rounded-lg border p-2.5 text-xs ${
                          targetParty?.id === p.id
                            ? 'border-emerald-500/45 bg-[#161f1a]'
                            : 'border-[#3a2e24] bg-[#19130f]'
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <PartyEmblem element={p.element} size={26} />
                          <div>
                            <p className="font-bold text-ink">
                              {p.name}{' '}
                              <span className="font-mono-tabular text-amber-300">
                                Lv.{p.level}/{maxLv}
                              </span>
                            </p>
                            <p className="font-mono-tabular text-[10px] text-[#9e8c77]">
                              {isMax ? '最大レベル到達' : `EXP ${p.exp} / ${p.nextExp}`}
                              {' · '}絆 {Math.floor(p.bondLevel ?? 15)}
                            </p>
                          </div>
                        </div>
                        <GameButton
                          size="sm"
                          variant={canTrain ? 'primary' : 'secondary'}
                          disabled={!canTrain}
                          onClick={() => onTrainParty(p.id, activeCourse.id)}
                        >
                          <Award size={12} aria-hidden="true" />
                          <span>
                            {isMax
                              ? 'MAX'
                              : `${activeCourse.label}（${activeCourse.cost}G）`}
                          </span>
                        </GameButton>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </>
        )}
      </div>
    );
  } else {
    const policy = getMarketPolicy(facilities, factions, weeklyMarketPurchased);
    const discountPct = Math.round(policy.discountRate * 100);

    body = (
      <div className="space-y-3 p-4">
        {renderFactionHeader('explorers')}

        <div className="rounded-md border border-[#32271e] bg-[#16100c] px-3 py-2 text-[11px] text-[#cbb89e]">
          段階解放：中立(35)＝少量(+3) / 友好(60)＝中口(+6) / 親密(75)＝大口(+12)
          {discountPct > 0 && (
            <span className="ml-1.5 font-semibold text-emerald-300">
              （施設Lv.{lv}単価 -{discountPct}%）
            </span>
          )}
        </div>

        {!policy.unlocked ? (
          <div className="rounded-lg border border-rose-500/45 bg-rose-950/25 p-4 text-center text-xs text-rose-200">
            <Lock size={16} className="mx-auto mb-1 text-rose-300" aria-hidden="true" />
            <p className="font-semibold">{policy.lockedReason}</p>
          </div>
        ) : (
          <>
            <div className="flex items-center justify-between rounded-md border border-sky-700/45 bg-sky-950/25 px-3 py-2 text-xs">
              <span className="inline-flex items-center gap-1.5 text-sky-200">
                <Sparkles size={13} aria-hidden="true" />
                <span>今週の資材購入枠（翌週リセット）</span>
              </span>
              <span className="font-mono-tabular font-bold text-sky-300">
                残り {policy.remainingCap} / {policy.weeklyCap} 資材
              </span>
            </div>

            <div className="grid gap-2.5 sm:grid-cols-3">
              {policy.lots.map((lot) => {
                const fitsCap = lot.materials <= policy.remainingCap;
                const canBuy = lot.unlocked && fitsCap && gold >= lot.cost;
                const unitPrice = Math.round(lot.cost / lot.materials);
                return (
                  <div
                    key={lot.id}
                    className={`flex flex-col justify-between gap-2 rounded-lg border p-3 text-xs ${
                      lot.unlocked
                        ? 'border-[#3a2e24] bg-[#19130f]'
                        : 'border-[#2c221b] bg-[#140f0c] opacity-65'
                    }`}
                  >
                    <div className="space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-ink">{lot.label}</span>
                        {!lot.unlocked && (
                          <Lock size={12} className="text-[#9e8c77]" aria-hidden="true" />
                        )}
                      </div>
                      <p className="font-mono-tabular text-sm font-bold text-sky-300">
                        資材 +{lot.materials}
                      </p>
                      <p className="font-mono-tabular text-[10px] text-[#9e8c77]">
                        単価 約{unitPrice}G/個
                      </p>
                    </div>
                    <GameButton
                      size="sm"
                      variant={canBuy ? 'primary' : 'secondary'}
                      disabled={!canBuy}
                      onClick={() => onBuyMaterials(lot.id)}
                      className="w-full"
                    >
                      <span>
                        {!lot.unlocked
                          ? `信用${lot.requiredStanding}で解放`
                          : !fitsCap
                            ? '今週の上限超過'
                            : `${lot.cost}Gで購入`}
                      </span>
                    </GameButton>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>
    );
  }

  return (
    <SheetFrame
      open
      onClose={onClose}
      title={`${meta.name}（Lv.${lv}）`}
      subtitle={meta.shortDesc}
      icon={icon}
      size="xl"
    >
      {body}
    </SheetFrame>
  );
}
