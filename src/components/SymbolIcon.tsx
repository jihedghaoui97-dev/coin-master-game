import { SymbolId } from '../types/game';
import { ASSETS } from '../data/gameData';

interface SymbolIconProps {
  symbol: SymbolId;
  className?: string;
}

/**
 * Rich, glossy 3D-shaded mobile game tokens for the 6 slot machine symbols,
 * using deep metallic rims, layered bevels, specular glints, and ambient glow.
 */
export function SymbolIcon({ symbol, className = 'w-16 h-16' }: SymbolIconProps) {
  switch (symbol) {
    case 'coins':
      return (
        <svg viewBox="0 0 96 96" className={className} fill="none" aria-hidden="true">
          <defs>
            <radialGradient id="cRim" cx="35%" cy="25%" r="75%">
              <stop offset="0%" stopColor="#fffde0" />
              <stop offset="40%" stopColor="#facc15" />
              <stop offset="80%" stopColor="#b45309" />
              <stop offset="100%" stopColor="#6c2d03" />
            </radialGradient>
            <radialGradient id="cFace" cx="40%" cy="28%" r="70%">
              <stop offset="0%" stopColor="#fff7a8" />
              <stop offset="50%" stopColor="#f59e0b" />
              <stop offset="100%" stopColor="#92400e" />
            </radialGradient>
            <radialGradient id="cGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#fde047" stopOpacity="0.6" />
              <stop offset="100%" stopColor="#f59e0b" stopOpacity="0" />
            </radialGradient>
          </defs>
          <circle cx="48" cy="50" r="44" fill="url(#cGlow)" />
          <ellipse cx="48" cy="76" rx="30" ry="8" fill="rgba(18,4,36,0.6)" />
          {/* Rear stacked coins */}
          <ellipse cx="32" cy="60" rx="21" ry="8" fill="#7c3605" />
          <circle cx="32" cy="52" r="21" fill="url(#cRim)" stroke="#5c2402" strokeWidth="2.5" />
          <circle cx="32" cy="52" r="15" fill="url(#cFace)" stroke="#fef08a" strokeWidth="1.6" />
          <ellipse cx="64" cy="62" rx="19" ry="7" fill="#7c3605" />
          <circle cx="64" cy="54" r="19" fill="url(#cRim)" stroke="#5c2402" strokeWidth="2.2" />
          {/* Hero front coin */}
          <circle cx="48" cy="44" r="27" fill="url(#cRim)" stroke="#4f1f02" strokeWidth="3" />
          <circle cx="48" cy="44" r="21" fill="url(#cFace)" stroke="#fff7b0" strokeWidth="2" />
          <path d="M48 28l4.8 9.6 10.6 1.5-7.7 7.4 1.8 10.5L48 52l-9.5 5 1.8-10.5-7.7-7.4 10.6-1.5L48 28z" fill="#78350f" />
          <path d="M47 26.5l4.8 9.6 10.6 1.5-7.7 7.4 1.8 10.5L47 50.5l-9.5 5 1.8-10.5-7.7-7.4 10.6-1.5L47 26.5z" fill="#fff8c4" stroke="#b45309" strokeWidth="1.2" />
          {/* Glossy top-left highlight arc */}
          <path d="M29 33c4-7 12-12 20-12 5 0 9 1 12 3" stroke="#ffffff" strokeWidth="3.2" strokeLinecap="round" strokeOpacity="0.8" />
          <circle cx="71" cy="24" r="3" fill="#fffef0" />
          <path d="M71 17v14M64 24h14" stroke="#fffef0" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );

    case 'gems':
      return (
        <svg viewBox="0 0 96 96" className={className} fill="none" aria-hidden="true">
          <defs>
            <radialGradient id="gHalo" cx="50%" cy="48%" r="48%">
              <stop offset="0%" stopColor="#f0abfc" stopOpacity="0.65" />
              <stop offset="100%" stopColor="#7e22ce" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="gGoldBezel" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#fff7b2" />
              <stop offset="50%" stopColor="#f59e0b" />
              <stop offset="100%" stopColor="#78350f" />
            </linearGradient>
            <linearGradient id="gCenter" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#fae8ff" />
              <stop offset="35%" stopColor="#e879f9" />
              <stop offset="75%" stopColor="#9333ea" />
              <stop offset="100%" stopColor="#3b0764" />
            </linearGradient>
            <linearGradient id="gLeft" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="100%" stopColor="#a21caf" />
            </linearGradient>
            <linearGradient id="gRight" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#c026d3" />
              <stop offset="100%" stopColor="#2e1065" />
            </linearGradient>
          </defs>
          <circle cx="48" cy="48" r="44" fill="url(#gHalo)" />
          <ellipse cx="48" cy="82" rx="26" ry="7" fill="rgba(18,4,36,0.58)" />
          {/* Golden bezel backing */}
          <polygon points="28,15 68,15 84,37 48,84 12,37" fill="url(#gGoldBezel)" stroke="#4c1d95" strokeWidth="2.5" strokeLinejoin="round" />
          {/* Facets */}
          <polygon points="31,19 65,19 78,37 48,77 18,37" fill="url(#gCenter)" />
          <polygon points="31,19 48,19 36,37 18,37" fill="url(#gLeft)" fillOpacity="0.88" />
          <polygon points="65,19 78,37 60,37 48,19" fill="#f5d0fe" fillOpacity="0.6" />
          <polygon points="18,37 36,37 48,77" fill="#701a75" fillOpacity="0.6" />
          <polygon points="60,37 78,37 48,77" fill="url(#gRight)" fillOpacity="0.85" />
          <polygon points="36,37 60,37 48,77" fill="#e879f9" fillOpacity="0.45" />
          <polygon points="31,19 65,19 60,37 36,37" fill="#ffffff" fillOpacity="0.32" />
          {/* Crisp specular highlights */}
          <path d="M29 24l9 11M22 36l14 0" stroke="#ffffff" strokeWidth="2.4" strokeLinecap="round" strokeOpacity="0.85" />
          <circle cx="72" cy="20" r="3" fill="#ffffff" />
          <path d="M72 13v14M65 20h14" stroke="#fff7c2" strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="20" cy="60" r="2.2" fill="#f5d0fe" />
        </svg>
      );

    case 'attack':
      return (
        <svg viewBox="0 0 96 96" className={className} fill="none" aria-hidden="true">
          <defs>
            <radialGradient id="aGlow" cx="50%" cy="48%" r="46%">
              <stop offset="0%" stopColor="#fb923c" stopOpacity="0.65" />
              <stop offset="100%" stopColor="#9a3412" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="aHead" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#fff7ed" />
              <stop offset="22%" stopColor="#fdba74" />
              <stop offset="55%" stopColor="#ea580c" />
              <stop offset="100%" stopColor="#7c2d12" />
            </linearGradient>
            <linearGradient id="aGold" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#fff7b2" />
              <stop offset="55%" stopColor="#f59e0b" />
              <stop offset="100%" stopColor="#78350f" />
            </linearGradient>
            <linearGradient id="aWood" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#f59e0b" />
              <stop offset="50%" stopColor="#92400e" />
              <stop offset="100%" stopColor="#451a03" />
            </linearGradient>
          </defs>
          <circle cx="48" cy="48" r="44" fill="url(#aGlow)" />
          <ellipse cx="48" cy="82" rx="28" ry="7" fill="rgba(18,4,36,0.58)" />
          {/* Impact sparks */}
          <path d="M16 32l8 4M12 46h9M76 22l7-5M80 36h7" stroke="#fef08a" strokeWidth="3.2" strokeLinecap="round" />
          {/* Handle */}
          <g transform="rotate(34 48 52)">
            <rect x="40" y="34" width="14" height="46" rx="6" fill="url(#aWood)" stroke="#2c0e03" strokeWidth="2.6" />
            <rect x="39" y="64" width="16" height="6" rx="2" fill="url(#aGold)" stroke="#451a03" strokeWidth="1.5" />
            <rect x="38" y="75" width="18" height="7" rx="3" fill="url(#aGold)" stroke="#451a03" strokeWidth="1.5" />
          </g>
          {/* Heavy sculpted hammer head */}
          <g transform="rotate(-26 48 34)">
            <rect x="16" y="16" width="60" height="32" rx="8" fill="url(#aHead)" stroke="#431407" strokeWidth="3" />
            <rect x="14" y="14" width="12" height="36" rx="4" fill="url(#aGold)" stroke="#451a03" strokeWidth="2.2" />
            <rect x="66" y="14" width="12" height="36" rx="4" fill="url(#aGold)" stroke="#451a03" strokeWidth="2.2" />
            {/* Bevel gloss */}
            <rect x="28" y="19" width="36" height="6" rx="3" fill="#ffffff" fillOpacity="0.45" />
            {/* Center amethyst stud */}
            <circle cx="46" cy="32" r="8" fill="url(#aGold)" stroke="#431407" strokeWidth="2" />
            <polygon points="46,26 51,32 46,38 41,32" fill="#e879f9" stroke="#581c87" strokeWidth="1" />
          </g>
        </svg>
      );

    case 'raid':
      return (
        <svg viewBox="0 0 96 96" className={className} fill="none" aria-hidden="true">
          <defs>
            <radialGradient id="rGlow" cx="50%" cy="46%" r="48%">
              <stop offset="0%" stopColor="#fde047" stopOpacity="0.7" />
              <stop offset="100%" stopColor="#7e22ce" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="rBody" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#9333ea" />
              <stop offset="55%" stopColor="#581c87" />
              <stop offset="100%" stopColor="#240744" />
            </linearGradient>
            <linearGradient id="rGold" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#fff8c4" />
              <stop offset="45%" stopColor="#fbbf24" />
              <stop offset="100%" stopColor="#92400e" />
            </linearGradient>
          </defs>
          <circle cx="48" cy="46" r="44" fill="url(#rGlow)" />
          <ellipse cx="48" cy="81" rx="34" ry="8" fill="rgba(18,4,36,0.62)" />
          {/* Slightly open chest lid spilling golden treasure light */}
          <path d="M16 40C16 20 30 12 48 12s32 8 32 28H16z" fill="url(#rBody)" stroke="url(#rGold)" strokeWidth="4" />
          <path d="M18 36h60" stroke="#fef08a" strokeWidth="4" strokeOpacity="0.7" />
          {/* Golden light spilling out */}
          <rect x="20" y="38" width="56" height="8" fill="#fef08a" />
          {/* Piles of coins & gems peeking out */}
          <circle cx="32" cy="39" r="7" fill="#fbbf24" stroke="#78350f" strokeWidth="1.6" />
          <circle cx="44" cy="37" r="8" fill="#fde047" stroke="#78350f" strokeWidth="1.6" />
          <circle cx="62" cy="39" r="7" fill="#fbbf24" stroke="#78350f" strokeWidth="1.6" />
          <polygon points="53,26 59,36 53,42 47,36" fill="#f0abfc" stroke="#581c87" strokeWidth="1.4" />
          {/* Chest lower vault */}
          <rect x="14" y="42" width="68" height="36" rx="7" fill="url(#rBody)" stroke="url(#rGold)" strokeWidth="4.2" />
          {/* Vertical gold ironwork straps */}
          <rect x="24" y="42" width="8" height="36" fill="url(#rGold)" />
          <rect x="64" y="42" width="8" height="36" fill="url(#rGold)" />
          <rect x="14" y="40" width="68" height="7" rx="2" fill="url(#rGold)" />
          {/* Sculpted Lock */}
          <rect x="39" y="41" width="18" height="22" rx="4" fill="url(#rGold)" stroke="#451a03" strokeWidth="2.4" />
          <circle cx="48" cy="50" r="3.5" fill="#2e1065" />
          <path d="M46.5 52h3l1 6h-5l1-6z" fill="#2e1065" />
          {/* Shine */}
          <path d="M24 24c6-6 16-8 26-8" stroke="#ffffff" strokeWidth="3" strokeLinecap="round" strokeOpacity="0.65" />
        </svg>
      );

    case 'shield':
      return (
        <svg viewBox="0 0 96 96" className={className} fill="none" aria-hidden="true">
          <defs>
            <radialGradient id="sGlow" cx="50%" cy="46%" r="46%">
              <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.65" />
              <stop offset="100%" stopColor="#1e3a8a" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="sRim" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#fff8c4" />
              <stop offset="48%" stopColor="#f59e0b" />
              <stop offset="100%" stopColor="#78350f" />
            </linearGradient>
            <linearGradient id="sPlate" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#e0f2fe" />
              <stop offset="28%" stopColor="#38bdf8" />
              <stop offset="68%" stopColor="#0284c7" />
              <stop offset="100%" stopColor="#1e3a8a" />
            </linearGradient>
          </defs>
          <circle cx="48" cy="48" r="44" fill="url(#sGlow)" />
          <ellipse cx="48" cy="84" rx="22" ry="6" fill="rgba(18,4,36,0.58)" />
          <path d="M48 10L80 22v24c0 20-13 33-32 40-19-7-32-20-32-40V22L48 10z" fill="url(#sRim)" stroke="#451a03" strokeWidth="3" strokeLinejoin="round" />
          <path d="M48 17L73 26.5v19c0 16-10 26-25 32.5-15-6.5-25-16.5-25-32.5v-19L48 17z" fill="url(#sPlate)" />
          <path d="M48 17v61c-15-6.5-25-16.5-25-32.5v-19L48 17z" fill="#ffffff" fillOpacity="0.22" />
          {/* Sculpted Star Crest */}
          <path d="M48 31l5.2 10.6 11.6 1.6-8.4 8 2 11.5-10.4-5.4-10.4 5.4 2-11.5-8.4-8 11.6-1.6L48 31z" fill="url(#sRim)" stroke="#78350f" strokeWidth="1.8" strokeLinejoin="round" />
          <path d="M29 29c5-3 12-6 18-7" stroke="#ffffff" strokeWidth="3.2" strokeLinecap="round" strokeOpacity="0.82" />
        </svg>
      );

    case 'spins':
      return (
        <svg viewBox="0 0 96 96" className={className} fill="none" aria-hidden="true">
          <defs>
            <radialGradient id="spGlow" cx="50%" cy="48%" r="46%">
              <stop offset="0%" stopColor="#4ade80" stopOpacity="0.68" />
              <stop offset="100%" stopColor="#065f46" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="spRim" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#fff9c4" />
              <stop offset="50%" stopColor="#f59e0b" />
              <stop offset="100%" stopColor="#78350f" />
            </linearGradient>
            <radialGradient id="spCore" cx="35%" cy="28%" r="70%">
              <stop offset="0%" stopColor="#dcfce7" />
              <stop offset="40%" stopColor="#22c55e" />
              <stop offset="100%" stopColor="#064e3b" />
            </radialGradient>
          </defs>
          <circle cx="48" cy="48" r="44" fill="url(#spGlow)" />
          <ellipse cx="48" cy="83" rx="26" ry="7" fill="rgba(18,4,36,0.58)" />
          <circle cx="48" cy="48" r="34" fill="url(#spRim)" stroke="#451a03" strokeWidth="3" />
          <circle cx="48" cy="48" r="28" fill="url(#spCore)" stroke="#bbf7d0" strokeWidth="2" />
          {/* Glossy lightning bolt */}
          <path d="M54 18L29 52h17l-5 26 26-34H50l4-26z" fill="url(#spRim)" stroke="#451a03" strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M30 30c5-8 14-12 22-12" stroke="#ffffff" strokeWidth="3.2" strokeLinecap="round" strokeOpacity="0.72" />
        </svg>
      );
  }
}

export function BuildingIcon({
  icon,
  className = 'w-12 h-12',
}: {
  icon: 'palace' | 'fountain' | 'house' | 'bazaar' | 'tower' | 'gate';
  className?: string;
}) {
  const src =
    icon === 'palace'
      ? ASSETS.bldPalace3d
      : icon === 'tower'
        ? ASSETS.bldTower3d
        : icon === 'house' || icon === 'fountain'
          ? ASSETS.bldHouse3d
          : icon === 'bazaar'
            ? ASSETS.bldSouk3d
            : ASSETS.bldGate3d;

  return (
    <img
      src={src}
      alt=""
      referrerPolicy="no-referrer"
      className={`${className} rounded-xl object-cover shadow-md border border-amber-300/40`}
    />
  );
}
