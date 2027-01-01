import { useState } from 'react';
import { Crown, Hammer, Shield, Sparkles, X, Trophy } from 'lucide-react';
import {
  CardDef,
  MockPlayer,
  PendingGoldGift,
  VillageDef,
} from '../types/game';
import { ASSETS, VILLAGES, formatNum } from '../data/gameData';
import { BuildingIcon, SymbolIcon } from './SymbolIcon';
import { audioEngine } from '../services/audioEngine';

/* ---------------- ATTACK MINI-GAME ---------------- */
interface AttackModalProps {
  language: 'ar' | 'fr';
  target: MockPlayer;
  betMultiplier: number;
  hasGoldenHammer: boolean;
  onComplete: (result: {
    coinsWon: number;
    blocked: boolean;
    usedGoldenHammer: boolean;
    buildingName: string;
  }) => void;
}

export function AttackModal({
  language,
  target,
  betMultiplier,
  hasGoldenHammer,
  onComplete,
}: AttackModalProps) {
  const isAr = language === 'ar';
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [resolved, setResolved] = useState<{
    coinsWon: number;
    blocked: boolean;
    buildingName: string;
  } | null>(null);

  const village = VILLAGES[target.villageIndex % VILLAGES.length];

  const handleStrike = (idx: number) => {
    if (selectedIdx !== null) return;
    setSelectedIdx(idx);
    audioEngine.unlock();

    const blocked = target.shields > 0 && !hasGoldenHammer;
    const baseLoot = (2800 + Math.floor(Math.random() * 1400)) * betMultiplier;
    const finalLoot = blocked
      ? Math.round(baseLoot * 0.45)
      : hasGoldenHammer
        ? baseLoot * 2
        : baseLoot;
    const bName = isAr ? village.buildings[idx].name.ar : village.buildings[idx].name.fr;

    if (blocked) audioEngine.playShieldBlock();
    else audioEngine.playAttackSmash();

    window.setTimeout(() => {
      setResolved({ coinsWon: finalLoot, blocked, buildingName: bName });
    }, 480);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
      <div className="gold-frame animate-pop-in w-full max-w-lg rounded-3xl bg-gradient-to-b from-[#36115c] to-[#1a0733] p-5 sm:p-6">
        <div className="text-center">
          <div className="inline-flex items-center gap-2 text-orange-300 font-black text-sm">
            <Hammer className="h-5 w-5" />
            <span>
              {hasGoldenHammer
                ? isAr
                  ? 'مطرقة ذهبية مفعّلة! الغنيمة x2 وتكسر الدرع!'
                  : 'Marteau d’Or actif ! Butin x2 !'
                : isAr
                  ? 'هجوم بالمطرقة'
                  : 'Attaque au marteau'}
            </span>
          </div>
          <h2 className="mt-1 text-2xl font-black text-white">
            {target.avatarEmoji} {target.name}
          </h2>
          <p className="text-xs font-semibold text-purple-200">
            {isAr
              ? 'اختار معلم من قريتو واضربو باش تاخذ الذهب!'
              : 'Choisissez un bâtiment à frapper !'}
          </p>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
          {village.buildings.map((b, idx) => {
            const isPicked = selectedIdx === idx;
            return (
              <button
                key={b.id}
                onClick={() => handleStrike(idx)}
                disabled={selectedIdx !== null}
                className={`relative flex flex-col items-center justify-center gap-2 rounded-2xl border-2 p-3 transition-all min-h-[124px] shadow-lg ${
                  isPicked
                    ? 'border-orange-300 bg-gradient-to-b from-orange-500/35 to-purple-950 scale-95'
                    : 'border-amber-300/55 bg-gradient-to-b from-[#33115c] to-[#1c0736] hover:border-amber-200 hover:scale-[1.03]'
                }`}
              >
                <div className={`overflow-hidden rounded-2xl border-2 border-amber-300/70 shadow-md ${isPicked ? 'animate-hammer-strike' : ''}`}>
                  <BuildingIcon icon={b.icon} className="h-16 w-16" />
                </div>
                <span className="text-xs font-black text-amber-100 text-center">
                  {isAr ? b.name.ar : b.name.fr}
                </span>
              </button>
            );
          })}
        </div>

        {resolved && (
          <div className="mt-5 animate-pop-in rounded-2xl border border-amber-300/60 bg-[#140529] p-4 text-center">
            <div className="flex items-center justify-center gap-2 text-base font-black text-amber-300">
              {resolved.blocked ? (
                <>
                  <Shield className="h-5 w-5 text-sky-400" />
                  <span>
                    {isAr
                      ? 'الخصم عندو درع · كسّرتلو درعو!'
                      : 'Bloqué par un bouclier !'}
                  </span>
                </>
              ) : (
                <span>
                  {isAr
                    ? `ضربة هايلة في ${resolved.buildingName}!`
                    : `Coup parfait sur ${resolved.buildingName} !`}
                </span>
              )}
            </div>
            <p className="mt-1 font-num text-2xl font-black text-amber-200">
              +{formatNum(resolved.coinsWon)} {isAr ? 'ذهب' : 'Or'}
            </p>
            <button
              onClick={() =>
                onComplete({
                  coinsWon: resolved.coinsWon,
                  blocked: resolved.blocked,
                  usedGoldenHammer: hasGoldenHammer,
                  buildingName: resolved.buildingName,
                })
              }
              className="btn-gold mt-3 w-full min-h-[50px] rounded-xl text-base font-black"
            >
              {isAr ? 'كمّل!' : 'Continuer'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

/* ---------------- RAID TREASURE STEAL MINI-GAME ---------------- */
interface RaidModalProps {
  language: 'ar' | 'fr';
  target: MockPlayer;
  betMultiplier: number;
  onComplete: (coinsWon: number, gemsWon: number) => void;
}

export function RaidModal({
  language,
  target,
  betMultiplier,
  onComplete,
}: RaidModalProps) {
  const isAr = language === 'ar';
  // 4 chests: 3 loaded, 1 empty decoy
  const [chests] = useState(() => {
    const emptyIdx = Math.floor(Math.random() * 4);
    return [0, 1, 2, 3].map((i) => ({
      id: i,
      empty: i === emptyIdx,
      coins: i === emptyIdx ? 0 : (1800 + Math.floor(Math.random() * 1800)) * betMultiplier,
      gems: i === emptyIdx ? 0 : i === (emptyIdx + 1) % 4 ? 6 * betMultiplier : 0,
    }));
  });
  const [opened, setOpened] = useState<number[]>([]);

  const picksLeft = 3 - opened.length;
  const totalCoins = opened.reduce((s, idx) => s + chests[idx].coins, 0);
  const totalGems = opened.reduce((s, idx) => s + chests[idx].gems, 0);

  const openChest = (idx: number) => {
    if (opened.includes(idx) || picksLeft <= 0) return;
    setOpened((prev) => [...prev, idx]);
    if (chests[idx].empty) audioEngine.playError();
    else audioEngine.playRaidOpen();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
      <div className="gold-frame animate-pop-in w-full max-w-lg rounded-3xl bg-gradient-to-b from-[#3b1566] to-[#1a0733] p-5 sm:p-6">
        <div className="text-center">
          <h2 className="text-2xl font-black gold-text-shimmer">
            {isAr ? `سرقة كنز ${target.name}` : `Vol du trésor de ${target.name}`}
          </h2>
          <p className="mt-1 text-xs sm:text-sm font-bold text-purple-200">
            {isAr
              ? `اختار 3 صناديق من 4! مازال عندك: ${picksLeft}`
              : `Ouvrez 3 coffres sur 4 ! Restants : ${picksLeft}`}
          </p>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3">
          {chests.map((c) => {
            const isOpen = opened.includes(c.id);
            return (
              <button
                key={c.id}
                onClick={() => openChest(c.id)}
                disabled={isOpen || picksLeft <= 0}
                className={`relative overflow-hidden flex min-h-[126px] flex-col items-center justify-center gap-2 rounded-2xl border-2 p-4 transition-all shadow-lg ${
                  isOpen
                    ? c.empty
                      ? 'border-purple-700 bg-purple-950/80 text-purple-400'
                      : 'border-amber-200 bg-gradient-to-b from-amber-500/30 to-purple-950/90 text-amber-200'
                    : 'border-amber-300/65 bg-gradient-to-b from-[#391469] to-[#1d083a] hover:border-amber-200 hover:scale-[1.03]'
                }`}
              >
                <div className="pointer-events-none absolute inset-x-0 top-0 h-1/3 bg-gradient-to-b from-white/15 to-transparent" />
                {isOpen ? (
                  c.empty ? (
                    <>
                      <X className="h-9 w-9 text-purple-400" />
                      <span className="text-xs font-extrabold">
                        {isAr ? 'فارغ!' : 'Vide !'}
                      </span>
                    </>
                  ) : (
                    <>
                      <SymbolIcon symbol={c.gems > 0 ? 'gems' : 'coins'} className="h-12 w-12" />
                      <span className="font-num text-base font-black text-amber-200">
                        +{formatNum(c.coins)}
                      </span>
                      {c.gems > 0 && (
                        <span className="font-num text-xs font-black text-fuchsia-300">
                          +{c.gems} {isAr ? 'مجوهرات' : 'joyaux'}
                        </span>
                      )}
                    </>
                  )
                ) : (
                  <>
                    <SymbolIcon symbol="raid" className="h-14 w-14" />
                    <span className="text-xs font-black text-amber-200">
                      {isAr ? 'افتح الصندوق' : 'Ouvrir'}
                    </span>
                  </>
                )}
              </button>
            );
          })}
        </div>

        <div className="mt-5 text-center">
          <p className="font-num text-xl font-black text-amber-300">
            {isAr ? 'المجموع:' : 'Total :'} +{formatNum(totalCoins)} {isAr ? 'ذهب' : 'Or'}
            {totalGems > 0 ? ` · +${totalGems} 💎` : ''}
          </p>
          {picksLeft === 0 && (
            <button
              onClick={() => onComplete(totalCoins, totalGems)}
              className="btn-gold mt-3 w-full min-h-[54px] rounded-2xl text-base font-black"
            >
              {isAr ? 'خذ الغنيمة!' : 'Récupérer le butin !'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

/* ---------------- GOLD CARD SURPRISE REVEAL ---------------- */
interface GoldRevealModalProps {
  language: 'ar' | 'fr';
  gift: PendingGoldGift;
  card: CardDef;
  onClaim: () => void;
}

export function GoldRevealModal({
  language,
  gift,
  card,
  onClaim,
}: GoldRevealModalProps) {
  const isAr = language === 'ar';
  const [opened, setOpened] = useState(false);

  const handleOpen = () => {
    setOpened(true);
    audioEngine.playGoldCardReveal();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-md">
      <div className="relative w-full max-w-md overflow-hidden rounded-[2rem] border-2 border-amber-300 bg-gradient-to-b from-[#4a1c6e] via-[#2b0b48] to-[#19052c] p-6 text-center shadow-[0_0_60px_rgba(251,191,36,0.45)]">
        {/* Rotating golden sunburst behind card */}
        <div
          className="animate-sunburst pointer-events-none absolute left-1/2 top-1/3 h-80 w-80 -translate-x-1/2 -translate-y-1/2 rounded-full opacity-25"
          style={{
            background:
              'repeating-conic-gradient(from 0deg, #fde047 0deg 12deg, transparent 12deg 24deg)',
          }}
        />

        <div className="relative z-10">
          <div className="inline-flex items-center gap-1.5 text-xs font-black text-amber-300">
            <Crown className="h-4 w-4" />
            <span>
              {isAr ? 'هدية خاصة من صاحب اللعبة' : 'Cadeau exclusif du propriétaire'}
            </span>
          </div>

          {!opened ? (
            <div className="mt-5">
              <div className="foil-sweep mx-auto flex h-44 w-36 items-center justify-center rounded-3xl border-4 border-amber-300 bg-gradient-to-br from-amber-300 via-amber-500 to-amber-700 shadow-2xl">
                <Sparkles className="h-16 w-16 text-[#2e1065]" />
              </div>
              <h2 className="mt-5 text-2xl font-black gold-text-shimmer">
                {isAr ? 'بطاقة ذهبية سرية!' : 'Carte Or Mystère !'}
              </h2>
              {gift.fromOwnerNote && (
                <p className="mt-2 rounded-xl bg-black/30 px-3 py-2 text-xs font-semibold text-amber-100">
                  “{gift.fromOwnerNote}”
                </p>
              )}
              <button
                onClick={handleOpen}
                className="btn-gold mt-5 w-full min-h-[58px] rounded-2xl text-lg font-black"
              >
                {isAr ? 'افتح المفاجأة الكبيرة!' : 'Ouvrir la surprise !'}
              </button>
            </div>
          ) : (
            <div className="mt-4 animate-pop-in">
              <div className="foil-sweep mx-auto h-44 w-44 overflow-hidden rounded-3xl border-4 border-amber-300 shadow-2xl">
                <img
                  src={ASSETS.goldEmblem}
                  alt={isAr ? card.name.ar : card.name.fr}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
              </div>
              <h2 className="mt-4 text-2xl font-black gold-text-shimmer">
                {isAr ? card.name.ar : card.name.fr}
              </h2>
              <p className="mt-1 text-xs font-semibold text-purple-200">
                {isAr ? card.description.ar : card.description.fr}
              </p>

              {card.surpriseBonus && (
                <div className="mt-4 grid grid-cols-3 gap-2 rounded-2xl border border-amber-400/45 bg-[#150529]/90 p-3 font-num">
                  <div>
                    <div className="text-base font-black text-amber-300">
                      +{formatNum(card.surpriseBonus.coins)}
                    </div>
                    <div className="text-[10px] font-bold text-amber-100">
                      {isAr ? 'ذهب' : 'Or'}
                    </div>
                  </div>
                  <div>
                    <div className="text-base font-black text-fuchsia-300">
                      +{card.surpriseBonus.gems}
                    </div>
                    <div className="text-[10px] font-bold text-fuchsia-100">
                      {isAr ? 'مجوهرات' : 'Joyaux'}
                    </div>
                  </div>
                  <div>
                    <div className="text-base font-black text-emerald-300">
                      +{card.surpriseBonus.spins}
                    </div>
                    <div className="text-[10px] font-bold text-emerald-100">
                      {isAr ? 'سبين' : 'Spins'}
                    </div>
                  </div>
                </div>
              )}

              <button
                onClick={onClaim}
                className="btn-gold mt-5 w-full min-h-[56px] rounded-2xl text-base font-black"
              >
                {isAr ? 'مبروك! خذ المفاجأة' : 'Récupérer la surprise !'}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* ---------------- VILLAGE COMPLETE MODAL ---------------- */
export function VillageCompleteModal({
  language,
  completedVillage,
  nextVillage,
  bonus,
  onClose,
}: {
  language: 'ar' | 'fr';
  completedVillage: VillageDef;
  nextVillage: VillageDef;
  bonus: { coins: number; gems: number; spins: number };
  onClose: () => void;
}) {
  const isAr = language === 'ar';
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
      <div className="gold-frame animate-pop-in w-full max-w-md rounded-3xl bg-gradient-to-b from-[#3d1568] to-[#19062e] p-6 text-center">
        <Trophy className="mx-auto h-14 w-14 text-amber-300" />
        <h2 className="mt-3 text-2xl font-black gold-text-shimmer">
          {isAr ? 'يعطيك الصحة! كمّلت القرية!' : 'Village Terminé !'}
        </h2>
        <p className="mt-1 text-sm font-bold text-white">
          {isAr ? completedVillage.name.ar : completedVillage.name.fr}
        </p>
        <div className="mt-4 grid grid-cols-3 gap-2 rounded-2xl border border-amber-400/40 bg-[#140529] p-3 font-num">
          <div>
            <div className="text-base font-black text-amber-300">+{formatNum(bonus.coins)}</div>
            <div className="text-[11px] text-amber-100">{isAr ? 'ذهب' : 'Or'}</div>
          </div>
          <div>
            <div className="text-base font-black text-fuchsia-300">+{bonus.gems}</div>
            <div className="text-[11px] text-fuchsia-100">{isAr ? 'مجوهرات' : 'Joyaux'}</div>
          </div>
          <div>
            <div className="text-base font-black text-emerald-300">+{bonus.spins}</div>
            <div className="text-[11px] text-emerald-100">{isAr ? 'سبين' : 'Spins'}</div>
          </div>
        </div>
        <p className="mt-3 text-xs font-bold text-purple-200">
          {isAr
            ? `المحطة الجاية: ${nextVillage.name.ar} + ظرف بطاقات فضية!`
            : `Suivant : ${nextVillage.name.fr} + pack cartes argent !`}
        </p>
        <button
          onClick={onClose}
          className="btn-gold mt-5 w-full min-h-[54px] rounded-2xl text-base font-black"
        >
          {isAr ? 'انتقل للقرية الجديدة!' : 'Aller au nouveau village !'}
        </button>
      </div>
    </div>
  );
}
