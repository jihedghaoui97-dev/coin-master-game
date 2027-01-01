import { Flame, Gem, Sparkles } from 'lucide-react';
import { GameState } from '../types/game';
import { ASSETS, SHOP_ITEMS, ShopPowerItem, formatCountdown } from '../data/gameData';
import { SymbolIcon } from './SymbolIcon';

interface ShopViewProps {
  state: GameState;
  nowMs: number;
  onBuyPower: (item: ShopPowerItem) => void;
}

export function ShopView({ state, nowMs, onBuyPower }: ShopViewProps) {
  const isAr = state.language === 'ar';
  const doubleActive = state.doubleProfitUntil > nowMs;

  const getIcon = (id: ShopPowerItem['id']) => {
    switch (id) {
      case 'spins_small':
      case 'spins_big':
        return <SymbolIcon symbol="spins" className="h-11 w-11 drop-shadow-[0_4px_8px_rgba(0,0,0,0.45)]" />;
      case 'double_profit':
        return <Flame className="h-8 w-8 text-fuchsia-300 drop-shadow-[0_0_8px_rgba(232,121,249,0.75)]" />;
      case 'shield':
        return <SymbolIcon symbol="shield" className="h-11 w-11 drop-shadow-[0_4px_8px_rgba(0,0,0,0.45)]" />;
      case 'golden_hammer':
        return <SymbolIcon symbol="attack" className="h-11 w-11 drop-shadow-[0_4px_8px_rgba(0,0,0,0.45)]" />;
      case 'silver_pack':
        return <Sparkles className="h-8 w-8 text-slate-100 drop-shadow-[0_0_8px_rgba(226,232,240,0.65)]" />;
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-3 pt-4 pb-24 sm:px-5 lg:pb-10">
      <div className="gold-frame relative mb-5 flex flex-col gap-3 overflow-hidden rounded-3xl p-5 sm:flex-row sm:items-center sm:justify-between">
        <img
          src={ASSETS.heroBanner}
          alt=""
          referrerPolicy="no-referrer"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-50"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#24094a]/90 via-[#2e0f59]/80 to-[#16062c]/90" />
        <div className="relative z-10">
          <h1 className="text-2xl sm:text-3xl font-black gold-text-shimmer">
            {isAr ? 'متجر القوى بالمجوهرات' : 'Boutique des Pouvoirs'}
          </h1>
          <p className="mt-1 text-xs sm:text-sm font-semibold text-purple-100">
            {isAr
              ? 'اشري القوى بالمجوهرات اللي تربحها داخل اللعبة · بلا خلاص حقيقي في النسخة الأولى.'
              : 'Achetez des bonus avec vos joyaux · aucun paiement réel en v1.'}
          </p>
        </div>

        <div className="relative z-10 flex items-center gap-2 rounded-2xl border-2 border-fuchsia-300/65 bg-[#140529]/90 px-4 py-2.5 shrink-0 shadow-xl">
          <Gem className="h-6 w-6 text-fuchsia-400" />
          <span className="font-num text-xl font-black text-fuchsia-100">{state.gems}</span>
          <span className="text-xs font-bold text-purple-200">
            {isAr ? 'جوهرة' : 'joyaux'}
          </span>
        </div>
      </div>

      {/* Active Buffs Summary */}
      {(doubleActive || state.goldenHammerCharges > 0 || state.shields > 0) && (
        <div className="mb-5 flex flex-wrap gap-3 text-xs font-extrabold">
          {doubleActive && (
            <div className="rounded-xl border border-fuchsia-400/50 bg-fuchsia-950/60 px-3.5 py-2 text-fuchsia-200">
              {isAr ? 'مضاعفة الربح x2 شغالة:' : 'Double Gain actif :'}{' '}
              <span className="font-num text-amber-300">
                {formatCountdown(state.doubleProfitUntil, nowMs)}
              </span>
            </div>
          )}
          <div className="rounded-xl border border-amber-400/40 bg-amber-950/50 px-3.5 py-2 text-amber-200">
            {isAr ? 'المطرقة الذهبية:' : 'Marteau d’Or :'}{' '}
            <span className="font-num">{state.goldenHammerCharges}</span>
          </div>
          <div className="rounded-xl border border-sky-400/40 bg-sky-950/50 px-3.5 py-2 text-sky-200">
            {isAr ? 'الدروع:' : 'Boucliers :'}{' '}
            <span className="font-num">
              {state.shields}/{state.maxShields}
            </span>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {SHOP_ITEMS.map((item) => {
          const isShieldFull = item.id === 'shield' && state.shields >= state.maxShields;
          const canAfford = state.gems >= item.costGems && !isShieldFull;

          return (
            <div
              key={item.id}
              className={`relative overflow-hidden flex flex-col justify-between rounded-3xl border-2 p-5 transition-all shadow-[0_10px_24px_rgba(0,0,0,0.45)] ${
                item.highlight
                  ? 'foil-sweep border-amber-200 bg-gradient-to-b from-[#4c1b86] via-[#2c0e52] to-[#1a0735] shadow-amber-500/20'
                  : 'border-amber-400/35 bg-gradient-to-b from-[#2f1159] to-[#190733]'
              }`}
            >
              <div className="pointer-events-none absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-white/10 to-transparent" />
              <div className="relative z-10">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-b from-[#2e1057] to-[#140529] border-2 border-amber-300/50 shadow-inner">
                    {getIcon(item.id)}
                  </div>
                  <span className="rounded-xl border border-amber-300/45 bg-[#16052c]/85 px-2.5 py-1 text-xs font-black text-amber-200">
                    {isAr ? item.amountLabel.ar : item.amountLabel.fr}
                  </span>
                </div>
                <h2 className="mt-4 text-lg font-black text-white">
                  {isAr ? item.name.ar : item.name.fr}
                </h2>
                <p className="mt-1.5 text-xs font-semibold text-purple-200 leading-relaxed">
                  {isAr ? item.desc.ar : item.desc.fr}
                </p>
              </div>

              <button
                onClick={() => onBuyPower(item)}
                disabled={!canAfford}
                className="btn-gold mt-5 flex w-full min-h-[52px] items-center justify-center gap-2 rounded-2xl text-sm font-black"
              >
                <Gem className="h-4 w-4 text-[#2c1303]" />
                <span>
                  {isShieldFull
                    ? isAr
                      ? 'الدروع كاملة (3/3)'
                      : 'Boucliers pleins'
                    : isAr
                      ? `اشري بـ ${item.costGems} جوهرة`
                      : `Acheter · ${item.costGems} joyaux`}
                </span>
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
