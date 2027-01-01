import { useState } from 'react';
import {
  ArrowLeftRight,
  Crown,
  Gift,
  Lock,
  Sparkles,
  X,
} from 'lucide-react';
import { GameState, PendingGoldGift } from '../types/game';
import { ASSETS, CARDS_CATALOG, formatNum } from '../data/gameData';

interface CardsViewProps {
  state: GameState;
  onBuySilverPackWithCoins: () => void;
  onTradeSilverCard: (friendId: string, giveCardId: string, wantCardId: string) => void;
  onOpenGoldGift: (gift: PendingGoldGift) => void;
}

const SILVER_PACK_COIN_COST = 4500;

export function CardsView({
  state,
  onBuySilverPackWithCoins,
  onTradeSilverCard,
  onOpenGoldGift,
}: CardsViewProps) {
  const isAr = state.language === 'ar';
  const [goldImgOk, setGoldImgOk] = useState(true);
  const [silverImgOk, setSilverImgOk] = useState(true);
  const [tradeModalCardId, setTradeModalCardId] = useState<string | null>(null);
  const [selectedFriendId, setSelectedFriendId] = useState<string>('');
  const [selectedWantCardId, setSelectedWantCardId] = useState<string>('');

  const silverCards = CARDS_CATALOG.filter((c) => c.rarity === 'silver');
  const goldCards = CARDS_CATALOG.filter((c) => c.rarity === 'gold');
  const ownedSilverUnique = silverCards.filter((c) => (state.silverCardCounts[c.id] ?? 0) > 0).length;
  const ownedGoldUnique = goldCards.filter((c) => (state.goldCardCounts[c.id] ?? 0) > 0).length;

  const myPendingGifts = state.pendingGoldGifts.filter(
    (g) => g.recipientId === state.playerId
  );

  const openTradeFor = (cardId: string) => {
    const friends = state.mockPlayers.filter((p) => p.isFriend);
    const defaultFriend = friends[0]?.id ?? '';
    const missingCard =
      silverCards.find((c) => (state.silverCardCounts[c.id] ?? 0) === 0 && c.id !== cardId) ??
      silverCards.find((c) => c.id !== cardId);
    setTradeModalCardId(cardId);
    setSelectedFriendId(defaultFriend);
    setSelectedWantCardId(missingCard?.id ?? '');
  };

  const confirmTrade = () => {
    if (!tradeModalCardId || !selectedFriendId || !selectedWantCardId) return;
    onTradeSilverCard(selectedFriendId, tradeModalCardId, selectedWantCardId);
    setTradeModalCardId(null);
  };

  return (
    <div className="mx-auto max-w-7xl px-3 pt-4 pb-24 sm:px-5 lg:pb-10 space-y-6">
      {/* Sealed Gold Card Gifts waiting to be opened! */}
      {myPendingGifts.length > 0 && (
        <section className="foil-sweep rounded-3xl border-2 border-amber-300 bg-gradient-to-r from-[#4b2307] via-[#7c3d08] to-[#3f1966] p-5 shadow-2xl">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3.5">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-amber-300 text-[#2e1065] shadow-lg">
                <Gift className="h-8 w-8" />
              </div>
              <div>
                <h2 className="text-xl font-black text-amber-100">
                  {isAr
                    ? `وصلك ${myPendingGifts.length} بطاقة ذهبية من صاحب اللعبة!`
                    : `${myPendingGifts.length} carte(s) or reçue(s) !`}
                </h2>
                <p className="text-xs sm:text-sm font-semibold text-amber-200/90">
                  {myPendingGifts[0].fromOwnerNote ||
                    (isAr
                      ? 'اضغط باش تحل المفاجأة الكبيرة وتاخذ الجائزة الأسطورية!'
                      : 'Appuyez pour ouvrir la grande surprise royale !')}
                </p>
              </div>
            </div>
            <button
              onClick={() => onOpenGoldGift(myPendingGifts[0])}
              className="btn-gold min-h-[56px] rounded-2xl px-6 text-base font-black shrink-0 flex items-center justify-center gap-2"
            >
              <Sparkles className="h-5 w-5" />
              <span>{isAr ? 'افتح المفاجأة!' : 'Ouvrir !'}</span>
            </button>
          </div>
        </section>
      )}

      {/* GOLD CARDS SECTION (Owner-only rare cards) */}
      <section className="gold-frame relative overflow-hidden rounded-3xl bg-gradient-to-b from-[#33144d] via-[#220a3a] to-[#19062b] p-4 sm:p-6">
        <img
          src={ASSETS.starlightVillage}
          alt=""
          referrerPolicy="no-referrer"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-22"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#2f104e]/80 via-[#1f0836]/86 to-[#160528]/96" />
        <div className="relative z-10">
        <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-amber-200/80 bg-gradient-to-b from-yellow-200 to-amber-600 text-[#2e1065] shadow-lg">
              <Crown className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-xl sm:text-2xl font-black gold-text-shimmer">
                {isAr ? 'البطاقات الذهبية النادرة' : 'Cartes Or Ultra-Rares'}
              </h2>
              <p className="text-xs font-bold text-amber-200/85">
                {isAr
                  ? 'ثمينين برشة وفيهم مفاجأة كبيرة · صاحب اللعبة وحدو يبعثهم من لوحة صاحب اللعبة.'
                  : 'Très précieuses avec grande surprise · envoyées uniquement par le propriétaire.'}
              </p>
            </div>
          </div>
          <span className="font-num rounded-xl border border-amber-300/55 bg-purple-950/85 px-3 py-1 text-sm font-black text-amber-300 shrink-0">
            {ownedGoldUnique}/{goldCards.length}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {goldCards.map((card) => {
            const count = state.goldCardCounts[card.id] ?? 0;
            const unlocked = count > 0;
            return (
              <div
                key={card.id}
                className={`relative flex flex-col overflow-hidden rounded-2xl border-2 transition-all ${
                  unlocked
                    ? 'foil-sweep border-amber-300 bg-gradient-to-b from-amber-700/45 via-purple-950/90 to-[#1c0733] shadow-lg shadow-amber-500/20'
                    : 'border-amber-600/35 bg-[#160628]/85 opacity-80'
                }`}
              >
                <div className="relative aspect-square w-full overflow-hidden bg-gradient-to-br from-amber-900/40 to-purple-950">
                  {goldImgOk ? (
                    <img
                      src={ASSETS.goldEmblem}
                      alt={isAr ? card.name.ar : card.name.fr}
                      referrerPolicy="no-referrer"
                      onError={() => setGoldImgOk(false)}
                      className={`h-full w-full object-cover transition-all ${
                        unlocked ? 'scale-100' : 'grayscale opacity-35'
                      }`}
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center">
                      <Crown className="h-10 w-10 text-amber-400" />
                    </div>
                  )}
                  <div className="pointer-events-none absolute inset-x-0 top-0 h-1/3 bg-gradient-to-b from-white/22 to-transparent" />

                  {!unlocked && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/40 p-2 text-center">
                      <Lock className="h-6 w-6 text-amber-300" />
                      <span className="mt-1 text-[10px] font-bold text-amber-200">
                        {isAr ? 'من صاحب اللعبة' : 'Propriétaire'}
                      </span>
                    </div>
                  )}

                  {count > 0 && (
                    <div className="absolute top-2 end-2 rounded-lg bg-amber-400 px-1.5 py-0.5 font-num text-[11px] font-black text-[#2c1303]">
                      ×{count}
                    </div>
                  )}
                </div>

                <div className="p-2.5 text-center">
                  <h3 className="truncate text-xs sm:text-sm font-black text-amber-100">
                    {isAr ? card.name.ar : card.name.fr}
                  </h3>
                  <p className="mt-0.5 text-[10px] font-bold text-amber-300/85">
                    {card.surpriseBonus
                      ? `+${formatNum(card.surpriseBonus.coins)} · +${card.surpriseBonus.gems}💎`
                      : ''}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
        </div>
      </section>

      {/* SILVER CARDS SECTION (Common, tradeable) */}
      <section className="rounded-3xl border border-slate-300/35 bg-gradient-to-b from-[#251247] to-[#180730] p-4 sm:p-6">
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-xl sm:text-2xl font-black text-slate-100">
              {isAr ? 'البطاقات الفضية (تتبدل بين اللاعبين)' : 'Cartes Argent (Échangeables)'}
            </h2>
            <p className="text-xs font-semibold text-purple-200">
              {isAr
                ? `عندك ${ownedSilverUnique}/${silverCards.length} · كي يكون عندك أكثر من نسخة تنجم تبدّلها مع صحابك!`
                : `${ownedSilverUnique}/${silverCards.length} trouvées · Échangez vos doubles avec vos amis !`}
            </p>
          </div>
          <button
            onClick={onBuySilverPackWithCoins}
            disabled={state.coins < SILVER_PACK_COIN_COST}
            className="btn-gold min-h-[48px] rounded-xl px-5 text-sm font-black shrink-0"
          >
            {isAr
              ? `اشري ظرف (3 بطاقات) · ${formatNum(SILVER_PACK_COIN_COST)}`
              : `Pack 3 cartes · ${formatNum(SILVER_PACK_COIN_COST)}`}
          </button>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {silverCards.map((card) => {
            const count = state.silverCardCounts[card.id] ?? 0;
            const unlocked = count > 0;
            const hasDuplicate = count >= 2;

            return (
              <div
                key={card.id}
                className={`flex flex-col justify-between overflow-hidden rounded-2xl border-2 ${
                  unlocked
                    ? 'border-slate-300/60 bg-[#211042]'
                    : 'border-purple-800/70 bg-[#150629]/80 opacity-70'
                }`}
              >
                <div>
                  <div className="relative aspect-square w-full overflow-hidden bg-gradient-to-br from-slate-800/50 to-purple-950">
                    {silverImgOk ? (
                      <img
                        src={ASSETS.silverEmblem}
                        alt={isAr ? card.name.ar : card.name.fr}
                        referrerPolicy="no-referrer"
                        onError={() => setSilverImgOk(false)}
                        className={`h-full w-full object-cover ${unlocked ? '' : 'grayscale opacity-30'}`}
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center">
                      <Sparkles className="h-8 w-8 text-slate-300" />
                    </div>
                  )}
                  <div className="pointer-events-none absolute inset-x-0 top-0 h-1/3 bg-gradient-to-b from-white/18 to-transparent" />
                    <div className="absolute top-2 end-2 rounded-lg bg-slate-900/85 border border-slate-300/40 px-2 py-0.5 font-num text-[11px] font-black text-slate-100">
                      ×{count}
                    </div>
                  </div>
                  <div className="p-2.5 text-center">
                    <h3 className="truncate text-xs sm:text-sm font-extrabold text-white">
                      {isAr ? card.name.ar : card.name.fr}
                    </h3>
                    <p className="mt-0.5 truncate text-[10px] text-purple-300">
                      {isAr ? card.setName.ar : card.setName.fr}
                    </p>
                  </div>
                </div>

                {hasDuplicate && (
                  <div className="p-2 pt-0">
                    <button
                      onClick={() => openTradeFor(card.id)}
                      className="btn-purple flex w-full min-h-[40px] items-center justify-center gap-1.5 rounded-xl text-xs font-black"
                    >
                      <ArrowLeftRight className="h-3.5 w-3.5" />
                      <span>{isAr ? 'بدّل مع صاحب' : 'Échanger'}</span>
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Trade Silver Card Modal */}
      {tradeModalCardId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <div className="gold-frame animate-pop-in w-full max-w-md rounded-3xl bg-[#220a45] p-5">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-lg font-black text-amber-200">
                {isAr ? 'تبديل بطاقة فضية' : 'Échanger une carte argent'}
              </h3>
              <button
                onClick={() => setTradeModalCardId(null)}
                className="flex h-9 w-9 items-center justify-center rounded-xl bg-purple-900 text-purple-200 hover:bg-purple-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-3.5">
              <div>
                <label className="mb-1 block text-xs font-bold text-purple-200">
                  {isAr ? 'باش تعطي:' : 'Vous donnez :'}
                </label>
                <div className="rounded-xl bg-purple-950/90 border border-slate-400/40 px-3 py-2.5 text-sm font-black text-white">
                  {(() => {
                    const c = silverCards.find((x) => x.id === tradeModalCardId);
                    return c ? (isAr ? c.name.ar : c.name.fr) : '';
                  })()}
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-purple-200">
                  {isAr ? 'مع شكون تبدّل؟' : 'Avec quel ami ?'}
                </label>
                <select
                  value={selectedFriendId}
                  onChange={(e) => setSelectedFriendId(e.target.value)}
                  className="w-full min-h-[46px] rounded-xl border border-amber-400/40 bg-[#140529] px-3 text-sm font-bold text-white"
                >
                  {state.mockPlayers
                    .filter((p) => p.isFriend)
                    .map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.avatarEmoji} {p.name} ({p.handle})
                      </option>
                    ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-purple-200">
                  {isAr ? 'البطاقة اللي تحب تاخذها:' : 'Carte souhaitée :'}
                </label>
                <select
                  value={selectedWantCardId}
                  onChange={(e) => setSelectedWantCardId(e.target.value)}
                  className="w-full min-h-[46px] rounded-xl border border-amber-400/40 bg-[#140529] px-3 text-sm font-bold text-white"
                >
                  {silverCards
                    .filter((c) => c.id !== tradeModalCardId)
                    .map((c) => (
                      <option key={c.id} value={c.id}>
                        {isAr ? c.name.ar : c.name.fr} (×{state.silverCardCounts[c.id] ?? 0})
                      </option>
                    ))}
                </select>
              </div>

              <button
                onClick={confirmTrade}
                className="btn-gold w-full min-h-[52px] rounded-2xl text-base font-black"
              >
                {isAr ? 'كمّل التبديل!' : 'Confirmer l’échange'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
