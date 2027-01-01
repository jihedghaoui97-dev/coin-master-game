import { useEffect, useState } from 'react';
import {
  Disc3,
  Flame,
  Gift,
  Hammer,
  Info,
  Shield,
  Sparkles,
  Star,
  Swords,
  Trophy,
  X,
  Zap,
} from 'lucide-react';
import {
  BetMultiplier,
  GameState,
  NavTab,
  SymbolId,
} from '../types/game';
import {
  ASSETS,
  SYMBOL_META,
  SYMBOL_ORDER,
  TREASURE_MILESTONES,
  VILLAGES,
  formatCountdown,
  formatNum,
} from '../data/gameData';
import { SymbolIcon } from './SymbolIcon';

interface SpinMachineViewProps {
  state: GameState;
  reels: [SymbolId, SymbolId, SymbolId];
  spinning: boolean;
  reelSpinning: [boolean, boolean, boolean];
  reelLanded: [boolean, boolean, boolean];
  suspenseActive: boolean;
  lastBanner: { text: string; tone: 'gold' | 'purple' | 'orange' | 'sky' } | null;
  floatingReward: { id: number; text: string } | null;
  onSpin: () => void;
  onChangeBet: (bet: BetMultiplier) => void;
  onNavigate: (tab: NavTab) => void;
  onOpenRevenge: (actorId: string, eventId: string) => void;
  nowMs: number;
}

export function SpinMachineView({
  state,
  reels,
  spinning,
  reelSpinning,
  reelLanded,
  suspenseActive,
  lastBanner,
  floatingReward,
  onSpin,
  onChangeBet,
  onNavigate,
  onOpenRevenge,
  nowMs,
}: SpinMachineViewProps) {
  const isAr = state.language === 'ar';
  const [heroLoaded, setHeroLoaded] = useState(true);
  const [legendOpen, setLegendOpen] = useState(false);

  const village = VILLAGES[state.currentVillageIndex % VILLAGES.length];
  const villageMaxLevel = village.buildings.length * 5;
  const villageCurrentLevel = village.buildings.reduce(
    (sum, b) => sum + (state.buildings[b.id]?.level ?? 0),
    0
  );

  // Event progress
  const nextMilestone =
    TREASURE_MILESTONES.find((m) => !state.eventClaimedSteps.includes(m.step)) ??
    TREASURE_MILESTONES[TREASURE_MILESTONES.length - 1];
  const eventPct = Math.min(100, Math.round((state.eventPoints / nextMilestone.target) * 100));
  const claimableEventCount = TREASURE_MILESTONES.filter(
    (m) => state.eventPoints >= m.target && !state.eventClaimedSteps.includes(m.step)
  ).length;

  const freeGiftReady = nowMs >= state.freeGiftNextAt;
  const wheelReady = nowMs >= state.wheelNextFreeAt;
  const todayStr = new Date().toISOString().slice(0, 10);
  const dailyReady = state.lastDailyClaimDate !== todayStr;
  const doubleActive = state.doubleProfitUntil > nowMs;

  const pendingGoldCount = state.pendingGoldGifts.filter(
    (g) => g.recipientId === state.playerId
  ).length;
  const unrevengedEvent = state.activityLog.find((e) => e.canRevenge && !e.revenged && e.actorId);

  const canSpin = state.spins >= state.betMultiplier && !spinning;

  // Spacebar spin shortcut on desktop
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'Space' && !e.repeat) {
        const tag = (e.target as HTMLElement)?.tagName;
        if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
        e.preventDefault();
        if (canSpin) onSpin();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [canSpin, onSpin]);

  return (
    <div className="relative mx-auto flex h-[calc(100dvh-122px-env(safe-area-inset-bottom))] max-w-7xl flex-col overflow-hidden px-2 py-1.5 sm:px-4 lg:block lg:h-auto lg:overflow-visible lg:px-5 lg:py-4">
      {/* Scenic twilight palace backdrop */}
      <div className="relative flex flex-1 min-h-0 flex-col overflow-hidden rounded-2xl sm:rounded-3xl border border-amber-400/25 shadow-2xl">
        {heroLoaded && (
          <img
            src={ASSETS.heroBanner}
            alt={isAr ? 'خلفية مملكة المجوهرات' : 'Palais du Royaume des Joyaux'}
            referrerPolicy="no-referrer"
            onError={() => setHeroLoaded(false)}
            className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center opacity-55"
          />
        )}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#1a0834]/85 via-[#220a45]/72 to-[#16062b]/95" />

        <div className="relative z-10 flex flex-1 min-h-0 flex-col justify-between gap-2 p-2.5 sm:p-4 lg:grid lg:grid-cols-12 lg:items-start lg:gap-5 lg:p-6">
          {/* LEFT / MAIN STAGE: Compact single-screen Spin cockpit on mobile, spacious on desktop */}
          <div className="flex flex-1 min-h-0 flex-col justify-between gap-1.5 sm:gap-2.5 lg:col-span-8 lg:justify-start lg:items-center lg:gap-4">
            {/* TOP STATUS STACK — always shrink-0 & above machine (z-20) so nothing ever hides behind reels! */}
            <div className="relative z-20 flex w-full shrink-0 flex-col gap-1.5">
              {/* Row 1: Prominent Spins Count + Compact Treasure Event */}
              <div className="flex w-full items-stretch gap-1.5 sm:gap-2">
                <button
                  onClick={() => onNavigate('gifts')}
                  className="flex shrink-0 items-center gap-1.5 rounded-xl border border-emerald-400/55 bg-[#1a0735]/95 px-2.5 py-1.5 text-start backdrop-blur-sm hover:border-emerald-300 transition-colors"
                  title={isAr ? 'السبينات المتوفرة' : 'Spins disponibles'}
                >
                  <Zap className="h-4 w-4 text-emerald-400 shrink-0" />
                  <div className="leading-none">
                    <div className="font-num text-sm sm:text-base font-black text-white">
                      {formatNum(state.spins)}
                    </div>
                    <div className="font-num text-[9px] sm:text-[10px] font-bold text-emerald-300 whitespace-nowrap">
                      {state.spins < state.maxAutoRegenSpins
                        ? `+1 · ${formatCountdown(state.nextRegenAt, nowMs)}`
                        : isAr
                          ? 'سبين'
                          : 'spins'}
                    </div>
                  </div>
                </button>

                <button
                  onClick={() => onNavigate('gifts')}
                  className="flex flex-1 min-w-0 items-center gap-2 rounded-xl border border-amber-400/45 bg-[#1e093b]/92 px-2.5 py-1.5 text-start backdrop-blur-sm hover:border-amber-300 transition-colors"
                >
                  <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-amber-400 to-orange-600 text-[#2e1065]">
                    <Trophy className="h-4 w-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-1 text-[10px] sm:text-xs font-extrabold leading-tight">
                      <span className="truncate text-amber-200">
                        {isAr ? `حدث الكنز · م${nextMilestone.step}` : `Trésor · P${nextMilestone.step}`}
                      </span>
                      <span className="font-num text-amber-300 shrink-0">
                        {Math.min(state.eventPoints, nextMilestone.target)}/{nextMilestone.target}
                      </span>
                    </div>
                    <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-purple-950/90 border border-amber-400/25">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-amber-500 via-yellow-300 to-amber-500 transition-all duration-300"
                        style={{ width: `${eventPct}%` }}
                      />
                    </div>
                  </div>
                  {claimableEventCount > 0 && (
                    <span className="rounded-lg bg-emerald-400 px-1.5 py-0.5 text-[10px] font-black text-emerald-950 shrink-0">
                      {isAr ? 'خذ' : '!'}
                    </span>
                  )}
                </button>
              </div>

              {/* Row 2: Separate, crystal-clear Shields (max 3) AND Village Stars (max 25) */}
              <div className="grid grid-cols-2 gap-1.5 sm:gap-2">
                {/* Shields Box (strictly out of 3) */}
                <div className="flex items-center justify-between gap-1.5 rounded-xl border border-sky-400/45 bg-[#1b0836]/92 px-2.5 py-1.5">
                  <div className="flex items-center gap-0.5 shrink-0">
                    {[0, 1, 2].map((idx) => (
                      <Shield
                        key={idx}
                        className={`h-3.5 w-3.5 sm:h-4 sm:w-4 ${
                          idx < state.shields
                            ? 'text-sky-400 fill-sky-400/35'
                            : 'text-purple-700'
                        }`}
                      />
                    ))}
                  </div>
                  <span className="font-num text-[10px] sm:text-xs font-extrabold text-sky-200 whitespace-nowrap">
                    {isAr
                      ? `الدروع: ${state.shields}/${state.maxShields}`
                      : `Boucliers: ${state.shields}/${state.maxShields}`}
                  </span>
                </div>

                {/* Village Stars Box (clearly labeled!) */}
                <button
                  onClick={() => onNavigate('village')}
                  className="flex items-center justify-between gap-1.5 rounded-xl border border-amber-400/40 bg-[#1b0836]/92 px-2.5 py-1.5 hover:border-amber-300 transition-colors"
                >
                  <span className="flex items-center gap-1 text-[10px] sm:text-xs font-extrabold text-amber-200 truncate">
                    <Star className="h-3.5 w-3.5 fill-amber-300 text-amber-300 shrink-0" />
                    <span className="truncate">{isAr ? 'نجوم القرية' : 'Étoiles village'}</span>
                  </span>
                  <span className="font-num text-[10px] sm:text-xs font-black text-amber-300 shrink-0">
                    {villageCurrentLevel}/{villageMaxLevel}
                  </span>
                </button>
              </div>

              {/* Row 3: Fully visible Buffs / Golden Hammer / Revenge / Gold Gift buttons ABOVE the machine */}
              {(doubleActive ||
                state.goldenHammerCharges > 0 ||
                pendingGoldCount > 0 ||
                Boolean(unrevengedEvent?.actorId)) && (
                <div className="flex w-full flex-wrap items-center justify-center gap-1.5 pt-0.5 text-[11px] sm:text-xs font-extrabold">
                  {doubleActive && (
                    <div className="flex min-h-[28px] items-center gap-1 rounded-xl bg-fuchsia-950/95 border border-fuchsia-400/65 px-2.5 py-1 text-fuchsia-200 shadow">
                      <Flame className="h-3.5 w-3.5 text-fuchsia-300 shrink-0" />
                      <span>x2</span>
                      <span className="font-num text-amber-300">
                        {formatCountdown(state.doubleProfitUntil, nowMs)}
                      </span>
                    </div>
                  )}

                  {state.goldenHammerCharges > 0 && (
                    <div className="flex min-h-[28px] items-center gap-1 rounded-xl bg-amber-950/95 border border-amber-400/65 px-2.5 py-1 text-amber-200 shadow">
                      <Hammer className="h-3.5 w-3.5 text-amber-300 shrink-0" />
                      <span className="font-num whitespace-nowrap">
                        {isAr ? `مطرقة ذهبية ×${state.goldenHammerCharges}` : `Marteau Or ×${state.goldenHammerCharges}`}
                      </span>
                    </div>
                  )}

                  {unrevengedEvent && unrevengedEvent.actorId && (
                    <button
                      onClick={() => onOpenRevenge(unrevengedEvent.actorId!, unrevengedEvent.id)}
                      className="flex lg:hidden min-h-[28px] items-center gap-1 rounded-xl bg-orange-500/30 border border-orange-300/80 px-2.5 py-1 text-orange-100 shadow hover:bg-orange-500/45"
                    >
                      <Swords className="h-3.5 w-3.5 text-orange-300 shrink-0" />
                      <span className="whitespace-nowrap">{isAr ? 'انتقم!' : 'Venger !'}</span>
                    </button>
                  )}

                  {pendingGoldCount > 0 && (
                    <button
                      onClick={() => onNavigate('cards')}
                      className="foil-sweep flex min-h-[28px] items-center gap-1 rounded-xl border border-amber-300 bg-gradient-to-r from-amber-600 to-amber-400 px-2.5 py-1 text-[#2a1002] font-black shadow"
                    >
                      <Sparkles className="h-3.5 w-3.5 shrink-0" />
                      <span className="whitespace-nowrap">
                        {isAr
                          ? `بطاقة ذهبية (${pendingGoldCount}) افتح!`
                          : `Carte Or (${pendingGoldCount}) !`}
                      </span>
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* THE 3-REEL SLOT MACHINE (Clean z-10, guaranteed gap below top bar!) */}
            <div className="relative z-10 my-auto w-full max-w-xl shrink-0 pt-1">
              {floatingReward && (
                <div
                  key={floatingReward.id}
                  className="animate-float-reward pointer-events-none absolute left-1/2 -top-2 z-30 whitespace-nowrap rounded-2xl bg-gradient-to-b from-amber-300 to-amber-500 px-4 py-1.5 text-base sm:text-xl font-black text-[#2d1202] shadow-2xl border-2 border-white/70"
                >
                  {floatingReward.text}
                </div>
              )}

              <div className="gold-frame relative rounded-2xl sm:rounded-[2rem] bg-gradient-to-b from-[#441980] via-[#280d52] to-[#170631] p-2 sm:p-4 lg:p-5">
                {/* Machine Crown Top */}
                <div className="mb-1.5 sm:mb-2 flex items-center justify-between px-1">
                  <div className="flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-yellow-200 shadow-[0_0_6px_#fde047]" />
                    <span className="text-[11px] sm:text-sm font-black gold-text-shimmer">
                      {isAr ? 'ماكينة المجوهرات' : 'Rouleaux Royaux'}
                    </span>
                  </div>
                  <span className="font-num rounded-lg border border-amber-300/40 bg-[#1a0735]/85 px-2 py-0.5 text-[11px] sm:text-xs font-black text-amber-200">
                    {isAr ? `رهان x${state.betMultiplier}` : `Mise x${state.betMultiplier}`}
                  </span>
                </div>

                {/* Reels Row */}
                <div className="relative grid grid-cols-3 gap-2 sm:gap-3.5 rounded-xl sm:rounded-2xl bg-gradient-to-b from-[#0e031f] via-[#170630] to-[#0e031f] p-2 sm:p-3.5 border-2 border-amber-300/55 shadow-[inset_0_8px_20px_rgba(0,0,0,0.85)]">
                  {/* Center Payline Indicator */}
                  <div className="pointer-events-none absolute inset-x-1 top-1/2 -translate-y-1/2 border-y border-amber-300/30 bg-amber-300/[0.04] h-16 sm:h-24" />

                  {reels.map((sym, idx) => {
                    const isReelSpin = reelSpinning[idx];
                    const isReelLand = reelLanded[idx];
                    const isThirdSuspense = idx === 2 && suspenseActive && isReelSpin;
                    const meta = SYMBOL_META[sym];

                    return (
                      <div
                        key={idx}
                        className={`relative flex h-[clamp(96px,17dvh,148px)] lg:h-40 flex-col items-center justify-center overflow-hidden rounded-xl sm:rounded-2xl border-2 bg-gradient-to-b transition-all duration-150 shadow-[inset_0_6px_12px_rgba(255,255,255,0.12),inset_0_-8px_16px_rgba(0,0,0,0.45)] ${
                          meta.bg
                        } ${
                          isThirdSuspense
                            ? 'border-amber-200 reel-suspense scale-[1.03]'
                            : isReelSpin
                              ? 'border-purple-400/50'
                              : `${meta.ring}`
                        } ${isReelLand ? 'reel-landed' : ''}`}
                      >
                        {/* Glossy glass dome highlight across upper reel window */}
                        <div className="pointer-events-none absolute inset-x-0 top-0 h-[36%] bg-gradient-to-b from-white/22 to-transparent" />
                        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[20%] bg-gradient-to-t from-black/35 to-transparent" />
                        {isThirdSuspense && (
                          <div className="absolute -top-2.5 rounded-md bg-amber-400 px-1.5 py-0.5 text-[9px] sm:text-xs font-black text-[#2c1303] shadow whitespace-nowrap">
                            {isAr ? 'يا رب!' : 'Suspense !'}
                          </div>
                        )}

                        <div
                          className={`transition-transform duration-100 ${
                            isReelSpin
                              ? isThirdSuspense
                                ? 'scale-105'
                                : 'opacity-90 scale-95 blur-[0.6px]'
                              : 'scale-100'
                          }`}
                        >
                          <SymbolIcon
                            symbol={sym}
                            className="h-14 w-14 sm:h-20 sm:w-20 lg:h-24 lg:w-24 drop-shadow-[0_6px_12px_rgba(0,0,0,0.45)]"
                          />
                        </div>

                        <span className="mt-0.5 sm:mt-1 text-[11px] sm:text-sm font-extrabold text-amber-100 whitespace-nowrap">
                          {isAr ? meta.label.ar : meta.label.fr}
                        </span>
                      </div>
                    );
                  })}
                </div>

                {/* Result Message Banner */}
                <div className="mt-2 flex min-h-[34px] sm:min-h-[40px] items-center justify-center rounded-xl bg-[#15062b]/90 px-2.5 py-1 text-center border border-purple-700/50">
                  {lastBanner ? (
                    <span
                      className={`text-xs sm:text-sm font-extrabold leading-tight ${
                        lastBanner.tone === 'gold'
                          ? 'text-amber-300'
                          : lastBanner.tone === 'orange'
                            ? 'text-orange-300'
                            : lastBanner.tone === 'sky'
                              ? 'text-sky-300'
                              : 'text-fuchsia-200'
                      }`}
                    >
                      {lastBanner.text}
                    </span>
                  ) : (
                    <span className="text-[11px] sm:text-xs font-semibold text-purple-300 leading-tight">
                      {isAr
                        ? '3 رموز كيف كيف = الجائزة الكبيرة!'
                        : '3 symboles identiques = gros gain !'}
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* CONTROLS ROW: Bet x1 / x2 / x5 SIDE-BY-SIDE WITH BIG GOLDEN SPIN BUTTON (Mobile & Desktop!) */}
            <div className="w-full max-w-xl shrink-0 space-y-2">
              <div className="flex w-full flex-row items-stretch gap-2">
                {/* Bet Multiplier beside SPIN */}
                <div className="grid grid-cols-3 gap-1 sm:gap-1.5 w-[132px] sm:w-[176px] lg:w-52 shrink-0">
                  {([1, 2, 5] as BetMultiplier[]).map((mult) => {
                    const active = state.betMultiplier === mult;
                    return (
                      <button
                        key={mult}
                        onClick={() => onChangeBet(mult)}
                        disabled={spinning}
                        className={`min-h-[58px] sm:min-h-[66px] rounded-xl sm:rounded-2xl text-sm sm:text-lg font-black font-num transition-all border-2 ${
                          active
                            ? 'bg-gradient-to-b from-fuchsia-400 via-purple-600 to-purple-900 border-amber-200 text-amber-100 shadow-[0_6px_0_#3b0764,0_0_16px_rgba(232,121,249,0.55)] scale-[1.03]'
                            : 'bg-gradient-to-b from-[#3b176f] to-[#1e0a3e] border-purple-500/70 text-purple-100 shadow-[0_4px_0_#140429] hover:border-amber-300/75'
                        }`}
                      >
                        x{mult}
                      </button>
                    );
                  })}
                </div>

                {/* Big Gleaming Golden SPIN Button */}
                <button
                  onClick={onSpin}
                  disabled={!canSpin}
                  className="btn-gold flex-1 min-h-[60px] sm:min-h-[68px] lg:min-h-[72px] rounded-xl sm:rounded-2xl px-3 sm:px-6 text-xl sm:text-3xl font-black tracking-wide flex items-center justify-center gap-1.5 sm:gap-2.5"
                >
                  <span className="truncate">
                    {spinning
                      ? suspenseActive
                        ? isAr
                          ? 'استنّى...'
                          : 'Suspense...'
                        : isAr
                          ? 'يدور...'
                          : 'En cours...'
                      : state.spins < state.betMultiplier
                        ? isAr
                          ? `يلزم ${state.betMultiplier} سبين`
                          : `${state.betMultiplier} spins requis`
                        : isAr
                          ? 'سبين'
                          : 'SPIN'}
                  </span>
                  {!spinning && state.spins >= state.betMultiplier && (
                    <span className="text-xs sm:text-base font-extrabold font-num opacity-85 shrink-0">
                      (-{state.betMultiplier})
                    </span>
                  )}
                </button>
              </div>

              {/* Out of spins inline compact CTA */}
              {state.spins < state.betMultiplier && !spinning && (
                <div className="flex justify-center gap-2">
                  <button
                    onClick={() => onNavigate('gifts')}
                    className="btn-purple rounded-xl px-3 py-1.5 text-xs font-extrabold"
                  >
                    {isAr ? 'هدية مجانية' : 'Cadeau gratuit'}
                  </button>
                  <button
                    onClick={() => onNavigate('shop')}
                    className="btn-gold rounded-xl px-3 py-1.5 text-xs font-extrabold"
                  >
                    {isAr ? 'اشري سبينات' : 'Acheter spins'}
                  </button>
                </div>
              )}

              {/* Mobile-only ultra-compact quick strip so all side features stay 1 tap away with zero scroll! */}
              <div className="grid grid-cols-3 gap-1.5 lg:hidden">
                <button
                  onClick={() => onNavigate('gifts')}
                  className="flex min-h-[34px] items-center justify-center gap-1 rounded-xl border border-purple-700/60 bg-[#1a0735]/90 px-2 text-[11px] font-bold text-amber-100"
                >
                  <Gift className="h-3.5 w-3.5 text-amber-300 shrink-0" />
                  <span className="truncate">
                    {dailyReady || freeGiftReady
                      ? isAr
                        ? 'هدية جاهزة!'
                        : 'Cadeau !'
                      : isAr
                        ? 'الهدايا'
                        : 'Cadeaux'}
                  </span>
                </button>
                <button
                  onClick={() => onNavigate('gifts')}
                  className="flex min-h-[34px] items-center justify-center gap-1 rounded-xl border border-purple-700/60 bg-[#1a0735]/90 px-2 text-[11px] font-bold text-amber-100"
                >
                  <Disc3 className="h-3.5 w-3.5 text-fuchsia-300 shrink-0" />
                  <span className="truncate">
                    {wheelReady
                      ? isAr
                        ? 'عجلة مجانية'
                        : 'Roue +'
                      : formatCountdown(state.wheelNextFreeAt, nowMs)}
                  </span>
                </button>
                <button
                  onClick={() => setLegendOpen(true)}
                  className="flex min-h-[34px] items-center justify-center gap-1 rounded-xl border border-purple-700/60 bg-[#1a0735]/90 px-2 text-[11px] font-bold text-amber-100"
                >
                  <Info className="h-3.5 w-3.5 text-sky-300 shrink-0" />
                  <span className="truncate">{isAr ? 'الرموز' : 'Symboles'}</span>
                </button>
              </div>
            </div>
          </div>

          {/* RIGHT PANEL (Desktop full view — all features preserved!) */}
          <div className="hidden lg:flex lg:flex-col lg:gap-3.5 lg:col-span-4">
            {/* Quick Gifts & Wheel Card */}
            <div className="rounded-2xl border border-amber-400/30 bg-[#1e093b]/88 p-4 backdrop-blur-sm">
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-base font-extrabold text-amber-200">
                  {isAr ? 'هدايا وفرص اليوم' : 'Cadeaux & Bonus'}
                </h2>
                <Gift className="h-5 w-5 text-amber-300" />
              </div>
              <div className="grid grid-cols-1 gap-2">
                <button
                  onClick={() => onNavigate('gifts')}
                  className="flex items-center justify-between rounded-xl bg-purple-900/75 border border-purple-600/50 px-3.5 py-3 text-start hover:border-amber-400/60 transition-colors min-h-[48px]"
                >
                  <span className="text-sm font-bold text-white">
                    {isAr ? 'تقويم 7 أيام' : 'Calendrier 7 jours'}
                  </span>
                  <span className={`text-xs font-black ${dailyReady ? 'text-emerald-300' : 'text-purple-300'}`}>
                    {dailyReady ? (isAr ? 'جاهز!' : 'Prêt !') : (isAr ? `نهار ${state.dailyStreakDay}/7` : `Jour ${state.dailyStreakDay}/7`)}
                  </span>
                </button>
                <button
                  onClick={() => onNavigate('gifts')}
                  className="flex items-center justify-between rounded-xl bg-purple-900/75 border border-purple-600/50 px-3.5 py-3 text-start hover:border-amber-400/60 transition-colors min-h-[48px]"
                >
                  <span className="text-sm font-bold text-white">
                    {isAr ? 'هدية بعداد' : 'Cadeau minuteur'}
                  </span>
                  <span className={`text-xs font-black font-num ${freeGiftReady ? 'text-emerald-300' : 'text-amber-200'}`}>
                    {freeGiftReady ? (isAr ? 'افتح توّة!' : 'Ouvrir !') : formatCountdown(state.freeGiftNextAt, nowMs)}
                  </span>
                </button>
                <button
                  onClick={() => onNavigate('gifts')}
                  className="flex items-center justify-between rounded-xl bg-purple-900/75 border border-purple-600/50 px-3.5 py-3 text-start hover:border-amber-400/60 transition-colors min-h-[48px]"
                >
                  <span className="flex items-center gap-2 text-sm font-bold text-white">
                    <Disc3 className="h-4 w-4 text-amber-300" />
                    {isAr ? 'عجلة الهدايا' : 'Roue de la Fortune'}
                  </span>
                  <span className={`text-xs font-black font-num ${wheelReady ? 'text-emerald-300' : 'text-amber-200'}`}>
                    {wheelReady ? (isAr ? 'لفّة مجانية!' : 'Gratuite !') : formatCountdown(state.wheelNextFreeAt, nowMs)}
                  </span>
                </button>
              </div>
            </div>

            {/* Revenge Alert Preview */}
            {unrevengedEvent && unrevengedEvent.actorId && (
              <div className="rounded-2xl border border-orange-400/45 bg-gradient-to-br from-orange-950/75 to-[#240a40]/90 p-4">
                <div className="flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 text-xs font-extrabold text-orange-300">
                      <Swords className="h-4 w-4 shrink-0" />
                      <span>{isAr ? 'انتقام واجد!' : 'Vengeance dispo !'}</span>
                    </div>
                    <p className="mt-1 truncate text-sm font-bold text-white">
                      {isAr
                        ? `${unrevengedEvent.actorName} هاجمك!`
                        : `${unrevengedEvent.actorName} vous a attaqué !`}
                    </p>
                  </div>
                  <button
                    onClick={() => onOpenRevenge(unrevengedEvent.actorId!, unrevengedEvent.id)}
                    className="btn-gold rounded-xl px-4 py-2.5 text-sm font-black shrink-0 min-h-[44px]"
                  >
                    {isAr ? 'انتقم' : 'Venger'}
                  </button>
                </div>
              </div>
            )}

            {/* Compact Symbol Legend */}
            <div className="rounded-2xl border border-purple-600/35 bg-[#1e093b]/85 p-4">
              <h3 className="mb-2.5 text-sm font-extrabold text-amber-200">
                {isAr ? 'رموز الماكينة (3 كيف كيف)' : 'Symboles (×3 identiques)'}
              </h3>
              <div className="grid grid-cols-2 gap-2">
                {SYMBOL_ORDER.map((id) => {
                  const m = SYMBOL_META[id];
                  return (
                    <div
                      key={id}
                      className="flex items-center gap-2 rounded-xl bg-purple-950/75 px-2.5 py-2 border border-purple-800/60"
                    >
                      <SymbolIcon symbol={id} className="h-8 w-8 shrink-0" />
                      <div className="min-w-0">
                        <div className="truncate text-xs font-extrabold text-white">
                          {isAr ? m.label.ar : m.label.fr}
                        </div>
                        <div className="truncate text-[11px] text-purple-300">
                          {isAr ? m.desc.ar : m.desc.fr}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Symbols Legend Modal (keeps legend accessible without lengthening spin screen) */}
      {legendOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm lg:hidden"
          onClick={() => setLegendOpen(false)}
        >
          <div
            className="gold-frame animate-pop-in w-full max-w-sm rounded-3xl bg-[#220a45] p-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-base font-black text-amber-200">
                {isAr ? 'رموز الماكينة (3 كيف كيف)' : 'Symboles (×3 identiques)'}
              </h3>
              <button
                onClick={() => setLegendOpen(false)}
                className="flex h-8 w-8 items-center justify-center rounded-xl bg-purple-900 text-amber-200"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {SYMBOL_ORDER.map((id) => {
                const m = SYMBOL_META[id];
                return (
                  <div
                    key={id}
                    className="flex items-center gap-2 rounded-xl bg-purple-950/80 px-2.5 py-2 border border-purple-800/70"
                  >
                    <SymbolIcon symbol={id} className="h-9 w-9 shrink-0" />
                    <div className="min-w-0">
                      <div className="truncate text-xs font-extrabold text-white">
                        {isAr ? m.label.ar : m.label.fr}
                      </div>
                      <div className="truncate text-[10px] text-purple-300">
                        {isAr ? m.desc.ar : m.desc.fr}
                      </div>
                    </div>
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
