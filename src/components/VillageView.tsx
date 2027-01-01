import { useState } from 'react';
import {
  ArrowUpCircle,
  CheckCircle2,
  Coins,
  Crown,
  Hammer,
  Map,
  Shield,
  Sparkles,
  Star,
  Wrench,
  X,
} from 'lucide-react';
import { BuildingDef, GameState } from '../types/game';
import {
  ASSETS,
  VILLAGES,
  formatNum,
  getBuildingUpgradeCost,
} from '../data/gameData';

interface VillageViewProps {
  state: GameState;
  onUpgradeBuilding: (buildingId: string) => void;
  onRepairBuilding: (buildingId: string) => void;
}

const VILLAGE_BACKDROPS = [
  {
    src: ASSETS.village3dOasis,
    tint: 'from-sky-500/5 via-transparent to-emerald-950/30',
  },
  {
    src: ASSETS.village3dOasis,
    tint: 'from-orange-500/25 via-purple-600/18 to-amber-950/40',
  },
  {
    src: ASSETS.starlightVillage,
    tint: 'from-purple-900/25 via-fuchsia-700/12 to-[#19062e]/45',
  },
  {
    src: ASSETS.oasisVillage,
    tint: 'from-cyan-500/18 via-purple-700/15 to-[#130428]/45',
  },
];

function getBuildingImage(kind: BuildingDef['icon']): string {
  switch (kind) {
    case 'palace':
      return ASSETS.bldPalace3d;
    case 'tower':
      return ASSETS.bldTower3d;
    case 'house':
    case 'fountain':
      return ASSETS.bldHouse3d;
    case 'bazaar':
      return ASSETS.bldSouk3d;
    case 'gate':
      return ASSETS.bldGate3d;
  }
}

// Carefully composed spots over the rich 3D terrain so all 5 buildings are BIG, balanced & screen-filling!
const BUILDING_SPOTS: Record<
  'palace' | 'tower' | 'house' | 'bazaar' | 'gate',
  { xPct: number; yPct: number; sizeClass: string; z: number }
> = {
  palace: { xPct: 50, yPct: 30, sizeClass: 'w-[32%] max-w-[180px] lg:max-w-[215px]', z: 12 },
  tower: { xPct: 20, yPct: 48, sizeClass: 'w-[28%] max-w-[148px] lg:max-w-[175px]', z: 15 },
  house: { xPct: 80, yPct: 49, sizeClass: 'w-[28%] max-w-[152px] lg:max-w-[180px]', z: 16 },
  bazaar: { xPct: 24, yPct: 72, sizeClass: 'w-[29%] max-w-[158px] lg:max-w-[186px]', z: 20 },
  gate: { xPct: 76, yPct: 73, sizeClass: 'w-[29%] max-w-[158px] lg:max-w-[186px]', z: 22 },
};

function BuildingArtTile({
  kind,
  name,
  level,
  damaged,
  large = false,
}: {
  kind: BuildingDef['icon'];
  name: string;
  level: number;
  damaged: boolean;
  large?: boolean;
}) {
  const src = getBuildingImage(kind);
  const scaleFactor =
    large ? 1 : level === 0 ? 0.92 : 0.94 + level * 0.025;

  return (
    <div
      className={`relative w-full aspect-square overflow-hidden transition-transform duration-300 ${
        large ? 'rounded-3xl' : 'rounded-[1.35rem] sm:rounded-[1.75rem]'
      } ${
        damaged
          ? 'border-[3px] border-orange-400 shadow-[0_10px_22px_rgba(0,0,0,0.65),0_0_20px_rgba(249,115,22,0.55)]'
          : level === 5
            ? 'foil-sweep border-[3px] border-amber-200 shadow-[0_10px_24px_rgba(0,0,0,0.62),0_0_28px_rgba(253,224,71,0.75)]'
            : level >= 3
              ? 'border-[3px] border-amber-300 shadow-[0_10px_22px_rgba(0,0,0,0.58),0_0_14px_rgba(251,191,36,0.4)]'
              : 'border-[2.5px] border-amber-400/85 shadow-[0_9px_18px_rgba(0,0,0,0.55)]'
      }`}
      style={{
        transform: `scale(${scaleFactor})`,
        transformOrigin: 'bottom center',
      }}
    >
      <img
        src={src}
        alt={name}
        referrerPolicy="no-referrer"
        className={`h-full w-full object-cover transition-all duration-300 ${
          damaged
            ? 'brightness-75 contrast-110 saturate-75'
            : level === 0
              ? 'brightness-[0.62] saturate-50'
              : level === 1
                ? 'brightness-95 saturate-95'
                : level >= 4
                  ? 'brightness-108 saturate-115'
                  : 'brightness-100 saturate-105'
        }`}
      />

      {/* Glossy 3D top glass rim highlight */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-1/3 bg-gradient-to-b from-white/28 to-transparent" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/4 bg-gradient-to-t from-black/45 to-transparent" />

      {/* Level 0 Blueprint overlay */}
      {level === 0 && !damaged && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#1b0836]/42 p-1 text-center">
          <div className="flex h-9 w-9 sm:h-11 sm:w-11 items-center justify-center rounded-2xl border-2 border-amber-200 bg-gradient-to-b from-amber-300 to-amber-500 text-[#2e1065] shadow-lg">
            <Hammer className="h-5 w-5 sm:h-6 sm:w-6" />
          </div>
        </div>
      )}

      {/* Level 5 Royal Crown Gem Badge */}
      {level === 5 && !damaged && (
        <div className="absolute top-1.5 end-1.5 flex h-6 w-6 sm:h-7 sm:w-7 items-center justify-center rounded-full border border-white bg-gradient-to-b from-yellow-200 to-amber-500 text-[#2e1065] shadow-lg">
          <Crown className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
        </div>
      )}

      {/* Damaged Cracks & Rising Smoke */}
      {damaged && (
        <svg
          viewBox="0 0 100 100"
          className="pointer-events-none absolute inset-0 h-full w-full"
          fill="none"
        >
          <path
            d="M28 18l14 22-10 18 16 24M72 24l-14 18 12 16-8 16"
            stroke="#111827"
            strokeWidth="4.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M28 18l14 22-10 18 16 24M72 24l-14 18 12 16-8 16"
            stroke="#f97316"
            strokeWidth="1.5"
            strokeOpacity="0.65"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="34" cy="24" r="12" fill="#374151" className="animate-smoke-1" />
          <circle cx="66" cy="20" r="14" fill="#1f2937" className="animate-smoke-2" />
        </svg>
      )}
    </div>
  );
}

export function VillageView({
  state,
  onUpgradeBuilding,
  onRepairBuilding,
}: VillageViewProps) {
  const isAr = state.language === 'ar';
  const [selectedBuildingId, setSelectedBuildingId] = useState<string | null>(null);
  const [justUpgradedId, setJustUpgradedId] = useState<string | null>(null);
  const [upgradeBurst, setUpgradeBurst] = useState<{ id: number; bId: string; wasRepair: boolean } | null>(null);
  const [mapOpen, setMapOpen] = useState(false);

  const villageIdx = state.currentVillageIndex % VILLAGES.length;
  const village = VILLAGES[villageIdx];
  const backdrop = VILLAGE_BACKDROPS[villageIdx];
  const cycleNum = Math.floor(state.currentVillageIndex / VILLAGES.length) + 1;
  const costScale = Math.pow(1.6, cycleNum - 1);

  const totalStars = village.buildings.length * 5;
  const doneStars = village.buildings.reduce(
    (acc, b) => acc + (state.buildings[b.id]?.level ?? 0),
    0
  );
  const progressPct = Math.round((doneStars / totalStars) * 100);

  const selectedBuilding = selectedBuildingId
    ? village.buildings.find((b) => b.id === selectedBuildingId) ?? null
    : null;

  const triggerUpgrade = (buildingId: string, isRepair: boolean) => {
    const bDef = village.buildings.find((b) => b.id === buildingId);
    if (!bDef) return;
    const bs = state.buildings[buildingId] ?? { level: 0, damaged: false };
    const cost = Math.round(getBuildingUpgradeCost(bDef.baseCost, bs.level) * costScale);
    const repairCost = Math.round(cost * 0.45);
    if (state.coins < (isRepair ? repairCost : cost)) return;

    setJustUpgradedId(buildingId);
    const burstId = Date.now();
    setUpgradeBurst({ id: burstId, bId: buildingId, wasRepair: isRepair });
    window.setTimeout(() => {
      setJustUpgradedId((curr) => (curr === buildingId ? null : curr));
    }, 820);
    window.setTimeout(() => {
      setUpgradeBurst((curr) => (curr && curr.id === burstId ? null : curr));
    }, 980);

    if (isRepair) {
      onRepairBuilding(buildingId);
    } else {
      onUpgradeBuilding(buildingId);
    }
    setSelectedBuildingId(null);
  };

  return (
    <div className="relative mx-auto flex h-[calc(100dvh-122px-env(safe-area-inset-bottom))] max-w-6xl flex-col overflow-hidden px-1.5 py-1.5 sm:px-4 sm:py-3 lg:h-[calc(100dvh-134px)]">
      {/* FULL-BLEED 3D RENDERED VILLAGE WORLD */}
      <div className="gold-frame relative flex-1 min-h-0 w-full overflow-hidden rounded-2xl sm:rounded-3xl bg-[#1a0a36]">
        {/* AAA 3D Illustrated Village Landscape Backdrop */}
        <img
          src={backdrop.src}
          alt={isAr ? village.name.ar : village.name.fr}
          referrerPolicy="no-referrer"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center"
        />
        <div
          className={`pointer-events-none absolute inset-0 bg-gradient-to-b ${backdrop.tint}`}
        />

        {/* Floating Subtle Sunbeams */}
        <div className="pointer-events-none absolute -top-24 -end-20 h-72 w-72 rounded-full bg-amber-300/20 blur-3xl" />

        {/* TOP HUD OVERLAY (Floating neatly in the sky — zero scroll!) */}
        <div className="relative z-30 flex items-center justify-between gap-2 p-2.5 sm:p-4">
          <div className="flex min-w-0 flex-1 items-center gap-2 rounded-2xl border-2 border-amber-300/75 bg-[#1b0835]/85 px-3 py-2 backdrop-blur-md shadow-xl">
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <h1 className="truncate text-sm sm:text-base font-black text-amber-200 drop-shadow">
                  {state.currentVillageIndex + 1}. {isAr ? village.name.ar : village.name.fr}
                </h1>
                <span className="font-num text-xs font-black text-amber-300 shrink-0 flex items-center gap-1">
                  <Star className="h-3.5 w-3.5 fill-amber-300 text-amber-300" />
                  {doneStars}/{totalStars}
                </span>
              </div>
              <div className="mt-1 h-2.5 w-full overflow-hidden rounded-full bg-[#110324] border border-amber-400/50 shadow-inner">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-amber-500 via-yellow-300 to-amber-400 transition-all duration-300 shadow-[0_0_8px_rgba(253,224,71,0.65)]"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <div className="flex min-h-[42px] items-center gap-1 rounded-2xl border-2 border-sky-400/65 bg-[#1b0835]/88 px-2.5 text-xs font-black text-sky-200 backdrop-blur-md shadow-xl">
              <Shield className="h-4 w-4 text-sky-400 fill-sky-400/25" />
              <span className="font-num">{state.shields}/{state.maxShields}</span>
            </div>

            <button
              onClick={() => setMapOpen(true)}
              className="btn-purple flex min-h-[42px] min-w-[42px] items-center justify-center rounded-2xl"
              title={isAr ? 'خريطة الممالك' : 'Carte des Royaumes'}
            >
              <Map className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* 5 BIG 3D INTERACTIVE STANDING BUILDINGS */}
        <div className="absolute inset-0 z-20">
          {village.buildings.map((b) => {
            const spotKey = b.icon === 'fountain' ? 'house' : b.icon;
            const spot = BUILDING_SPOTS[spotKey];
            const bs = state.buildings[b.id] ?? { level: 0, damaged: false };
            const maxed = bs.level >= 5;
            const upgradeCost = Math.round(
              getBuildingUpgradeCost(b.baseCost, bs.level) * costScale
            );
            const repairCost = Math.round(upgradeCost * 0.45);
            const activeCost = bs.damaged ? repairCost : upgradeCost;
            const canAfford = !maxed && state.coins >= activeCost;
            const isGrowing = justUpgradedId === b.id;
            const hasBurst = upgradeBurst?.bId === b.id;

            return (
              <button
                key={b.id}
                onClick={() => setSelectedBuildingId(b.id)}
                className={`group absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center focus:outline-none transition-transform hover:scale-[1.05] active:scale-95 ${spot.sizeClass}`}
                style={{
                  left: `${spot.xPct}%`,
                  top: `${spot.yPct}%`,
                  zIndex: isGrowing ? 35 : spot.z,
                }}
              >
                {/* Floating Star Burst on Upgrade */}
                {hasBurst && (
                  <div
                    key={upgradeBurst.id}
                    className="animate-star-burst pointer-events-none absolute -top-9 left-1/2 z-40 whitespace-nowrap rounded-xl border-2 border-white bg-gradient-to-b from-yellow-200 to-amber-500 px-3 py-1 text-xs font-black text-[#2e1065] shadow-xl"
                  >
                    {upgradeBurst.wasRepair
                      ? isAr
                        ? 'تصلّحت!'
                        : 'Réparé !'
                      : '+1 ★'}
                  </div>
                )}

                {/* 5 Stars Row Above Building */}
                <div className="mb-1 flex items-center gap-0.5 rounded-full border border-amber-300/75 bg-[#1a0735]/90 px-2 py-0.5 shadow-lg">
                  {[0, 1, 2, 3, 4].map((sIdx) => (
                    <Star
                      key={sIdx}
                      className={`h-3 w-3 sm:h-3.5 sm:w-3.5 ${
                        sIdx < bs.level
                          ? 'fill-amber-300 text-amber-300 drop-shadow-[0_0_4px_rgba(253,224,71,0.8)]'
                          : 'fill-purple-950 text-purple-500'
                      }`}
                    />
                  ))}
                </div>

                {/* Big 3D Rendered Building Artwork */}
                <div
                  className={`relative w-full ${
                    isGrowing ? 'animate-building-grow' : ''
                  }`}
                >
                  {/* Soft grounded contact shadow underneath pedestal */}
                  <div className="pointer-events-none absolute -bottom-1.5 left-1/2 h-4 w-[86%] -translate-x-1/2 rounded-full bg-black/50 blur-sm" />
                  <BuildingArtTile
                    kind={b.icon}
                    name={isAr ? b.name.ar : b.name.fr}
                    level={bs.level}
                    damaged={bs.damaged}
                  />
                </div>

                {/* Building Name + Cost Ribbon Directly Under Pedestal */}
                <div className="-mt-2.5 z-10 flex flex-col items-center gap-0.5">
                  <span className="rounded-lg border border-amber-300/60 bg-[#1a0735]/92 px-2 py-0.5 text-[10px] sm:text-xs font-black text-amber-100 shadow-lg whitespace-nowrap">
                    {isAr ? b.name.ar : b.name.fr}
                  </span>

                  <div
                    className={`flex items-center gap-1 rounded-xl border-2 px-2.5 py-0.5 text-[10px] sm:text-xs font-black font-num shadow-xl whitespace-nowrap ${
                      bs.damaged
                        ? 'border-orange-200 bg-gradient-to-b from-orange-400 to-red-600 text-white'
                        : maxed
                          ? 'border-emerald-200 bg-gradient-to-b from-emerald-400 to-emerald-700 text-white'
                          : canAfford
                            ? 'border-white bg-gradient-to-b from-yellow-200 via-amber-400 to-amber-600 text-[#2c1202]'
                            : 'border-purple-400/70 bg-gradient-to-b from-purple-800 to-purple-950 text-purple-100'
                    }`}
                  >
                    {bs.damaged ? (
                      <>
                        <Wrench className="h-3 w-3 shrink-0" />
                        <span>{formatNum(repairCost)}</span>
                      </>
                    ) : maxed ? (
                      <>
                        <CheckCircle2 className="h-3 w-3 shrink-0" />
                        <span>5/5</span>
                      </>
                    ) : (
                      <>
                        <Coins className="h-3 w-3 shrink-0" />
                        <span>{formatNum(upgradeCost)}</span>
                      </>
                    )}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Crisp Bottom Guide Strip */}
        <div className="pointer-events-none absolute inset-x-0 bottom-2 z-30 flex justify-center px-3">
          <div className="flex items-center gap-1.5 rounded-xl border border-amber-300/60 bg-[#17062e]/88 px-3 py-1 text-[11px] font-extrabold text-amber-100 shadow-lg backdrop-blur-sm">
            <Sparkles className="h-3.5 w-3.5 text-amber-300 shrink-0" />
            <span>
              {isAr
                ? 'انزل على أي بناية باش تكبّرها وتزيّنها حتى 5 نجوم!'
                : 'Touchez un bâtiment pour l’agrandir jusqu’à 5 étoiles !'}
            </span>
          </div>
        </div>
      </div>

      {/* RICH 3D BUILDING UPGRADE POPUP */}
      {selectedBuilding && (() => {
        const bs = state.buildings[selectedBuilding.id] ?? { level: 0, damaged: false };
        const maxed = bs.level >= 5;
        const cost = Math.round(
          getBuildingUpgradeCost(selectedBuilding.baseCost, bs.level) * costScale
        );
        const repairCost = Math.round(cost * 0.45);
        const activeCost = bs.damaged ? repairCost : cost;
        const canAfford = state.coins >= activeCost;

        return (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
            onClick={() => setSelectedBuildingId(null)}
          >
            <div
              className="gold-frame animate-pop-in w-full max-w-xs sm:max-w-sm rounded-3xl bg-gradient-to-b from-[#3a1568] via-[#240a44] to-[#16052c] p-5 text-center"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                onClick={() => setSelectedBuildingId(null)}
                className="ms-auto mb-2 flex h-9 w-9 items-center justify-center rounded-xl border border-amber-300/50 bg-purple-900 text-amber-200 hover:bg-purple-800"
                aria-label={isAr ? 'إغلاق' : 'Fermer'}
              >
                <X className="h-4 w-4" />
              </button>

              <div className="mx-auto w-44">
                <BuildingArtTile
                  kind={selectedBuilding.icon}
                  name={isAr ? selectedBuilding.name.ar : selectedBuilding.name.fr}
                  level={bs.level}
                  damaged={bs.damaged}
                  large
                />
              </div>

              <h2 className="mt-3 text-2xl font-black gold-text-shimmer">
                {isAr ? selectedBuilding.name.ar : selectedBuilding.name.fr}
              </h2>

              <div className="mt-2 flex items-center justify-center gap-1.5">
                {[0, 1, 2, 3, 4].map((sIdx) => (
                  <Star
                    key={sIdx}
                    className={`h-6 w-6 ${
                      sIdx < bs.level
                        ? 'fill-amber-300 text-amber-300 drop-shadow-[0_0_6px_rgba(253,224,71,0.85)]'
                        : 'fill-purple-950 text-purple-600'
                    }`}
                  />
                ))}
              </div>
              <p className="mt-1 font-num text-xs font-extrabold text-purple-200">
                {bs.level}/5 {isAr ? 'نجوم' : 'étoiles'}
              </p>

              {bs.damaged && (
                <div className="mt-3 rounded-xl border-2 border-orange-400/70 bg-orange-950/70 px-3 py-2 text-xs font-extrabold text-orange-100">
                  {isAr
                    ? 'البناية مكسّرة بالهجوم! صلّحها باش ترجع تلمع.'
                    : 'Bâtiment endommagé ! Réparez-le !'}
                </div>
              )}

              <div className="mt-4">
                {bs.damaged ? (
                  <button
                    onClick={() => triggerUpgrade(selectedBuilding.id, true)}
                    disabled={!canAfford}
                    className="btn-gold flex w-full min-h-[58px] items-center justify-center gap-2 rounded-2xl text-base font-black"
                  >
                    <Wrench className="h-5 w-5" />
                    <span>{isAr ? 'صلّح البناية' : 'Réparer'}</span>
                    <span className="font-num">{formatNum(repairCost)}</span>
                  </button>
                ) : maxed ? (
                  <div className="flex min-h-[54px] items-center justify-center gap-2 rounded-2xl border-2 border-emerald-300/60 bg-emerald-900/45 text-sm font-black text-emerald-200">
                    <CheckCircle2 className="h-5 w-5" />
                    <span>{isAr ? 'مكتملة 5 نجوم!' : 'Terminé 5 étoiles !'}</span>
                  </div>
                ) : (
                  <button
                    onClick={() => triggerUpgrade(selectedBuilding.id, false)}
                    disabled={!canAfford}
                    className="btn-gold flex w-full min-h-[58px] items-center justify-center gap-2 rounded-2xl text-base font-black"
                  >
                    <ArrowUpCircle className="h-5 w-5" />
                    <span>{isAr ? 'طوّر' : 'Améliorer'}</span>
                    <span className="font-num">{formatNum(cost)}</span>
                  </button>
                )}

                {!maxed && !canAfford && (
                  <p className="mt-2 text-xs font-bold text-orange-300">
                    {isAr
                      ? `ناقصك ${formatNum(activeCost - state.coins)} ذهب! العب سبين باش تربح.`
                      : `Manque ${formatNum(activeCost - state.coins)} or !`}
                  </p>
                )}
              </div>
            </div>
          </div>
        );
      })()}

      {/* KINGDOM ROADMAP MODAL */}
      {mapOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/78 p-4 backdrop-blur-sm"
          onClick={() => setMapOpen(false)}
        >
          <div
            className="gold-frame animate-pop-in w-full max-w-md rounded-3xl bg-gradient-to-b from-[#33115b] to-[#19062e] p-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-lg font-black gold-text-shimmer">
                {isAr ? 'خريطة الممالك والقرى' : 'Carte des Royaumes'}
              </h3>
              <button
                onClick={() => setMapOpen(false)}
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-amber-300/40 bg-purple-900 text-amber-200"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="space-y-2.5">
              {VILLAGES.map((v, i) => {
                const isCurrent = i === villageIdx;
                const isDone = state.currentVillageIndex > i;
                return (
                  <div
                    key={v.id}
                    className={`flex items-center gap-3 rounded-2xl border-2 p-2.5 text-xs font-bold ${
                      isCurrent
                        ? 'border-amber-300 bg-amber-500/20 text-amber-100'
                        : isDone
                          ? 'border-emerald-400/50 bg-emerald-950/40 text-emerald-100'
                          : 'border-purple-700/70 bg-purple-950/60 text-purple-300'
                    }`}
                  >
                    <img
                      src={VILLAGE_BACKDROPS[i].src}
                      alt={isAr ? v.name.ar : v.name.fr}
                      referrerPolicy="no-referrer"
                      className="h-14 w-14 shrink-0 rounded-xl border border-amber-300/50 object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-sm font-black">
                        {isAr ? v.name.ar : v.name.fr}
                      </div>
                      <div className="truncate opacity-85">
                        {isAr ? v.subtitle.ar : v.subtitle.fr}
                      </div>
                    </div>
                    <span className="shrink-0 font-black">
                      {isCurrent
                        ? isAr
                          ? 'الآن'
                          : 'En cours'
                        : isDone
                          ? isAr
                            ? 'مكتملة'
                            : 'Fini'
                          : isAr
                            ? 'مقفولة'
                            : 'Bientôt'}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
