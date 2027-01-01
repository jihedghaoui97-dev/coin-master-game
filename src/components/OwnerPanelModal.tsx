import { useState } from 'react';
import {
  Copy,
  Crown,
  Gift,
  KeyRound,
  Lock,
  RotateCcw,
  Send,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { GameState, RedeemCode, RewardType } from '../types/game';
import { CARDS_CATALOG, formatNum } from '../data/gameData';
import { audioEngine } from '../services/audioEngine';

interface OwnerPanelModalProps {
  state: GameState;
  codes: RedeemCode[];
  onClose: () => void;
  onCreateCode: (code: RedeemCode) => void;
  onDeleteCode: (codeStr: string) => void;
  onSendGoldCard: (cardId: string, recipientId: string, note: string) => void;
  onUpdateOwnerPin: (newPin: string) => void;
  onResetAllData: () => void;
}

export function OwnerPanelModal({
  state,
  codes,
  onClose,
  onCreateCode,
  onDeleteCode,
  onSendGoldCard,
  onUpdateOwnerPin,
  onResetAllData,
}: OwnerPanelModalProps) {
  const isAr = state.language === 'ar';
  const [unlocked, setUnlocked] = useState(false);
  const [pinAttempt, setPinAttempt] = useState('');
  const [pinError, setPinError] = useState('');
  const [tab, setTab] = useState<'codes' | 'gold' | 'players'>('codes');

  // Code creator state — NO hardcoded fixed numbers! Completely free inputs.
  const [codeText, setCodeText] = useState('');
  const [rewardType, setRewardType] = useState<RewardType>('spins');
  const [amountInput, setAmountInput] = useState('');
  const [mode, setMode] = useState<'single' | 'multi'>('single');
  const [maxUsesInput, setMaxUsesInput] = useState('');
  const [codeNote, setCodeNote] = useState('');
  const [codeMsg, setCodeMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  // Gold card sender state
  const goldCards = CARDS_CATALOG.filter((c) => c.rarity === 'gold');
  const [selectedGoldCardId, setSelectedGoldCardId] = useState(goldCards[0].id);
  const [selectedRecipientId, setSelectedRecipientId] = useState(state.playerId);
  const [goldNote, setGoldNote] = useState('');
  const [goldMsg, setGoldMsg] = useState<string | null>(null);

  // Settings PIN change
  const [newPin, setNewPin] = useState('');
  const [pinUpdatedMsg, setPinUpdatedMsg] = useState('');

  const handleUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    if (pinAttempt.trim() === state.ownerPin) {
      setUnlocked(true);
      setPinError('');
      audioEngine.playClick();
    } else {
      audioEngine.playError();
      setPinError(
        isAr ? 'الرمز السري غالط! حاول مرّة أخرى.' : 'Code PIN incorrect.'
      );
    }
  };

  const generateRandomCode = () => {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let out = 'ROY-';
    for (let i = 0; i < 6; i++) {
      out += chars[Math.floor(Math.random() * chars.length)];
    }
    setCodeText(out);
    audioEngine.playClick();
  };

  const handleCreateCodeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanCode = codeText.trim().toUpperCase();
    const parsedAmount = Number(amountInput);
    const parsedMaxUses = mode === 'single' ? 1 : Number(maxUsesInput);

    if (!cleanCode) {
      setCodeMsg({
        ok: false,
        text: isAr ? 'أكتب الكود أولاً أو اضغط توليد عشوائي.' : 'Saisissez un code.',
      });
      audioEngine.playError();
      return;
    }
    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      setCodeMsg({
        ok: false,
        text: isAr ? 'حطّ العدد اللي تحب عليه (أكبر من 0).' : 'Entrez un montant supérieur à 0.',
      });
      audioEngine.playError();
      return;
    }
    if (mode === 'multi' && (!Number.isFinite(parsedMaxUses) || parsedMaxUses < 1)) {
      setCodeMsg({
        ok: false,
        text: isAr ? 'حدّد عدد اللاعبين المسموح بيهم (1 أو أكثر).' : 'Indiquez le nombre de joueurs.',
      });
      audioEngine.playError();
      return;
    }
    if (codes.some((c) => c.code.toUpperCase() === cleanCode)) {
      setCodeMsg({
        ok: false,
        text: isAr ? 'الكود هذا موجود من قبل!' : 'Ce code existe déjà !',
      });
      audioEngine.playError();
      return;
    }

    onCreateCode({
      code: cleanCode,
      rewardType,
      amount: Math.floor(parsedAmount),
      mode,
      maxUses: Math.floor(parsedMaxUses),
      usedCount: 0,
      usedByPlayerIds: [],
      createdAt: Date.now(),
      active: true,
      note: codeNote.trim() || undefined,
    });

    setCodeText('');
    setAmountInput('');
    setMaxUsesInput('');
    setCodeNote('');
    setCodeMsg({
      ok: true,
      text: isAr ? `تم صنع الكود ${cleanCode} بنجاح!` : `Code ${cleanCode} créé !`,
    });
    audioEngine.playWin(false);
  };

  const handleCopy = (codeStr: string) => {
    navigator.clipboard?.writeText(codeStr).catch(() => {});
    setCopiedCode(codeStr);
    audioEngine.playClick();
    window.setTimeout(() => setCopiedCode(null), 1500);
  };

  const handleSendGold = () => {
    onSendGoldCard(
      selectedGoldCardId,
      selectedRecipientId,
      goldNote.trim() ||
        (isAr ? 'مفاجأة ذهبية خاصة ليك من صاحب اللعبة!' : 'Surprise royale envoyée par le propriétaire !')
    );
    const card = goldCards.find((c) => c.id === selectedGoldCardId);
    const recName =
      selectedRecipientId === state.playerId
        ? isAr
          ? 'حسابك أنت (افتحها من قسم البطاقات!)'
          : 'vous-même (ouvrez-la dans Cartes !)'
        : state.mockPlayers.find((p) => p.id === selectedRecipientId)?.name ?? '';

    setGoldMsg(
      isAr
        ? `تبعثت "${card?.name.ar}" إلى ${recName}!`
        : `"${card?.name.fr}" envoyée à ${recName} !`
    );
    setGoldNote('');
    audioEngine.playGoldCardReveal();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/82 p-3 sm:p-5 backdrop-blur-sm">
      <div className="gold-frame animate-pop-in flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl bg-gradient-to-b from-[#2f0f58] to-[#16062b]">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-amber-400/30 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-amber-300 to-amber-600 text-[#2e1065]">
              <Crown className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-black gold-text-shimmer">
                {isAr ? 'لوحة صاحب اللعبة' : 'Panneau Propriétaire'}
              </h2>
              <p className="text-[11px] font-semibold text-purple-200">
                {isAr
                  ? 'نسخة تجريبية محلية · في Firebase تتحمى بصلاحيات الأدمن الحقيقية.'
                  : 'Démo locale · protégée par rôles Firebase en production.'}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-900/90 text-amber-200 hover:bg-purple-800"
            aria-label={isAr ? 'إغلاق' : 'Fermer'}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {!unlocked ? (
          <form onSubmit={handleUnlock} className="flex flex-1 flex-col items-center justify-center p-6 sm:p-10 text-center">
            <Lock className="h-12 w-12 text-amber-300" />
            <h3 className="mt-3 text-xl font-black text-white">
              {isAr ? 'أدخل رمز صاحب اللعبة' : 'Entrez le PIN propriétaire'}
            </h3>
            <p className="mt-1 text-xs font-semibold text-purple-200">
              {isAr
                ? 'الرمز الافتراضي للتجربة في النسخة الأولى: 1234 (تنجم تبدّلو من الداخل).'
                : 'PIN de test par défaut : 1234 (modifiable à l’intérieur).'}
            </p>
            <input
              type="password"
              inputMode="numeric"
              value={pinAttempt}
              onChange={(e) => setPinAttempt(e.target.value)}
              placeholder="••••"
              className="mt-4 w-48 min-h-[52px] rounded-2xl border-2 border-amber-400/50 bg-[#140529] px-4 text-center text-2xl font-black tracking-[0.35em] text-amber-200 focus:border-amber-300 focus:outline-none"
            />
            {pinError && (
              <p className="mt-2 text-xs font-extrabold text-orange-300">{pinError}</p>
            )}
            <button
              type="submit"
              className="btn-gold mt-5 min-h-[52px] w-56 rounded-2xl text-base font-black"
            >
              {isAr ? 'دخول للوحة' : 'Déverrouiller'}
            </button>
          </form>
        ) : (
          <>
            {/* Inner Navigation Tabs */}
            <div className="flex gap-2 border-b border-purple-700/50 bg-[#1b0836] px-4 py-2.5 overflow-x-auto">
              <button
                onClick={() => setTab('codes')}
                className={`flex min-h-[42px] items-center gap-1.5 rounded-xl px-3.5 text-xs sm:text-sm font-black whitespace-nowrap shrink-0 transition-colors ${
                  tab === 'codes'
                    ? 'bg-amber-400 text-[#2e1065]'
                    : 'bg-purple-900/60 text-purple-200 hover:bg-purple-800'
                }`}
              >
                <KeyRound className="h-4 w-4" />
                <span>{isAr ? 'الأكواد السرية' : 'Codes Secrets'}</span>
              </button>
              <button
                onClick={() => setTab('gold')}
                className={`flex min-h-[42px] items-center gap-1.5 rounded-xl px-3.5 text-xs sm:text-sm font-black whitespace-nowrap shrink-0 transition-colors ${
                  tab === 'gold'
                    ? 'bg-amber-400 text-[#2e1065]'
                    : 'bg-purple-900/60 text-purple-200 hover:bg-purple-800'
                }`}
              >
                <Gift className="h-4 w-4" />
                <span>{isAr ? 'إرسال بطاقة ذهبية' : 'Envoyer Carte Or'}</span>
              </button>
              <button
                onClick={() => setTab('players')}
                className={`flex min-h-[42px] items-center gap-1.5 rounded-xl px-3.5 text-xs sm:text-sm font-black whitespace-nowrap shrink-0 transition-colors ${
                  tab === 'players'
                    ? 'bg-amber-400 text-[#2e1065]'
                    : 'bg-purple-900/60 text-purple-200 hover:bg-purple-800'
                }`}
              >
                <Users className="h-4 w-4" />
                <span>{isAr ? 'اللاعبون والإعدادات' : 'Joueurs & PIN'}</span>
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-5">
              {tab === 'codes' && (
                <>
                  <form
                    onSubmit={handleCreateCodeSubmit}
                    className="rounded-2xl border border-amber-400/35 bg-[#1d083a] p-4 space-y-3.5"
                  >
                    <h3 className="text-base font-black text-amber-200">
                      {isAr
                        ? 'اصنع كود سري جديد (العدد حر بالكامل من عندك)'
                        : 'Créer un code secret (montant libre)'}
                    </h3>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div>
                        <label className="mb-1 block text-xs font-bold text-purple-200">
                          {isAr ? 'نص الكود' : 'Code'}
                        </label>
                        <div className="flex gap-2">
                          <input
                            type="text"
                            value={codeText}
                            onChange={(e) => setCodeText(e.target.value.toUpperCase())}
                            placeholder={isAr ? 'اكتب كود...' : 'Ex: BONUS1'}
                            className="flex-1 min-h-[44px] rounded-xl border border-amber-400/40 bg-[#120426] px-3 text-sm font-bold text-amber-100"
                            dir="ltr"
                          />
                          <button
                            type="button"
                            onClick={generateRandomCode}
                            className="btn-purple rounded-xl px-3 text-xs font-black shrink-0"
                          >
                            {isAr ? 'عشوائي' : 'Aléatoire'}
                          </button>
                        </div>
                      </div>

                      <div>
                        <label className="mb-1 block text-xs font-bold text-purple-200">
                          {isAr ? 'نوع الهدية' : 'Type de récompense'}
                        </label>
                        <select
                          value={rewardType}
                          onChange={(e) => setRewardType(e.target.value as RewardType)}
                          className="w-full min-h-[44px] rounded-xl border border-amber-400/40 bg-[#120426] px-3 text-sm font-bold text-white"
                        >
                          <option value="spins">{isAr ? 'سبينات' : 'Spins'}</option>
                          <option value="gems">{isAr ? 'مجوهرات' : 'Joyaux'}</option>
                          <option value="coins">{isAr ? 'فلوس (ذهب)' : 'Pièces (Or)'}</option>
                        </select>
                      </div>

                      <div>
                        <label className="mb-1 block text-xs font-bold text-purple-200">
                          {isAr ? 'العدد (أكتب أي رقم تحب)' : 'Quantité (libre)'}
                        </label>
                        <input
                          type="number"
                          min={1}
                          value={amountInput}
                          onChange={(e) => setAmountInput(e.target.value)}
                          placeholder={isAr ? 'مثال: حط الرقم اللي تحب' : 'Ex: montant libre'}
                          className="w-full min-h-[44px] rounded-xl border border-amber-400/40 bg-[#120426] px-3 text-sm font-bold font-num text-white"
                          dir="ltr"
                        />
                      </div>

                      <div>
                        <label className="mb-1 block text-xs font-bold text-purple-200">
                          {isAr ? 'طريقة الاستعمال' : 'Utilisation'}
                        </label>
                        <select
                          value={mode}
                          onChange={(e) => setMode(e.target.value as 'single' | 'multi')}
                          className="w-full min-h-[44px] rounded-xl border border-amber-400/40 bg-[#120426] px-3 text-sm font-bold text-white"
                        >
                          <option value="single">
                            {isAr ? 'مرة وحدة فقط' : 'Usage unique'}
                          </option>
                          <option value="multi">
                            {isAr ? 'لعدد لاعبين تحددو أنت' : 'Limite de joueurs personnalisée'}
                          </option>
                        </select>
                      </div>

                      {mode === 'multi' && (
                        <div>
                          <label className="mb-1 block text-xs font-bold text-purple-200">
                            {isAr ? 'عدد اللاعبين الأقصى' : 'Nombre max de joueurs'}
                          </label>
                          <input
                            type="number"
                            min={1}
                            value={maxUsesInput}
                            onChange={(e) => setMaxUsesInput(e.target.value)}
                            placeholder={isAr ? 'أكتب العدد' : 'Nombre'}
                            className="w-full min-h-[44px] rounded-xl border border-amber-400/40 bg-[#120426] px-3 text-sm font-bold font-num text-white"
                            dir="ltr"
                          />
                        </div>
                      )}

                      <div className={mode === 'multi' ? '' : 'sm:col-span-2'}>
                        <label className="mb-1 block text-xs font-bold text-purple-200">
                          {isAr ? 'ملاحظة (اختيارية)' : 'Note (optionnel)'}
                        </label>
                        <input
                          type="text"
                          value={codeNote}
                          onChange={(e) => setCodeNote(e.target.value)}
                          placeholder={isAr ? 'مثلاً: هدية سهرة الجمعة' : 'Ex: Bonus weekend'}
                          className="w-full min-h-[44px] rounded-xl border border-purple-700/70 bg-[#120426] px-3 text-sm text-white"
                        />
                      </div>
                    </div>

                    {codeMsg && (
                      <p className={`text-xs font-extrabold ${codeMsg.ok ? 'text-emerald-300' : 'text-orange-300'}`}>
                        {codeMsg.text}
                      </p>
                    )}

                    <button
                      type="submit"
                      className="btn-gold w-full min-h-[50px] rounded-xl text-sm font-black"
                    >
                      {isAr ? 'احفظ وفعّل الكود السري' : 'Créer le code secret'}
                    </button>
                  </form>

                  {/* Created Codes List */}
                  <div className="space-y-2.5">
                    <h4 className="text-sm font-extrabold text-amber-200">
                      {isAr ? `الأكواد المصنوعة (${codes.length})` : `Codes créés (${codes.length})`}
                    </h4>
                    {codes.length === 0 ? (
                      <p className="rounded-xl border border-purple-800/70 bg-purple-950/40 p-4 text-center text-xs font-semibold text-purple-300">
                        {isAr
                          ? 'ما صنعت حتى كود توّة. اصنع أول كود من فوق وجرّبو في قسم الهدايا!'
                          : 'Aucun code créé. Créez-en un ci-dessus !'}
                      </p>
                    ) : (
                      codes.map((c) => (
                        <div
                          key={c.code}
                          className="flex flex-col gap-2 rounded-2xl border border-purple-600/45 bg-[#1b0836] p-3.5 sm:flex-row sm:items-center sm:justify-between"
                        >
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-mono text-base font-black text-amber-300" dir="ltr">
                                {c.code}
                              </span>
                              <span className="text-xs font-bold text-purple-200 font-num">
                                ({c.usedCount}/{c.maxUses})
                              </span>
                            </div>
                            <p className="text-xs font-bold text-emerald-200 font-num">
                              +{formatNum(c.amount)}{' '}
                              {c.rewardType === 'spins'
                                ? isAr
                                  ? 'سبين'
                                  : 'Spins'
                                : c.rewardType === 'gems'
                                  ? isAr
                                    ? 'جوهرة'
                                    : 'Joyaux'
                                  : isAr
                                    ? 'ذهب'
                                    : 'Or'}
                              {c.note ? ` · ${c.note}` : ''}
                            </p>
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            <button
                              onClick={() => handleCopy(c.code)}
                              className="flex min-h-[40px] items-center gap-1 rounded-xl border border-amber-400/40 bg-purple-900/70 px-3 text-xs font-bold text-amber-200"
                            >
                              <Copy className="h-3.5 w-3.5" />
                              <span>{copiedCode === c.code ? (isAr ? 'تنسخ!' : 'Copié !') : (isAr ? 'نسخ' : 'Copier')}</span>
                            </button>
                            <button
                              onClick={() => onDeleteCode(c.code)}
                              className="flex h-10 w-10 items-center justify-center rounded-xl border border-red-400/40 bg-red-950/50 text-red-300"
                              title={isAr ? 'فسّخ' : 'Supprimer'}
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </>
              )}

              {tab === 'gold' && (
                <div className="rounded-2xl border border-amber-400/45 bg-[#1d083a] p-4 sm:p-5 space-y-4">
                  <div>
                    <h3 className="text-lg font-black gold-text-shimmer">
                      {isAr ? 'ابعث بطاقة ذهبية نادرة' : 'Envoyer une Carte Or rare'}
                    </h3>
                    <p className="mt-1 text-xs font-semibold text-purple-200">
                      {isAr
                        ? 'أنت وحدك صاحب اللعبة تنجم تبعث البطاقات الذهبية لأي لاعب تختارو!'
                        : 'Seul le propriétaire peut envoyer les cartes or.'}
                    </p>
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-xs font-bold text-purple-200">
                        {isAr ? 'اختار البطاقة الذهبية' : 'Choisir la carte or'}
                      </label>
                      <select
                        value={selectedGoldCardId}
                        onChange={(e) => setSelectedGoldCardId(e.target.value)}
                        className="w-full min-h-[46px] rounded-xl border border-amber-400/45 bg-[#120426] px-3 text-sm font-bold text-amber-100"
                      >
                        {goldCards.map((c) => (
                          <option key={c.id} value={c.id}>
                            {isAr ? c.name.ar : c.name.fr} (+{formatNum(c.surpriseBonus?.coins ?? 0)} / +{c.surpriseBonus?.gems}💎 / +{c.surpriseBonus?.spins}⚡)
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-bold text-purple-200">
                        {isAr ? 'لمن تبعثها؟' : 'Destinataire'}
                      </label>
                      <select
                        value={selectedRecipientId}
                        onChange={(e) => setSelectedRecipientId(e.target.value)}
                        className="w-full min-h-[46px] rounded-xl border border-amber-400/45 bg-[#120426] px-3 text-sm font-bold text-white"
                      >
                        <option value={state.playerId}>
                          ⭐ {state.playerName} ({isAr ? 'أنت · جرّبها توّة!' : 'Moi-même'})
                        </option>
                        {state.mockPlayers.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.avatarEmoji} {p.name} ({p.handle})
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-bold text-purple-200">
                      {isAr ? 'رسالة صغيرة مع المفاجأة (اختيارية)' : 'Message personnel (optionnel)'}
                    </label>
                    <input
                      type="text"
                      value={goldNote}
                      onChange={(e) => setGoldNote(e.target.value)}
                      placeholder={isAr ? 'مبروك عليك المفاجأة الذهبية!' : 'Félicitations pour cette carte rare !'}
                      className="w-full min-h-[46px] rounded-xl border border-purple-700/70 bg-[#120426] px-3 text-sm text-white"
                    />
                  </div>

                  {goldMsg && (
                    <p className="rounded-xl bg-emerald-950/50 border border-emerald-400/40 px-3 py-2 text-xs font-extrabold text-emerald-300">
                      {goldMsg}
                    </p>
                  )}

                  <button
                    onClick={handleSendGold}
                    className="btn-gold flex w-full min-h-[54px] items-center justify-center gap-2 rounded-2xl text-base font-black"
                  >
                    <Send className="h-5 w-5" />
                    <span>{isAr ? 'ابعث البطاقة الذهبية!' : 'Envoyer la carte or !'}</span>
                  </button>
                </div>
              )}

              {tab === 'players' && (
                <div className="space-y-4">
                  <div className="rounded-2xl border border-purple-700/60 bg-[#1d083a] p-4 space-y-2.5">
                    <h3 className="text-sm font-black text-amber-200">
                      {isAr ? 'حالة اللاعبين التجريبيين' : 'Aperçu des joueurs'}
                    </h3>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between rounded-xl bg-purple-950/75 px-3 py-2 text-xs font-bold">
                        <span className="text-amber-300">⭐ {state.playerName}</span>
                        <span className="font-num text-white">
                          {formatNum(state.coins)} · {state.gems}💎 · {state.spins}⚡
                        </span>
                      </div>
                      {state.mockPlayers.map((p) => (
                        <div
                          key={p.id}
                          className="flex items-center justify-between rounded-xl bg-purple-950/55 px-3 py-2 text-xs font-bold"
                        >
                          <span className="text-purple-100">
                            {p.avatarEmoji} {p.name}
                          </span>
                          <span className="font-num text-purple-200">
                            {formatNum(p.coins)} · {isAr ? `بطاقات ذهب: ${p.receivedGoldCards.length}` : `Or: ${p.receivedGoldCards.length}`}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Change Owner PIN */}
                  <div className="rounded-2xl border border-purple-700/60 bg-[#1d083a] p-4 space-y-3">
                    <h3 className="text-sm font-black text-amber-200">
                      {isAr ? 'تبديل رمز صاحب اللعبة (PIN)' : 'Changer le PIN'}
                    </h3>
                    <div className="flex gap-2">
                      <input
                        type="password"
                        inputMode="numeric"
                        value={newPin}
                        onChange={(e) => setNewPin(e.target.value)}
                        placeholder={isAr ? 'الرمز الجديد (4 أرقام أو أكثر)' : 'Nouveau PIN'}
                        className="flex-1 min-h-[44px] rounded-xl border border-amber-400/40 bg-[#120426] px-3 text-sm font-bold text-white"
                      />
                      <button
                        onClick={() => {
                          if (newPin.trim().length >= 4) {
                            onUpdateOwnerPin(newPin.trim());
                            setNewPin('');
                            setPinUpdatedMsg(isAr ? 'تبدّل الرمز السري بنجاح!' : 'PIN mis à jour !');
                            audioEngine.playClick();
                          }
                        }}
                        className="btn-purple rounded-xl px-4 text-xs font-black shrink-0"
                      >
                        {isAr ? 'احفظ' : 'Sauver'}
                      </button>
                    </div>
                    {pinUpdatedMsg && (
                      <p className="text-xs font-bold text-emerald-300">{pinUpdatedMsg}</p>
                    )}
                  </div>

                  {/* Reset Local Test Data */}
                  <div className="rounded-2xl border border-red-400/35 bg-red-950/25 p-4 flex items-center justify-between gap-3">
                    <div>
                      <h4 className="text-sm font-black text-red-200">
                        {isAr ? 'إعادة ضبط بيانات التجربة' : 'Réinitialiser les données'}
                      </h4>
                      <p className="text-[11px] text-red-200/80">
                        {isAr
                          ? 'يرجّع اللعبة من الأول في الهاتف.'
                          : 'Remet à zéro la sauvegarde locale.'}
                      </p>
                    </div>
                    <button
                      onClick={onResetAllData}
                      className="flex min-h-[44px] items-center gap-1.5 rounded-xl border border-red-400/60 bg-red-900/60 px-3.5 text-xs font-black text-red-100 shrink-0 hover:bg-red-800"
                    >
                      <RotateCcw className="h-4 w-4" />
                      <span>{isAr ? 'إعادة ضبط' : 'Reset'}</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
