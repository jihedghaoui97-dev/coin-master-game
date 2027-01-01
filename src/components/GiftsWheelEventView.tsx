import { useRef, useState } from 'react';
import {
  CalendarDays,
  Check,
  Clock,
  Disc3,
  Gem,
  Gift,
  KeyRound,
  Trophy,
} from 'lucide-react';
import { GameState } from '../types/game';
import {
  ASSETS,
  DAILY_CALENDAR_REWARDS,
  TREASURE_MILESTONES,
  WHEEL_SECTORS,
  WheelSector,
  formatCountdown,
  formatNum,
} from '../data/gameData';
import { audioEngine } from '../services/audioEngine';

interface GiftsWheelEventViewProps {
  state: GameState;
  nowMs: number;
  onClaimDaily: () => void;
  onClaimFreeGift: () => void;
  onSpinWheelResult: (sector: WheelSector, paidWithGems: boolean) => void;
  onClaimEventMilestone: (step: number) => void;
  onRedeemCode: (code: string) => { ok: boolean; message: string };
}

const WHEEL_GEM_COST = 20;

export function GiftsWheelEventView({
  state,
  nowMs,
  onClaimDaily,
  onClaimFreeGift,
  onSpinWheelResult,
  onClaimEventMilestone,
  onRedeemCode,
}: GiftsWheelEventViewProps) {
  const isAr = state.language === 'ar';
  const todayStr = new Date().toISOString().slice(0, 10);
  const dailyClaimable = state.lastDailyClaimDate !== todayStr;
  const freeGiftReady = nowMs >= state.freeGiftNextAt;
  const wheelFreeReady = nowMs >= state.wheelNextFreeAt;

  // Wheel animation state
  const [wheelAngle, setWheelAngle] = useState(0);
  const [wheelSpinning, setWheelSpinning] = useState(false);
  const [lastWheelPrize, setLastWheelPrize] = useState<string | null>(null);
  const tickTimerRef = useRef<number | null>(null);

  // Code input state
  const [codeInput, setCodeInput] = useState('');
  const [codeFeedback, setCodeFeedback] = useState<{ ok: boolean; message: string } | null>(null);

  const handleSpinWheel = (paidWithGems: boolean) => {
    if (wheelSpinning) return;
    if (paidWithGems && state.gems < WHEEL_GEM_COST) {
      audioEngine.playError();
      return;
    }

    audioEngine.unlock();
    const targetIdx = Math.floor(Math.random() * WHEEL_SECTORS.length);
    const sectorDeg = 360 / WHEEL_SECTORS.length;
    // Rotate so sector center stops under top pointer (0 deg)
    const desiredMod = 360 - (targetIdx * sectorDeg + sectorDeg / 2);
    const currentMod = wheelAngle % 360;
    const delta = (desiredMod - currentMod + 360) % 360;
    const totalRotation = wheelAngle + 360 * 5 + delta;

    setWheelSpinning(true);
    setLastWheelPrize(null);
    setWheelAngle(totalRotation);

    let tickCount = 0;
    tickTimerRef.current = window.setInterval(() => {
      tickCount++;
      audioEngine.playWheelTick();
      if (tickCount > 22 && tickTimerRef.current) {
        clearInterval(tickTimerRef.current);
      }
    }, 150);

    window.setTimeout(() => {
      if (tickTimerRef.current) clearInterval(tickTimerRef.current);
      setWheelSpinning(false);
      const prize = WHEEL_SECTORS[targetIdx];
      setLastWheelPrize(isAr ? prize.label.ar : prize.label.fr);
      onSpinWheelResult(prize, paidWithGems);
    }, 4100);
  };

  const handleCodeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = codeInput.trim();
    if (!clean) return;
    const res = onRedeemCode(clean);
    setCodeFeedback(res);
    if (res.ok) setCodeInput('');
  };

  // Build SVG wheel sectors
  const r = 135;
  const cx = 150;
  const cy = 150;
  const n = WHEEL_SECTORS.length;
  const sliceAngle = (2 * Math.PI) / n;

  return (
    <div className="mx-auto max-w-7xl px-3 pt-4 pb-24 sm:px-5 lg:pb-10">
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* LEFT COLUMN: 7-Day Calendar + Free Timed Gift + Code Redeem */}
        <div className="flex flex-col gap-5 lg:col-span-7">
          {/* 7-Day Daily Calendar */}
          <section className="gold-frame relative overflow-hidden rounded-3xl bg-gradient-to-b from-[#2f1159] to-[#1a0834] p-4 sm:p-5">
            <img
              src={ASSETS.heroBanner}
              alt=""
              referrerPolicy="no-referrer"
              className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-22"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#2a0f52]/82 via-[#1d0939]/88 to-[#16052c]/95" />
            <div className="relative z-10">
            <div className="mb-4 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-amber-200/70 bg-gradient-to-b from-amber-300 to-amber-600 text-[#2e1065] shadow-lg">
                  <CalendarDays className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-lg sm:text-xl font-black gold-text-shimmer">
                    {isAr ? 'تقويم الهدايا (7 أيام)' : 'Calendrier 7 jours'}
                  </h2>
                  <p className="text-xs font-semibold text-purple-200">
                    {isAr ? 'النهار السابع فيه مفاجأة كبيرة!' : 'Le 7e jour réserve une énorme récompense !'}
                  </p>
                </div>
              </div>
              <span className="font-num rounded-xl border border-amber-300/50 bg-purple-950/80 px-2.5 py-1 text-xs font-extrabold text-amber-300">
                {isAr ? `نهار ${state.dailyStreakDay}/7` : `Jour ${state.dailyStreakDay}/7`}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              {DAILY_CALENDAR_REWARDS.map((item) => {
                const isToday = item.day === state.dailyStreakDay;
                const isClaimed =
                  item.day < state.dailyStreakDay ||
                  (isToday && !dailyClaimable);
                const isDay7 = item.day === 7;

                return (
                  <div
                    key={item.day}
                    className={`relative flex flex-col justify-between rounded-2xl border-2 p-3 transition-all ${
                      isDay7 ? 'sm:col-span-2 bg-gradient-to-br from-amber-600/35 via-purple-900/80 to-amber-700/35 border-amber-300' : ''
                    } ${
                      isToday && dailyClaimable
                        ? 'border-amber-300 bg-amber-500/20 shadow-lg shadow-amber-500/20'
                        : isClaimed
                          ? 'border-emerald-500/40 bg-emerald-950/30 opacity-80'
                          : !isDay7
                            ? 'border-purple-700/60 bg-purple-950/60'
                            : ''
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className={`text-xs font-black ${isDay7 ? 'text-amber-200 text-sm' : 'text-purple-100'}`}>
                        {isAr ? item.label.ar : item.label.fr}
                      </span>
                      {isClaimed && <Check className="h-4 w-4 text-emerald-400" />}
                    </div>

                    <div className="mt-2 space-y-0.5 text-xs font-bold font-num text-amber-200">
                      <div>+{formatNum(item.coins)} {isAr ? 'ذهب' : 'Or'}</div>
                      <div className="text-fuchsia-200">+{item.gems} {isAr ? 'مجوهرات' : 'Joyaux'}</div>
                      <div className="text-emerald-200">+{item.spins} {isAr ? 'سبين' : 'Spins'}</div>
                      {item.silverPack && (
                        <div className="text-sky-200 font-extrabold">
                          {isAr ? '+ ظرف بطاقات فضية!' : '+ Pack cartes argent !'}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            <button
              onClick={onClaimDaily}
              disabled={!dailyClaimable}
              className="btn-gold mt-4 w-full min-h-[56px] rounded-2xl text-base sm:text-lg font-black"
            >
              {dailyClaimable
                ? isAr
                  ? `خذ هدية النهار ${state.dailyStreakDay}!`
                  : `Réclamer Jour ${state.dailyStreakDay} !`
                : isAr
                  ? 'خذيت هدية اليوم · ارجع غدوة!'
                  : 'Cadeau du jour récupéré · Revenez demain !'}
            </button>
            </div>
          </section>

          {/* Timed Free Gift + Secret Code Redeem Row */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {/* Timed Free Gift */}
            <section className="flex flex-col justify-between rounded-3xl border border-emerald-400/40 bg-[#1e0a3c]/92 p-4 sm:p-5">
              <div>
                <div className="flex items-center gap-2 text-emerald-300">
                  <Gift className="h-5 w-5" />
                  <h3 className="text-base font-black">
                    {isAr ? 'هدية مجانية بعداد' : 'Cadeau minuteur'}
                  </h3>
                </div>
                <p className="mt-2 text-xs font-semibold text-purple-200">
                  {isAr
                    ? 'كل 10 دقايق تتحل هدية مجانية فيها سبينات وفلوس ومجوهرات.'
                    : 'Toutes les 10 min : spins, pièces et joyaux offerts.'}
                </p>
                <div className="mt-3 flex items-center gap-2 rounded-xl bg-purple-950/80 border border-purple-700/60 px-3 py-2.5">
                  <Clock className="h-4 w-4 text-amber-300 shrink-0" />
                  <span className="font-num text-sm font-black text-amber-200">
                    {freeGiftReady
                      ? isAr
                        ? 'الهدية واجدة توّة!'
                        : 'Prêt maintenant !'
                      : formatCountdown(state.freeGiftNextAt, nowMs)}
                  </span>
                </div>
              </div>
              <button
                onClick={onClaimFreeGift}
                disabled={!freeGiftReady}
                className="btn-gold mt-4 w-full min-h-[50px] rounded-xl text-sm font-black"
              >
                {freeGiftReady
                  ? isAr
                    ? 'افتح الهدية!'
                    : 'Ouvrir !'
                  : isAr
                    ? 'استنّى العداد'
                    : 'En attente'}
              </button>
            </section>

            {/* Secret Code Redeem */}
            <section className="flex flex-col justify-between rounded-3xl border border-amber-400/40 bg-[#1e0a3c]/92 p-4 sm:p-5">
              <div>
                <div className="flex items-center gap-2 text-amber-300">
                  <KeyRound className="h-5 w-5" />
                  <h3 className="text-base font-black">
                    {isAr ? 'الكود السري' : 'Code Secret'}
                  </h3>
                </div>
                <p className="mt-2 text-xs font-semibold text-purple-200">
                  {isAr
                    ? 'عندك كود من صاحب اللعبة؟ حطّو لهنا وخذ هديتك!'
                    : 'Entrez un code du propriétaire pour recevoir votre bonus.'}
                </p>

                <form onSubmit={handleCodeSubmit} className="mt-3 space-y-2.5">
                  <input
                    type="text"
                    value={codeInput}
                    onChange={(e) => setCodeInput(e.target.value)}
                    placeholder={isAr ? 'مثال: TOUNES2026' : 'Ex : JOYAUX2026'}
                    className="w-full min-h-[46px] rounded-xl border border-amber-400/40 bg-[#140529] px-3.5 text-sm font-bold text-amber-100 placeholder:text-purple-400 focus:border-amber-300 focus:outline-none"
                    dir="ltr"
                  />
                  <button
                    type="submit"
                    className="btn-purple w-full min-h-[48px] rounded-xl text-sm font-black"
                  >
                    {isAr ? 'فعّل الكود' : 'Valider le code'}
                  </button>
                </form>

                {codeFeedback && (
                  <p
                    className={`mt-2 text-xs font-extrabold ${
                      codeFeedback.ok ? 'text-emerald-300' : 'text-orange-300'
                    }`}
                  >
                    {codeFeedback.message}
                  </p>
                )}
              </div>
            </section>
          </div>

          {/* Treasure Event Milestones */}
          <section className="rounded-3xl border border-amber-400/35 bg-[#1e0a3c]/92 p-4 sm:p-5">
            <div className="mb-3 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Trophy className="h-5 w-5 text-amber-300" />
                <h3 className="text-base sm:text-lg font-black text-amber-200">
                  {isAr
                    ? `حدث الكنز · دورة ${state.eventCycle}`
                    : `Événement Trésor · Cycle ${state.eventCycle}`}
                </h3>
              </div>
              <span className="font-num text-sm font-black text-amber-300">
                {state.eventPoints} {isAr ? 'نقطة' : 'pts'}
              </span>
            </div>
            <p className="mb-4 text-xs font-semibold text-purple-200">
              {isAr
                ? 'كل سبين فيه هجوم أو سرقة أو مجوهرات أو درع يزيد نقاطك في حدث الكنز!'
                : 'Chaque spin attaque, vol, joyau ou bouclier vous fait avancer.'}
            </p>

            <div className="space-y-2.5">
              {TREASURE_MILESTONES.map((m) => {
                const claimed = state.eventClaimedSteps.includes(m.step);
                const ready = state.eventPoints >= m.target && !claimed;
                const pct = Math.min(100, Math.round((state.eventPoints / m.target) * 100));

                return (
                  <div
                    key={m.step}
                    className="flex flex-col gap-2 rounded-2xl border border-purple-700/50 bg-[#15062b]/90 p-3 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between text-xs font-extrabold">
                        <span className="text-amber-200">
                          {isAr ? `المرحلة ${m.step}` : `Palier ${m.step}`}
                        </span>
                        <span className="font-num text-purple-200">
                          {Math.min(state.eventPoints, m.target)}/{m.target}
                        </span>
                      </div>
                      <div className="mt-1.5 h-2.5 w-full overflow-hidden rounded-full bg-purple-950">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-fuchsia-500 to-amber-400 transition-all"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                      <div className="mt-1.5 text-[11px] font-bold font-num text-purple-200">
                        +{formatNum(m.reward.coins)} {isAr ? 'ذهب' : 'Or'} · +{m.reward.gems}{' '}
                        {isAr ? 'مجوهرات' : 'Joyaux'} · +{m.reward.spins}{' '}
                        {isAr ? 'سبين' : 'Spins'}
                        {m.reward.silverPack ? (isAr ? ' · + بطاقات فضية' : ' · + pack argent') : ''}
                      </div>
                    </div>

                    <button
                      onClick={() => onClaimEventMilestone(m.step)}
                      disabled={!ready}
                      className={`min-h-[44px] rounded-xl px-4 text-xs font-black shrink-0 ${
                        claimed
                          ? 'bg-emerald-950/60 text-emerald-300 border border-emerald-500/40'
                          : ready
                            ? 'btn-gold'
                            : 'bg-purple-900/60 text-purple-400 border border-purple-700/50 cursor-not-allowed'
                      }`}
                    >
                      {claimed
                        ? isAr
                          ? 'مأخوذ'
                          : 'Reçu'
                        : ready
                          ? isAr
                            ? 'خذ الكنز!'
                            : 'Réclamer !'
                          : `${pct}%`}
                    </button>
                  </div>
                );
              })}
            </div>
          </section>
        </div>

        {/* RIGHT COLUMN: Interactive SVG Spinning Prize Wheel */}
        <div className="lg:col-span-5">
          <section className="gold-frame sticky top-20 relative overflow-hidden flex flex-col items-center rounded-3xl bg-gradient-to-b from-[#331260] to-[#190733] p-5">
            <img
              src={ASSETS.starlightVillage}
              alt=""
              referrerPolicy="no-referrer"
              className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-24"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#2f105b]/78 via-[#200940]/86 to-[#140529]/95" />
            <div className="relative z-10 flex w-full flex-col items-center">
            <div className="flex items-center gap-2 text-amber-200">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-amber-200/70 bg-gradient-to-b from-amber-300 to-amber-600 text-[#2e1065] shadow-lg">
                <Disc3 className="h-5 w-5" />
              </div>
              <h2 className="text-xl font-black gold-text-shimmer">
                {isAr ? 'عجلة الهدايا' : 'Roue des Cadeaux'}
              </h2>
            </div>
            <p className="mt-1 text-center text-xs font-semibold text-purple-200">
              {isAr
                ? 'لفّة مجانية كل 20 دقيقة أو بالمجوهرات في أي وقت.'
                : '1 tour gratuit toutes les 20 min ou avec des joyaux.'}
            </p>

            {/* Wheel Graphic */}
            <div className="relative my-5 w-full max-w-[300px] aspect-square">
              {/* Top Pointer */}
              <div className="pointer-events-none absolute left-1/2 -top-3.5 z-20 -translate-x-1/2">
                <div className="h-0 w-0 border-l-[15px] border-r-[15px] border-t-[28px] border-l-transparent border-r-transparent border-t-amber-300 drop-shadow-[0_6px_8px_rgba(0,0,0,0.8)]" />
                <div className="absolute left-1/2 top-0.5 h-2.5 w-2.5 -translate-x-1/2 rounded-full bg-white shadow-[0_0_8px_#fde047]" />
              </div>

              <svg
                viewBox="0 0 300 300"
                className="h-full w-full drop-shadow-[0_16px_30px_rgba(0,0,0,0.75)]"
                style={{
                  transform: `rotate(${wheelAngle}deg)`,
                  transition: wheelSpinning
                    ? 'transform 4s cubic-bezier(0.14, 0.85, 0.16, 1)'
                    : 'none',
                }}
              >
                <defs>
                  <linearGradient id="wheelGoldRim" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#fef08a" />
                    <stop offset="45%" stopColor="#f59e0b" />
                    <stop offset="100%" stopColor="#92400e" />
                  </linearGradient>
                  <radialGradient id="wheelHubGrad" cx="35%" cy="30%" r="70%">
                    <stop offset="0%" stopColor="#fef9c3" />
                    <stop offset="50%" stopColor="#fbbf24" />
                    <stop offset="100%" stopColor="#b45309" />
                  </radialGradient>
                </defs>
                <circle cx={cx} cy={cy} r={r + 14} fill="url(#wheelGoldRim)" stroke="#fef9c3" strokeWidth="1.5" />
                <circle cx={cx} cy={cy} r={r + 6} fill="#2e1065" />
                {WHEEL_SECTORS.map((sec, i) => {
                  const start = i * sliceAngle - Math.PI / 2;
                  const end = (i + 1) * sliceAngle - Math.PI / 2;
                  const x1 = cx + r * Math.cos(start);
                  const y1 = cy + r * Math.sin(start);
                  const x2 = cx + r * Math.cos(end);
                  const y2 = cy + r * Math.sin(end);
                  const mid = (start + end) / 2;
                  const tx = cx + (r * 0.62) * Math.cos(mid);
                  const ty = cy + (r * 0.62) * Math.sin(mid);
                  const rotDeg = (mid * 180) / Math.PI + 90;
                  const bulbX = cx + (r + 10) * Math.cos(start);
                  const bulbY = cy + (r + 10) * Math.sin(start);

                  return (
                    <g key={sec.id}>
                      <path
                        d={`M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 0 1 ${x2} ${y2} Z`}
                        fill={sec.color}
                        stroke="#fde047"
                        strokeWidth="2.5"
                      />
                      <text
                        x={tx}
                        y={ty}
                        fill={sec.textColor}
                        fontSize="12"
                        fontWeight="900"
                        textAnchor="middle"
                        dominantBaseline="middle"
                        transform={`rotate(${rotDeg} ${tx} ${ty})`}
                        style={{ filter: 'drop-shadow(0 1px 2px rgba(0,0,0,0.45))' }}
                      >
                        {isAr ? sec.label.ar : sec.label.fr}
                      </text>
                      <circle cx={bulbX} cy={bulbY} r="3.2" fill="#fef9c3" stroke="#b45309" strokeWidth="1" />
                    </g>
                  );
                })}
                <circle cx={cx} cy={cy} r="30" fill="url(#wheelHubGrad)" stroke="#2e1065" strokeWidth="4" />
                <circle cx={cx} cy={cy} r="15" fill="#4c1d95" stroke="#fde047" strokeWidth="2" />
                <circle cx={cx - 4} cy={cy - 4} r="4" fill="#e9d5ff" opacity="0.65" />
              </svg>
            </div>

            {lastWheelPrize && (
              <div className="mb-3 w-full rounded-xl border-2 border-amber-300/80 bg-amber-500/25 px-3 py-2 text-center text-sm font-black text-amber-200 animate-pop-in shadow-lg">
                {isAr ? `مبروك! ربحت: ${lastWheelPrize}` : `Bravo ! Gagné : ${lastWheelPrize}`}
              </div>
            )}

            <div className="flex w-full flex-col gap-2.5">
              <button
                onClick={() => handleSpinWheel(false)}
                disabled={!wheelFreeReady || wheelSpinning}
                className="btn-gold w-full min-h-[56px] rounded-2xl text-base font-black"
              >
                {wheelSpinning
                  ? isAr
                    ? 'العجلة تدور...'
                    : 'La roue tourne...'
                  : wheelFreeReady
                    ? isAr
                      ? 'دوّر العجلة مجاناً!'
                      : 'Tourner gratuitement !'
                    : isAr
                      ? `المجانية بعد ${formatCountdown(state.wheelNextFreeAt, nowMs)}`
                      : `Gratuit dans ${formatCountdown(state.wheelNextFreeAt, nowMs)}`}
              </button>

              {!wheelFreeReady && (
                <button
                  onClick={() => handleSpinWheel(true)}
                  disabled={wheelSpinning || state.gems < WHEEL_GEM_COST}
                  className="btn-purple flex w-full min-h-[50px] items-center justify-center gap-2 rounded-2xl text-sm font-black"
                >
                  <Gem className="h-4 w-4 text-fuchsia-300" />
                  <span>
                    {isAr
                      ? `دوّر توّة بـ ${WHEEL_GEM_COST} جوهرة`
                      : `Tourner pour ${WHEEL_GEM_COST} joyaux`}
                  </span>
                </button>
              )}
            </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
