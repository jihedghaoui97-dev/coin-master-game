import { Crown, Music2, Shield, Volume2, VolumeX, Coins, Gem, Zap } from 'lucide-react';
import { GameState } from '../types/game';
import { formatNum } from '../data/gameData';

interface HeaderHUDProps {
  state: GameState;
  onToggleLanguage: () => void;
  onToggleMusic: () => void;
  onToggleSfx: () => void;
  onOpenOwnerPanel: () => void;
  onQuickTab: (tab: 'shop' | 'gifts' | 'cards') => void;
}

export function HeaderHUD({
  state,
  onToggleLanguage,
  onToggleMusic,
  onToggleSfx,
  onOpenOwnerPanel,
  onQuickTab,
}: HeaderHUDProps) {
  const isAr = state.language === 'ar';

  return (
    <header className="sticky top-0 z-30 border-b border-amber-400/25 bg-[#1b0a33]/92 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-3 py-2 sm:px-5 sm:py-2.5">
        {/* Brand Title */}
        <div className="flex items-center gap-2 shrink-0 min-w-0">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-amber-300 via-amber-500 to-amber-700 text-[#2e1065] shadow-md shadow-amber-500/25">
            <Crown className="h-5 w-5" strokeWidth={2.5} />
          </div>
          <span className="font-royal-display gold-text-shimmer hidden sm:inline text-base lg:text-lg font-extrabold tracking-wide whitespace-nowrap">
            {isAr ? 'مملكة المجوهرات' : 'Royaume des Joyaux'}
          </span>
        </div>

        {/* Core Resource Meters */}
        <div className="flex items-center gap-1.5 sm:gap-3 min-w-0 overflow-x-auto no-scrollbar">
          {/* Coins */}
          <button
            onClick={() => onQuickTab('shop')}
            className="flex items-center gap-1.5 rounded-xl bg-[#2d1254]/90 border border-amber-400/35 px-2.5 py-1.5 text-xs sm:text-sm font-bold text-amber-200 hover:border-amber-300 transition-colors shrink-0 min-h-[36px]"
            title={isAr ? 'الفلوس' : 'Pièces'}
          >
            <Coins className="h-4 w-4 text-amber-400 shrink-0" />
            <span className="font-num whitespace-nowrap">{formatNum(state.coins)}</span>
          </button>

          {/* Gems */}
          <button
            onClick={() => onQuickTab('shop')}
            className="flex items-center gap-1.5 rounded-xl bg-[#2d1254]/90 border border-fuchsia-400/35 px-2.5 py-1.5 text-xs sm:text-sm font-bold text-fuchsia-200 hover:border-fuchsia-300 transition-colors shrink-0 min-h-[36px]"
            title={isAr ? 'المجوهرات' : 'Joyaux'}
          >
            <Gem className="h-4 w-4 text-fuchsia-400 shrink-0" />
            <span className="font-num whitespace-nowrap">{formatNum(state.gems)}</span>
          </button>

          {/* Spins */}
          <button
            onClick={() => onQuickTab('gifts')}
            className="flex items-center gap-1.5 rounded-xl bg-[#2d1254]/90 border border-emerald-400/35 px-2.5 py-1.5 text-xs sm:text-sm font-bold text-emerald-200 hover:border-emerald-300 transition-colors shrink-0 min-h-[36px]"
            title={isAr ? 'السبينات' : 'Spins'}
          >
            <Zap className="h-4 w-4 text-emerald-400 shrink-0" />
            <span className="font-num whitespace-nowrap">{formatNum(state.spins)}</span>
          </button>

          {/* Shields (compact on mobile) */}
          <div
            className="hidden md:flex items-center gap-1 rounded-xl bg-[#2d1254]/90 border border-sky-400/35 px-2.5 py-1.5 text-xs sm:text-sm font-bold text-sky-200 shrink-0 min-h-[36px]"
            title={isAr ? 'دروع الحماية' : 'Boucliers'}
          >
            <Shield className="h-4 w-4 text-sky-400 shrink-0" />
            <span className="font-num">{state.shields}/{state.maxShields}</span>
          </div>
        </div>

        {/* Utility Controls */}
        <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
          <button
            onClick={onToggleLanguage}
            className="min-h-[38px] rounded-xl bg-purple-900/90 border border-amber-400/35 px-2.5 text-xs font-extrabold text-amber-200 hover:bg-purple-800 transition-colors whitespace-nowrap shrink-0"
            aria-label={isAr ? 'تبديل اللغة' : 'Changer de langue'}
          >
            {isAr ? 'FR' : 'تونسي'}
          </button>

          <button
            onClick={onToggleMusic}
            className={`hidden sm:flex min-h-[38px] min-w-[38px] items-center justify-center rounded-xl border transition-colors ${
              state.musicEnabled
                ? 'bg-amber-500/20 border-amber-400/60 text-amber-300'
                : 'bg-purple-950/80 border-purple-700/60 text-purple-300/70'
            }`}
            aria-label={isAr ? 'موسيقى' : 'Musique'}
            title={isAr ? 'موسيقى الخلفية' : 'Musique'}
          >
            <Music2 className="h-4 w-4" />
          </button>

          <button
            onClick={onToggleSfx}
            className={`flex min-h-[38px] min-w-[38px] items-center justify-center rounded-xl border transition-colors ${
              state.sfxEnabled
                ? 'bg-purple-900/80 border-purple-500/50 text-amber-200'
                : 'bg-purple-950/80 border-purple-700/60 text-purple-300/70'
            }`}
            aria-label={isAr ? 'الأصوات' : 'Sons'}
            title={isAr ? 'تأثيرات الصوت' : 'Effets sonores'}
          >
            {state.sfxEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
          </button>

          <button
            onClick={onOpenOwnerPanel}
            className="flex min-h-[38px] items-center gap-1 rounded-xl bg-gradient-to-b from-amber-400/25 to-purple-900/80 border border-amber-400/55 px-2.5 text-xs font-bold text-amber-200 hover:brightness-110 transition-all whitespace-nowrap shrink-0"
            title={isAr ? 'لوحة صاحب اللعبة' : 'Panneau Propriétaire'}
          >
            <Crown className="h-4 w-4 text-amber-300 shrink-0" />
            <span className="hidden lg:inline">{isAr ? 'صاحب اللعبة' : 'Propriétaire'}</span>
          </button>
        </div>
      </div>
    </header>
  );
}
