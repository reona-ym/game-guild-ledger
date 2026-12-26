import { useEffect, useState } from 'react';
import {
  Building2,
  ChevronRight,
  Coins,
  Flag,
  Hammer,
  Handshake,
  ListOrdered,
  MapPinned,
  Package,
} from 'lucide-react';
import {
  DEV_SECTOR_LABELS,
  DEVELOPMENT_SECTOR_META,
  ELEMENT_INFO,
  TOWN_STAGES,
} from '../../data/guildData';
import {
  ALIGNMENT_META,
  ALIGNMENT_ORDER,
  getAlignmentInfluences,
} from '../../data/factionAlignmentData';
import {
  SCENARIO_ROUTES,
} from '../../data/scenarioData';
import {
  FACILITY_FACTION_LINK,
  FACILITY_META,
  FACILITY_ORDER,
  FACTION_FAVOR_META,
  FACTION_META,
  FACTION_ORDER,
  FATIGUE_FACILITY_IDS,
  MAX_FACILITY_LEVEL,
  getFacilityUpgradeCost,
  getFactionAidCost,
  getFactionTierLabel,
  isTavernUnlockedByFaction,
} from '../../data/sevenAxesData';
import type { ServiceFacilityId } from './FacilityServiceModal';
import {
  DevelopmentSector,
  FacilityId,
  FactionId,
  FactionStanding,
  GuildFacilities,
  NpcActorState,
  NpcId,
  ScenarioRoute,
  TownDevelopment,
} from '../../types/game';
import {
  getBaseInvestCost,
  getQuestCategoryWeights,
  getSectorInvestCost,
  getTownSettlementLabel,
  getTownStage,
} from '../../utils/gameLogic';
import { DiamondRadarChart, type DiamondRadarAxis } from './DiamondRadarChart';
import { FacilityThumbnail } from './FacilityThumbnail';
import { GameButton } from './GameButton';
import { Panel } from './Panel';
import { StageListSheet } from './StageListSheet';
import { SECTOR_ORDER, TownInvestSheet } from './TownInvestSheet';

type TownPanelTab = 'town' | 'facilities' | 'diplomacy';

export interface FacilitiesListProps {
  gold: number;
  materials: number;
  facilities: GuildFacilities;
  factions?: FactionStanding;
  onUpgradeFacility: (facilityId: FacilityId) => void;
  onOpenService?: (facilityId: ServiceFacilityId) => void;
  highlightFatigueFacilities?: boolean;
}

const SERVICE_BUTTON_LABEL: Record<ServiceFacilityId, string> = {
  smithy: '武器・装飾を購入',
  armory: '防具を購入',
  vestment: '聖衣・魔具を購入',
  training: '有料訓練へ',
  market: '資材を購入',
};

export function FacilitiesList({
  gold,
  materials,
  facilities,
  factions,
  onUpgradeFacility,
  onOpenService,
  highlightFatigueFacilities = false,
}: FacilitiesListProps) {
  return (
    <div className="space-y-2.5 p-3">
      <div className="flex items-center justify-between gap-2 border-b border-[#2d231b] pb-2 text-[11px]">
        <span className="text-[#9e8c77]">保有リソース</span>
        <span className="inline-flex items-center gap-2 font-mono-tabular">
          <span className="inline-flex items-center gap-1 font-semibold text-amber-300">
            <Coins size={11} aria-hidden="true" />
            {gold}G
          </span>
          <span className="inline-flex items-center gap-1 font-semibold text-sky-300">
            <Package size={11} aria-hidden="true" />
            {materials} 資材
          </span>
        </span>
      </div>

      <div className="space-y-2">
        {FACILITY_ORDER.map((id) => {
          const meta = FACILITY_META[id];
          const lv = facilities[id] ?? 0;
          const cost = getFacilityUpgradeCost(id, lv);
          const canAfford =
            cost !== null && gold >= cost.gold && materials >= cost.materials;
          const isFatigueHighlight =
            highlightFatigueFacilities &&
            FATIGUE_FACILITY_IDS.includes(id) &&
            canAfford;
          const linkedFactionId = FACILITY_FACTION_LINK[id];
          const linkedFactionStanding = linkedFactionId
            ? Math.round(factions?.[linkedFactionId] ?? 50)
            : null;
          const linkedTier =
            linkedFactionStanding !== null
              ? getFactionTierLabel(linkedFactionStanding)
              : null;
          const isTavernLocked =
            id === 'tavern' && !isTavernUnlockedByFaction(factions);
          const canUpgrade = canAfford && !isTavernLocked;
          const isService =
            id === 'smithy' ||
            id === 'armory' ||
            id === 'vestment' ||
            id === 'training' ||
            id === 'market';
          const canUseService =
            isService &&
            lv >= 1 &&
            (linkedFactionStanding === null || linkedFactionStanding >= 35);

          return (
            <div
              key={id}
              className={`rounded-md border p-2.5 ${
                isFatigueHighlight
                  ? 'border-amber-400/65 bg-[#231910]'
                  : 'border-[#352920] bg-[#1b140f]'
              }`}
            >
              <div className="flex items-start gap-2.5">
                <FacilityThumbnail facilityId={id} size={52} className="mt-0.5" />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-xs font-bold text-ink">{meta.name}</span>
                      {isFatigueHighlight && (
                        <span className="rounded border border-amber-400/50 bg-amber-500/15 px-1.5 py-px text-[9px] font-bold text-amber-200">
                          疲労対策可
                        </span>
                      )}
                    </div>
                    <span className="shrink-0 font-mono-tabular text-[11px] font-semibold text-amber-300">
                      Lv.{lv}/{MAX_FACILITY_LEVEL}
                    </span>
                  </div>
                  <p className="mt-0.5 text-[10px] leading-snug text-[#9e8c77]">
                    {meta.shortDesc}
                  </p>
                  {linkedFactionId && linkedTier && (
                    <p className="mt-0.5 font-mono-tabular text-[10px] text-[#c8b9a6]">
                      担当：{FACTION_META[linkedFactionId].name}（
                      <span
                        className={
                          linkedTier.tone === 'high'
                            ? 'text-emerald-300'
                            : linkedTier.tone === 'low'
                              ? 'text-rose-300'
                              : 'text-amber-300'
                        }
                      >
                        {linkedTier.label} {linkedFactionStanding}
                      </span>
                      ）
                    </p>
                  )}
                </div>
              </div>
              <p className="mt-1 text-[10px] font-medium text-emerald-300">
                現在：{meta.effectByLevel[lv]}
              </p>

              {isService && onOpenService && (
                <div className="mt-1.5">
                  <GameButton
                    size="sm"
                    variant={canUseService ? 'secondary' : 'ghost'}
                    disabled={lv <= 0}
                    onClick={() => onOpenService(id as ServiceFacilityId)}
                    className={`w-full justify-between ${
                      canUseService
                        ? '!border-amber-500/55 !bg-amber-950/30 !text-amber-100 hover:!bg-amber-900/45'
                        : ''
                    }`}
                  >
                    <span>
                      {lv <= 0
                        ? '建設すると利用可能'
                        : !canUseService
                          ? '信用35(中立)で解放'
                          : SERVICE_BUTTON_LABEL[id as ServiceFacilityId]}
                    </span>
                    {lv >= 1 && <ChevronRight size={12} aria-hidden="true" />}
                  </GameButton>
                </div>
              )}

              {cost ? (
                <div className="mt-2 space-y-1.5 border-t border-[#2d231b] pt-1.5">
                  <p className="text-[10px] text-[#cbb89e]">
                    次Lv.{lv + 1}：{meta.effectByLevel[lv + 1]}
                  </p>
                  {isTavernLocked && (
                    <p className="text-[10px] font-semibold text-rose-300">
                      冒険者連盟の信用35（中立）以上で建設・効果発動
                    </p>
                  )}
                  <GameButton
                    size="sm"
                    variant={canUpgrade ? 'primary' : 'secondary'}
                    disabled={!canUpgrade}
                    onClick={() => onUpgradeFacility(id)}
                    className="w-full justify-between"
                  >
                    <span>
                      {isTavernLocked
                        ? '連盟信用35で解放'
                        : lv === 0
                          ? '建設する'
                          : `Lv.${lv + 1}へ拡張`}
                    </span>
                    <span className="font-mono-tabular text-[10px]">
                      {cost.gold}G · 資材{cost.materials}
                    </span>
                  </GameButton>
                </div>
              ) : (
                <p className="mt-1.5 text-[10px] font-semibold text-amber-300">
                  最大Lv到達
                </p>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export interface DiplomacyListProps {
  gold: number;
  factions: FactionStanding;
  facilities?: GuildFacilities;
  day?: number;
  factionFavorUsedWeek?: Partial<Record<FactionId, number>>;
  sanctuaryWardUsedWeek?: number;
  onAidFaction: (factionId: FactionId) => void;
  onTriggerFactionFavor?: (factionId: FactionId) => void;
}

export function DiplomacyList({
  gold,
  factions,
  facilities,
  day = 1,
  factionFavorUsedWeek = {},
  sanctuaryWardUsedWeek = 0,
  onAidFaction,
  onTriggerFactionFavor,
}: DiplomacyListProps) {
  return (
    <div className="space-y-2.5 p-3">
      <div className="flex items-center justify-between gap-2 border-b border-[#2d231b] pb-2 text-[10px] text-[#9e8c77]">
        <span>依頼達成で対立大減・他2微減（有料支援は低下なし）</span>
        <span className="font-mono-tabular font-semibold text-amber-300">
          {gold}G
        </span>
      </div>

      <div className="space-y-2">
        {FACTION_ORDER.map((id) => {
          const meta = FACTION_META[id];
          const favorMeta = FACTION_FAVOR_META[id];
          const standing = Math.round(factions[id] ?? 50);
          const tier = getFactionTierLabel(standing);
          const rivalMeta = FACTION_META[meta.rivalId];
          const aidCost = getFactionAidCost(standing);
          const canAid = gold >= aidCost && standing < 100;
          const isFriendly = standing >= 60;
          const isIntimate = standing >= 75;
          const favorUsedThisWeek = factionFavorUsedWeek[id] === day;
          const canTriggerFavor =
            Boolean(onTriggerFactionFavor) && isFriendly && !favorUsedThisWeek;
          const barColor =
            tier.tone === 'high'
              ? 'bg-emerald-500'
              : tier.tone === 'low'
                ? 'bg-rose-500'
                : 'bg-amber-500';

          return (
            <div
              key={id}
              className="rounded-md border border-[#352920] bg-[#1b140f] p-2.5"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex min-w-0 flex-wrap items-center gap-1.5">
                  <span className="text-xs font-bold text-ink">
                    {meta.name}
                  </span>
                  <span className="font-mono-tabular text-[10px] text-[#cbb89e]">
                    {meta.primaryElements
                      .map((el) =>
                        ({
                          fire: '火',
                          water: '水',
                          wind: '風',
                          earth: '土',
                          light: '光',
                          dark: '闇',
                        })[el]
                      )
                      .join('/')}
                  </span>
                </div>
                <span
                  className={`shrink-0 font-mono-tabular text-[11px] font-semibold ${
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

              <div className="gauge-track mt-1.5 h-1.5 w-full">
                <div
                  className={`h-full transition-[width] duration-200 ${barColor}`}
                  style={{ width: `${Math.max(4, Math.min(100, standing))}%` }}
                />
              </div>

              <p
                className={`mt-1.5 text-[10px] leading-snug ${
                  standing >= 60 ? 'text-emerald-300' : 'text-[#b7a58e]'
                }`}
              >
                {meta.perkSummary}
              </p>
              <p
                className={`mt-0.5 text-[10px] leading-snug ${
                  standing < 30 ? 'font-semibold text-rose-300' : 'text-[#8e7d6a]'
                }`}
              >
                {meta.lowPenaltySummary}
              </p>

              {isIntimate && (
                <div className="mt-1.5 flex items-center justify-between gap-2 rounded border border-emerald-500/40 bg-emerald-950/35 px-2 py-1 text-[10px] text-emerald-200">
                  <span className="font-semibold">親密：{favorMeta.intimateBadge}</span>
                  {id === 'sanctuary' && (
                    <span className="font-mono-tabular shrink-0 text-[9px] text-emerald-300">
                      {sanctuaryWardUsedWeek === day ? '今週発動済' : '加護待機中'}
                    </span>
                  )}
                </div>
              )}

              <div className="mt-2 space-y-1.5 border-t border-[#2d231b] pt-1.5">
                {id === 'sanctuary' ? (
                  <div className="flex items-center justify-between gap-2">
                    <div className="min-w-0 text-[10px] leading-tight">
                      <p
                        className={`font-semibold ${
                          isFriendly && (facilities?.infirmary ?? 0) > 0
                            ? 'text-emerald-300'
                            : 'text-[#9e8c77]'
                        }`}
                      >
                        自動支援：{favorMeta.title}
                      </p>
                      <p className="text-[9px] text-[#9e8c77]">
                        {isIntimate ? favorMeta.intimateDesc : favorMeta.friendlyDesc}
                      </p>
                    </div>
                    <span
                      className={`shrink-0 rounded border px-2 py-1 text-[10px] font-semibold ${
                        (facilities?.infirmary ?? 0) > 0 && isFriendly
                          ? 'border-emerald-500/50 bg-emerald-950/40 text-emerald-200'
                          : 'border-[#3a2e24] bg-[#16100c] text-[#9e8c77]'
                      }`}
                    >
                      {(facilities?.infirmary ?? 0) <= 0
                        ? '救護室未建'
                        : isFriendly
                          ? '自動発動中'
                          : '友好60+'}
                    </span>
                  </div>
                ) : (
                  onTriggerFactionFavor && (
                    <div className="flex items-center justify-between gap-2">
                      <div className="min-w-0 text-[10px] leading-tight">
                        <p
                          className={`font-semibold ${
                            isFriendly ? 'text-amber-200' : 'text-[#8e7d6a]'
                          }`}
                        >
                          週1支援：{favorMeta.title}
                          {!isFriendly && '（友好60+解放）'}
                        </p>
                        <p className="truncate text-[9px] text-[#9e8c77]">
                          {isIntimate ? favorMeta.intimateDesc : favorMeta.friendlyDesc}
                        </p>
                      </div>
                      <GameButton
                        size="sm"
                        variant={canTriggerFavor ? 'primary' : 'secondary'}
                        disabled={!canTriggerFavor}
                        onClick={() => onTriggerFactionFavor(id)}
                        className="shrink-0"
                      >
                        <span>
                          {favorUsedThisWeek
                            ? '今週使用済'
                            : isFriendly
                              ? '要請 0G'
                              : '未解放'}
                        </span>
                      </GameButton>
                    </div>
                  )
                )}

                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] text-[#9e8c77]">
                    対立：{rivalMeta.name}（有料支援は低下なし）
                  </span>
                  <GameButton
                    size="sm"
                    variant={standing < 35 && canAid ? 'primary' : 'secondary'}
                    disabled={!canAid}
                    onClick={() => onAidFaction(id)}
                  >
                    <span>支援 +10</span>
                    <span className="font-mono-tabular text-[10px]">
                      {aidCost}G
                    </span>
                  </GameButton>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

interface TownPanelProps {
  townLevel: number;
  prosperity: number;
  development: TownDevelopment;
  sectorInvestCounts: TownDevelopment;
  scenarioRoute?: ScenarioRoute | null;
  recommendedRoute?: ScenarioRoute;
  day: number;
  gold: number;
  materials: number;
  facilities: GuildFacilities;
  factions: FactionStanding;
  npcActors?: NpcActorState[];
  dominantNpcId?: NpcId | null;
  investProsperityGain: number;
  onInvestSector: (sector: DevelopmentSector) => void;
  onUpgradeFacility: (facilityId: FacilityId) => void;
  onOpenFacilityService?: (facilityId: ServiceFacilityId) => void;
  onAidFaction: (factionId: FactionId) => void;
  factionFavorUsedWeek?: Partial<Record<FactionId, number>>;
  sanctuaryWardUsedWeek?: number;
  onTriggerFactionFavor?: (factionId: FactionId) => void;
  onModalOpenChange?: (open: boolean) => void;
  tabRequest?: { tab: TownPanelTab; seq: number } | null;
}

export function TownPanel({
  townLevel,
  prosperity,
  development,
  sectorInvestCounts,
  scenarioRoute = null,
  recommendedRoute = 'fire',
  day,
  gold,
  materials,
  facilities,
  factions,
  npcActors = [],
  dominantNpcId = null,
  investProsperityGain,
  onInvestSector,
  onUpgradeFacility,
  onOpenFacilityService,
  onAidFaction,
  factionFavorUsedWeek,
  sanctuaryWardUsedWeek,
  onTriggerFactionFavor,
  onModalOpenChange,
  tabRequest = null,
}: TownPanelProps) {
  const [activeTab, setActiveTab] = useState<TownPanelTab>('town');
  const [imgError, setImgError] = useState(false);
  const [isInvestOpen, setIsInvestOpen] = useState(false);
  const [isStagesOpen, setIsStagesOpen] = useState(false);

  useEffect(() => {
    if (tabRequest) {
      setActiveTab(tabRequest.tab);
    }
  }, [tabRequest]);

  useEffect(() => {
    onModalOpenChange?.(isInvestOpen || isStagesOpen);
    return () => onModalOpenChange?.(false);
  }, [isInvestOpen, isStagesOpen, onModalOpenChange]);

  const currentStage = getTownStage(townLevel);
  const nextStage = TOWN_STAGES.find((s) => s.level === townLevel + 1) ?? null;
  const stageBase = currentStage.minProsperity;
  const stageTarget = currentStage.nextProsperity ?? currentStage.minProsperity + 200;
  const progressPct = nextStage
    ? Math.max(
        0,
        Math.min(
          100,
          Math.round(((prosperity - stageBase) / (stageTarget - stageBase)) * 100)
        )
      )
    : 100;

  const { sharesPct } = getQuestCategoryWeights(development);
  const currentBaseCost = getBaseInvestCost(townLevel);
  const alignmentInfluences = getAlignmentInfluences(
    factions,
    npcActors,
    dominantNpcId
  );
  const factionAxes: DiamondRadarAxis[] = ALIGNMENT_ORDER.map((alignment) => {
    const meta = ALIGNMENT_META[alignment];
    const entry = alignmentInfluences[alignment];
    const displayName =
      meta.label === meta.factionName
        ? meta.label
        : `${meta.label}（${meta.factionName}）`;
    return {
      key: alignment,
      label: meta.label,
      value: entry.influence,
      valueLabel: String(entry.influence),
      color: meta.colorHex,
      badge: entry.isDominant ? '専横' : null,
      highlighted: entry.isDominant,
      tooltip: `${displayName}: 影響力 ${entry.influence}（信用 ${entry.standing} + 脅威Lv ${entry.threatLevel}×10 + ゲージ ${entry.gauge}×0.1 + 専横 +${entry.dominantBonus}）`,
    };
  });
  const maxDevValue = Math.max(
    0,
    ...SECTOR_ORDER.map((sector) => development[sector] ?? 0)
  );
  const devChartMax = Math.max(100, Math.ceil(maxDevValue / 50) * 50);
  const devAxes: DiamondRadarAxis[] = SECTOR_ORDER.map((sector) => {
    const meta = DEVELOPMENT_SECTOR_META[sector];
    const value = development[sector] ?? 0;
    const investCount = sectorInvestCounts[sector] ?? 0;
    return {
      key: sector,
      label: DEV_SECTOR_LABELS[sector],
      value,
      valueLabel: String(value),
      color: ELEMENT_INFO[sector].colorHex,
      tooltip: `${meta.label}: 発展 ${value}（投資 ${investCount}回 · 依頼率 ${sharesPct[meta.targetCategory]}%）`,
    };
  });
  const factionLegend = (
    <div className="flex flex-wrap justify-center gap-x-2 gap-y-0.5 text-[9px] leading-tight text-[#9e8c77]">
      {ALIGNMENT_ORDER.map((alignment) => {
        const meta = ALIGNMENT_META[alignment];
        return (
          <span key={alignment} className="inline-flex items-center gap-1">
            <span
              className="inline-block h-1.5 w-1.5 rounded-full"
              style={{ backgroundColor: meta.colorHex }}
              aria-hidden="true"
            />
            {meta.label}
          </span>
        );
      })}
    </div>
  );
  const affordableSectorCount = SECTOR_ORDER.filter(
    (sector) => gold >= getSectorInvestCost(sectorInvestCounts[sector] ?? 0, townLevel)
  ).length;
  const upgradeableFacilityCount = FACILITY_ORDER.filter((id) => {
    const cost = getFacilityUpgradeCost(id, facilities[id] ?? 0);
    return cost !== null && gold >= cost.gold && materials >= cost.materials;
  }).length;
  const alertFactionCount = FACTION_ORDER.filter(
    (id) => (factions[id] ?? 50) < 35
  ).length;

  const activeRouteDef = scenarioRoute ? SCENARIO_ROUTES[scenarioRoute] : null;
  const forecastRouteDef = SCENARIO_ROUTES[recommendedRoute];

  const panelTitle =
    activeTab === 'town'
      ? `${getTownSettlementLabel(townLevel)}の様子`
      : activeTab === 'facilities'
        ? 'ギルド施設拡張'
        : '各勢力との人脈・信用';

  const panelIcon =
    activeTab === 'town' ? (
      <Building2 size={15} className="text-amber-400" aria-hidden="true" />
    ) : activeTab === 'facilities' ? (
      <Hammer size={15} className="text-amber-400" aria-hidden="true" />
    ) : (
      <Handshake size={15} className="text-amber-400" aria-hidden="true" />
    );

  return (
    <>
      <Panel
        className="overflow-hidden"
        bodyClassName="p-0"
        title={panelTitle}
        icon={panelIcon}
        actions={
          <span className="font-mono-tabular text-[11px] font-semibold text-amber-300">
            Lv.{townLevel}
          </span>
        }
      >
        <div
          className="grid grid-cols-3 border-b border-[#33271e] bg-[#16100c]"
          role="tablist"
          aria-label="街・施設・人脈の切り替え"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'town'}
            onClick={() => setActiveTab('town')}
            className={`flex min-h-[36px] items-center justify-center gap-1 border-b-2 px-1.5 text-[11px] font-semibold transition-colors ${
              activeTab === 'town'
                ? 'border-amber-400 bg-panel text-amber-200'
                : 'border-transparent text-[#9e8c77] hover:text-ink'
            }`}
          >
            <Building2 size={12} aria-hidden="true" />
            <span>街</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'facilities'}
            onClick={() => setActiveTab('facilities')}
            className={`flex min-h-[36px] items-center justify-center gap-1 border-b-2 px-1.5 text-[11px] font-semibold transition-colors ${
              activeTab === 'facilities'
                ? 'border-amber-400 bg-panel text-amber-200'
                : 'border-transparent text-[#9e8c77] hover:text-ink'
            }`}
          >
            <Hammer size={12} aria-hidden="true" />
            <span>施設</span>
            {upgradeableFacilityCount > 0 && (
              <span className="font-mono-tabular text-[10px] text-emerald-300">
                +{upgradeableFacilityCount}
              </span>
            )}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'diplomacy'}
            onClick={() => setActiveTab('diplomacy')}
            className={`flex min-h-[36px] items-center justify-center gap-1 border-b-2 px-1.5 text-[11px] font-semibold transition-colors ${
              activeTab === 'diplomacy'
                ? 'border-amber-400 bg-panel text-amber-200'
                : 'border-transparent text-[#9e8c77] hover:text-ink'
            }`}
          >
            <Handshake size={12} aria-hidden="true" />
            <span>人脈</span>
            {alertFactionCount > 0 && (
              <span className="font-mono-tabular text-[10px] text-rose-300">
                !{alertFactionCount}
              </span>
            )}
          </button>
        </div>

        {activeTab === 'town' && (
          <>
            <div className="relative h-24 w-full overflow-hidden border-b border-[#33271e] bg-frame sm:h-32 lg:h-24">
              {!imgError ? (
                <img
                  src={currentStage.imagePath}
                  alt={currentStage.title}
                  referrerPolicy="no-referrer"
                  onError={() => setImgError(true)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#2b2118] to-[#18120d] p-3 text-center">
                  <Building2 size={22} className="mb-0.5 text-amber-400" />
                  <p className="font-display text-sm font-bold">{currentStage.title}</p>
                </div>
              )}
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/55 to-transparent px-3 py-1.5">
                <p className="font-display text-sm font-bold leading-snug text-white">
                  {currentStage.title}
                </p>
                <p className="truncate text-[11px] text-[#ddd0bf]">
                  {currentStage.subtitle} · 第{day}週
                </p>
              </div>
            </div>

            <div className="space-y-2.5 p-3">
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-[10px] text-[#9e8c77]">
                      {getTownSettlementLabel(townLevel)}の総合発展度
                    </p>
                    <p className="font-mono-tabular text-xs font-bold text-amber-300">
                      {nextStage
                        ? `${prosperity} / ${stageTarget}（あと${Math.max(0, stageTarget - prosperity)}）`
                        : `${prosperity} · 最高発展段階`}
                    </p>
                  </div>
                  <span className="shrink-0 rounded border border-line-strong bg-panel-raised px-1.5 py-0.5 font-mono-tabular text-[10px] font-semibold text-[#d8cbb9]">
                    {progressPct}%
                  </span>
                </div>
                <div className="gauge-track mt-1.5 h-2 w-full">
                  <div
                    className="h-full bg-amber-500 transition-[width] duration-200"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
                <p className="mt-1 line-clamp-2 text-[10px] leading-snug text-ink-muted">
                  {currentStage.unlockNote}
                </p>
              </div>

              <div className="space-y-2 border-t border-[#2d231b] pt-2">
                <div className="diamond-chart-grid">
                    <section aria-label="勢力影響力ダイヤ">
                      <DiamondRadarChart
                        title="勢力影響力"
                        axes={factionAxes}
                        max={100}
                        ariaLabel={`勢力影響力ダイヤ（上=${ALIGNMENT_META.good.label}・右=${ALIGNMENT_META.justice.label}・下=${ALIGNMENT_META.evil.label}・左=${ALIGNMENT_META.chaos.label}）`}
                        accentColor="#eab308"
                        footer={factionLegend}
                      />
                    </section>
                    <section aria-label="投資・発展度ダイヤ">
                      <DiamondRadarChart
                        title="投資・発展度"
                        axes={devAxes}
                        max={devChartMax}
                        ariaLabel="投資・発展度ダイヤ（上=火・右=水・下=風・左=土）"
                        accentColor="#d97706"
                        footer={
                          <p className="text-center text-[9px] leading-tight text-[#9e8c77]">
                            スケール 0〜{devChartMax}（投資回数はツールチップ）
                          </p>
                        }
                      />
                    </section>
                </div>
                <p className="flex items-center gap-1.5 pt-0.5 text-[10px] text-[#cbb89e]">
                  <Flag size={10} className="shrink-0 text-amber-300" aria-hidden="true" />
                  <span className="truncate">
                    {activeRouteDef
                      ? `属性試練：${activeRouteDef.routeTitle}`
                      : townLevel >= 3
                        ? 'メインストーリー：第3章進行中（属性試練は全6属性解放中）'
                        : `属性試練と第3章は街Lv.3で解放（現在の最上位：${forecastRouteDef.routeTitle}）`}
                  </span>
                </p>
              </div>

              <div className="flex items-center justify-between gap-2 border-t border-[#2d231b] pt-2 text-[10px] text-[#9e8c77]">
                <span className="inline-flex items-center gap-1">
                  <Coins size={11} aria-hidden="true" />
                  <span className="font-mono-tabular font-semibold text-amber-300">
                    {gold} G
                  </span>
                  <span>· 投資 +{investProsperityGain}</span>
                </span>
                <span className="font-mono-tabular">投資可 {affordableSectorCount}/4分野</span>
              </div>

              <div className="grid grid-cols-2 gap-1.5">
                <GameButton
                  size="md"
                  variant={affordableSectorCount > 0 ? 'primary' : 'secondary'}
                  onClick={() => setIsInvestOpen(true)}
                >
                  <MapPinned size={12} aria-hidden="true" />
                  <span>分野別投資</span>
                </GameButton>
                <GameButton
                  size="md"
                  variant="secondary"
                  onClick={() => setIsStagesOpen(true)}
                >
                  <ListOrdered size={12} aria-hidden="true" />
                  <span>発展段階</span>
                  <ChevronRight size={11} aria-hidden="true" />
                </GameButton>
              </div>

              <p className="text-[10px] leading-snug text-[#8e7d6a]">
                投資額は分野ごとに上昇（現在Lv.{townLevel}は{currentBaseCost}G起点）。
              </p>
            </div>
          </>
        )}

        {activeTab === 'facilities' && (
          <FacilitiesList
            gold={gold}
            materials={materials}
            facilities={facilities}
            factions={factions}
            onUpgradeFacility={onUpgradeFacility}
            onOpenService={onOpenFacilityService}
          />
        )}

        {activeTab === 'diplomacy' && (
          <DiplomacyList
            gold={gold}
            factions={factions}
            facilities={facilities}
            day={day}
            factionFavorUsedWeek={factionFavorUsedWeek}
            sanctuaryWardUsedWeek={sanctuaryWardUsedWeek}
            onAidFaction={onAidFaction}
            onTriggerFactionFavor={onTriggerFactionFavor}
          />
        )}
      </Panel>

      <TownInvestSheet
        open={isInvestOpen}
        onClose={() => setIsInvestOpen(false)}
        townLevel={townLevel}
        gold={gold}
        development={development}
        sectorInvestCounts={sectorInvestCounts}
        scenarioRoute={scenarioRoute}
        recommendedRoute={recommendedRoute}
        investProsperityGain={investProsperityGain}
        onInvestSector={onInvestSector}
      />

      <StageListSheet
        open={isStagesOpen}
        onClose={() => setIsStagesOpen(false)}
        townLevel={townLevel}
        prosperity={prosperity}
      />
    </>
  );
}
