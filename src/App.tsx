import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Castle,
  Disc3,
  Gift,
  ShoppingBag,
  Sparkles,
  Users,
} from 'lucide-react';
import {
  BetMultiplier,
  CardDef,
  GameState,
  MockPlayer,
  NavTab,
  PendingGoldGift,
  RedeemCode,
  SymbolId,
  VillageDef,
} from './types/game';
import {
  CARDS_CATALOG,
  DAILY_CALENDAR_REWARDS,
  SYMBOL_META,
  SYMBOL_ORDER,
  TREASURE_MILESTONES,
  VILLAGES,
  WheelSector,
  ShopPowerItem,
  createInitialGameState,
  formatNum,
  getBuildingUpgradeCost,
} from './data/gameData';
import { gameRepository } from './services/gameRepository';
import { audioEngine } from './services/audioEngine';
import { HeaderHUD } from './components/HeaderHUD';
import { SpinMachineView } from './components/SpinMachineView';
import { VillageView } from './components/VillageView';
import { GiftsWheelEventView } from './components/GiftsWheelEventView';
import { CardsView } from './components/CardsView';
import { SocialView } from './components/SocialView';
import { ShopView } from './components/ShopView';
import {
  AttackModal,
  GoldRevealModal,
  RaidModal,
  VillageCompleteModal,
} from './components/MiniGameModals';
import { OwnerPanelModal } from './components/OwnerPanelModal';

function pickWeightedSymbol(): SymbolId {
  const total = SYMBOL_ORDER.reduce((s, id) => s + SYMBOL_META[id].weight, 0);
  let r = Math.random() * total;
  for (const id of SYMBOL_ORDER) {
    r -= SYMBOL_META[id].weight;
    if (r <= 0) return id;
  }
  return 'coins';
}

function rollSpinOutcome(): [SymbolId, SymbolId, SymbolId] {
  const roll = Math.random();
  // ~38% triple match (big jackpot, attack, raid, shield, gems, or spins)
  if (roll < 0.38) {
    const sym = pickWeightedSymbol();
    return [sym, sym, sym];
  }
  // ~30% pair match (first two match -> slow suspense spin on reel 3 + clear small win)
  if (roll < 0.68) {
    const s1 = pickWeightedSymbol();
    let s3 = pickWeightedSymbol();
    while (s3 === s1) s3 = pickWeightedSymbol();
    return [s1, s1, s3];
  }
  // ~32% no match (all 3 symbols distinct -> 0 reward, clear loss message)
  const a = pickWeightedSymbol();
  let b = pickWeightedSymbol();
  while (b === a) b = pickWeightedSymbol();
  let c = pickWeightedSymbol();
  while (c === a || c === b) c = pickWeightedSymbol();
  return [a, b, c];
}

function grantRandomSilverCards(
  current: Record<string, number>,
  count: number
): { next: Record<string, number>; addedNames: string[] } {
  const silvers = CARDS_CATALOG.filter((c) => c.rarity === 'silver');
  const next = { ...current };
  const addedNames: string[] = [];
  for (let i = 0; i < count; i++) {
    const card = silvers[Math.floor(Math.random() * silvers.length)];
    next[card.id] = (next[card.id] ?? 0) + 1;
    addedNames.push(card.name.ar);
  }
  return { next, addedNames };
}

export default function App() {
  const [hydrated, setHydrated] = useState(false);
  const [state, setState] = useState<GameState>(() => createInitialGameState());
  const [codes, setCodes] = useState<RedeemCode[]>([]);
  const [activeTab, setActiveTab] = useState<NavTab>('spin');
  const [nowMs, setNowMs] = useState(Date.now());
  const [toast, setToast] = useState<{ id: number; text: string } | null>(null);

  // Slot machine live visual state
  const [reels, setReels] = useState<[SymbolId, SymbolId, SymbolId]>(['coins', 'gems', 'raid']);
  const [spinning, setSpinning] = useState(false);
  const [reelSpinning, setReelSpinning] = useState<[boolean, boolean, boolean]>([false, false, false]);
  const [reelLanded, setReelLanded] = useState<[boolean, boolean, boolean]>([false, false, false]);
  const [suspenseActive, setSuspenseActive] = useState(false);
  const [lastBanner, setLastBanner] = useState<{
    text: string;
    tone: 'gold' | 'purple' | 'orange' | 'sky';
  } | null>(null);
  const [floatingReward, setFloatingReward] = useState<{ id: number; text: string } | null>(null);

  // Modals
  const [attackContext, setAttackContext] = useState<{
    target: MockPlayer;
    betMultiplier: number;
    revengeEventId?: string;
  } | null>(null);
  const [raidContext, setRaidContext] = useState<{
    target: MockPlayer;
    betMultiplier: number;
  } | null>(null);
  const [goldRevealGift, setGoldRevealGift] = useState<PendingGoldGift | null>(null);
  const [villageCompleteData, setVillageCompleteData] = useState<{
    completed: VillageDef;
    next: VillageDef;
    bonus: { coins: number; gems: number; spins: number };
  } | null>(null);
  const [ownerPanelOpen, setOwnerPanelOpen] = useState(false);

  const timersRef = useRef<number[]>([]);
  const isSpinningRef = useRef(false);
  const stateRef = useRef<GameState>(state);
  stateRef.current = state;

  const showToast = useCallback((text: string) => {
    const id = Date.now() + Math.random();
    setToast({ id, text });
    window.setTimeout(() => {
      setToast((curr) => (curr && curr.id === id ? null : curr));
    }, 2800);
  }, []);

  const showFloating = useCallback((text: string) => {
    const id = Date.now() + Math.random();
    setFloatingReward({ id, text });
    window.setTimeout(() => {
      setFloatingReward((curr) => (curr && curr.id === id ? null : curr));
    }, 1550);
  }, []);

  // Load persisted state & codes on mount (Firebase-ready repository)
  useEffect(() => {
    let mounted = true;
    (async () => {
      const [loadedState, loadedCodes] = await Promise.all([
        gameRepository.loadState(),
        gameRepository.loadCodes(),
      ]);
      if (!mounted) return;
      if (loadedState) {
        const now = Date.now();
        const normalizedState: GameState = {
          ...loadedState,
          // Never auto-grant spins immediately after reload due to a stale timestamp
          nextRegenAt:
            loadedState.spins >= loadedState.maxAutoRegenSpins || loadedState.nextRegenAt <= now
              ? now + 90_000
              : loadedState.nextRegenAt,
        };
        setState(normalizedState);
        audioEngine.setSfxEnabled(normalizedState.sfxEnabled);
        audioEngine.setMusicEnabled(normalizedState.musicEnabled);
      }
      setCodes(loadedCodes);
      setHydrated(true);
    })();
    return () => {
      mounted = false;
      timersRef.current.forEach((t) => clearInterval(t));
      timersRef.current.forEach((t) => clearTimeout(t));
    };
  }, []);

  // Sync HTML dir/lang with current language
  useEffect(() => {
    document.documentElement.lang = state.language;
    document.documentElement.dir = state.language === 'ar' ? 'rtl' : 'ltr';
  }, [state.language]);

  // Persist state whenever it changes after hydration
  useEffect(() => {
    if (!hydrated) return;
    void gameRepository.saveState(state);
  }, [state, hydrated]);

  // Persist owner codes whenever they change after hydration
  useEffect(() => {
    if (!hydrated) return;
    void gameRepository.saveCodes(codes);
  }, [codes, hydrated]);

  // 1-second heartbeat for countdowns & auto spin regen
  useEffect(() => {
    const iv = window.setInterval(() => {
      const now = Date.now();
      setNowMs(now);
      setState((prev) => {
        // Keep regen timer fresh while at/above cap so spending a spin starts a full 90s timer
        if (prev.spins >= prev.maxAutoRegenSpins) {
          if (prev.nextRegenAt <= now + 85_000) {
            return { ...prev, nextRegenAt: now + 90_000 };
          }
          return prev;
        }
        if (now < prev.nextRegenAt) return prev;
        return {
          ...prev,
          spins: prev.spins + 1,
          nextRegenAt: now + 90_000,
        };
      });
    }, 1000);
    return () => clearInterval(iv);
  }, []);

  // Occasional simulated incoming rival attack for lively Revenge gameplay
  useEffect(() => {
    if (!hydrated) return;
    const iv = window.setInterval(() => {
      if (Math.random() > 0.35) return;
      setState((prev) => {
        const attacker =
          prev.mockPlayers[Math.floor(Math.random() * prev.mockPlayers.length)];
        if (!attacker) return prev;

        if (prev.shields > 0) {
          return {
            ...prev,
            shields: prev.shields - 1,
            activityLog: [
              {
                id: `evt_${Date.now()}`,
                type: 'blocked_attack' as const,
                actorId: attacker.id,
                actorName: attacker.name,
                timestamp: Date.now(),
                revenged: false,
                canRevenge: true,
              },
              ...prev.activityLog,
            ].slice(0, 25),
          };
        }

        const village = VILLAGES[prev.currentVillageIndex % VILLAGES.length];
        const builtIds = village.buildings
          .map((b) => b.id)
          .filter((id) => (prev.buildings[id]?.level ?? 0) > 0 && !prev.buildings[id]?.damaged);
        const targetBId =
          builtIds.length > 0
            ? builtIds[Math.floor(Math.random() * builtIds.length)]
            : null;
        const stolen = Math.min(prev.coins, 800 + Math.floor(Math.random() * 1200));

        return {
          ...prev,
          coins: Math.max(0, prev.coins - stolen),
          buildings: targetBId
            ? {
                ...prev.buildings,
                [targetBId]: { ...prev.buildings[targetBId], damaged: true },
              }
            : prev.buildings,
          activityLog: [
            {
              id: `evt_${Date.now()}`,
              type: 'incoming_attack' as const,
              actorId: attacker.id,
              actorName: attacker.name,
              amountCoins: stolen,
              timestamp: Date.now(),
              revenged: false,
              canRevenge: true,
            },
            ...prev.activityLog,
          ].slice(0, 25),
        };
      });
    }, 95_000);
    return () => clearInterval(iv);
  }, [hydrated]);

  const isAr = state.language === 'ar';

  /* ---------------- CORE SPIN ENGINE (Staggered Stop + Reel 3 Suspense!) ---------------- */
  const handleSpin = useCallback(() => {
    if (isSpinningRef.current || spinning) return;
    const current = stateRef.current;
    const bet: BetMultiplier =
      current.betMultiplier === 5 ? 5 : current.betMultiplier === 2 ? 2 : 1;

    if (current.spins < bet) {
      audioEngine.playError();
      showToast(
        current.language === 'ar'
          ? `ما عندكش سبينات كفاية لرهان x${bet}! يلزمك ${bet} سبين.`
          : `Pas assez de spins pour x${bet} (${bet} requis).`
      );
      return;
    }

    isSpinningRef.current = true;
    audioEngine.unlock();
    audioEngine.playSpinStart();

    const outcome = rollSpinOutcome();
    const isNearOrTriple = outcome[0] === outcome[1];
    const doubleFactor = current.doubleProfitUntil > Date.now() ? 2 : 1;

    setSpinning(true);
    setSuspenseActive(false);
    setReelSpinning([true, true, true]);
    setReelLanded([false, false, false]);
    setLastBanner(null);

    // Strictly deduct exact bet (1 for x1, 2 for x2, 5 for x5), reset regen timer if needed, and save immediately
    const spinStartNow = Date.now();
    setState((prev) => {
      if (prev.spins < bet) return prev;
      const nextSpins = prev.spins - bet;
      const wasAtOrAboveCap = prev.spins >= prev.maxAutoRegenSpins;
      const nextState: GameState = {
        ...prev,
        spins: nextSpins,
        totalSpinsDone: prev.totalSpinsDone + 1,
        nextRegenAt:
          nextSpins < prev.maxAutoRegenSpins && (wasAtOrAboveCap || prev.nextRegenAt <= spinStartNow)
            ? spinStartNow + 90_000
            : prev.nextRegenAt,
      };
      void gameRepository.saveState(nextState);
      return nextState;
    });

    const cyc = [0, 1, 2];
    const stopped = [false, false, false];
    let tickCount = 0;

    // Reel 1 & 2 rapid cycling
    const r1Timer = window.setInterval(() => {
      if (stopped[0]) return;
      cyc[0] = (cyc[0] + 1) % SYMBOL_ORDER.length;
      setReels((prev) => [SYMBOL_ORDER[cyc[0]], prev[1], prev[2]]);
      if (tickCount % 2 === 0) audioEngine.playReelTick(0);
      tickCount++;
    }, 85);

    const r2Timer = window.setInterval(() => {
      if (stopped[1]) return;
      cyc[1] = (cyc[1] + 2) % SYMBOL_ORDER.length;
      setReels((prev) => [prev[0], SYMBOL_ORDER[cyc[1]], prev[2]]);
    }, 90);

    // Reel 3 starts fast, then slows dramatically for suspense!
    let r3SlowTimer: number | null = null;
    const r3FastTimer = window.setInterval(() => {
      if (stopped[2]) return;
      cyc[2] = (cyc[2] + 1) % SYMBOL_ORDER.length;
      setReels((prev) => [prev[0], prev[1], SYMBOL_ORDER[cyc[2]]]);
    }, 95);

    timersRef.current.push(r1Timer, r2Timer, r3FastTimer);

    // Stop Reel 1 at 880ms
    const stop1 = window.setTimeout(() => {
      stopped[0] = true;
      clearInterval(r1Timer);
      setReels((prev) => [outcome[0], prev[1], prev[2]]);
      setReelSpinning([false, true, true]);
      setReelLanded([true, false, false]);
      audioEngine.playReelStop(0, false);
    }, 880);

    // Stop Reel 2 at 1480ms
    const stop2 = window.setTimeout(() => {
      stopped[1] = true;
      clearInterval(r2Timer);
      setReels((prev) => [outcome[0], outcome[1], prev[2]]);
      setReelSpinning([false, false, true]);
      setReelLanded([false, true, false]);
      audioEngine.playReelStop(1, isNearOrTriple);

      // Slow down reel 3 dramatically for suspense!
      clearInterval(r3FastTimer);
      if (isNearOrTriple) setSuspenseActive(true);
      let slowDelay = isNearOrTriple ? 220 : 140;
      const runSlowStep = () => {
        if (stopped[2]) return;
        cyc[2] = (cyc[2] + 1) % SYMBOL_ORDER.length;
        setReels((prev) => [outcome[0], outcome[1], SYMBOL_ORDER[cyc[2]]]);
        audioEngine.playReelTick(isNearOrTriple ? 2.5 : 1);
        slowDelay = Math.min(460, slowDelay + (isNearOrTriple ? 58 : 30));
        r3SlowTimer = window.setTimeout(runSlowStep, slowDelay);
        timersRef.current.push(r3SlowTimer);
      };
      r3SlowTimer = window.setTimeout(runSlowStep, slowDelay);
      timersRef.current.push(r3SlowTimer);
    }, 1480);

    // Stop Reel 3 at 3050ms (or 2200ms when not a near/triple)
    const stop3Delay = isNearOrTriple ? 3050 : 2250;
    const stop3 = window.setTimeout(() => {
      stopped[2] = true;
      clearInterval(r3FastTimer);
      if (r3SlowTimer) clearTimeout(r3SlowTimer);
      setReels(outcome);
      setReelSpinning([false, false, false]);
      setReelLanded([false, false, true]);
      setSuspenseActive(false);
      isSpinningRef.current = false;
      setSpinning(false);

      const isTriple = outcome[0] === outcome[1] && outcome[1] === outcome[2];
      audioEngine.playReelStop(2, isTriple);

      // Resolve Outcome
      if (isTriple) {
        const sym = outcome[0];
        if (sym === 'coins') {
          const reward = (2200 + Math.floor(Math.random() * 1400)) * bet * doubleFactor;
          audioEngine.playWin(true);
          showFloating(`+${formatNum(reward)} ${isAr ? 'ذهب!' : 'Or !'}`);
          setLastBanner({
            text: isAr
              ? `جائزة ذهب كبيرة! ربحت +${formatNum(reward)} فلوس!`
              : `Jackpot pièces ! +${formatNum(reward)} or !`,
            tone: 'gold',
          });
          setState((prev) => ({
            ...prev,
            coins: prev.coins + reward,
            eventPoints: prev.eventPoints + bet,
          }));
        } else if (sym === 'gems') {
          const reward = (8 + Math.floor(Math.random() * 5)) * bet * doubleFactor;
          audioEngine.playGem();
          showFloating(`+${reward} 💎`);
          setLastBanner({
            text: isAr
              ? `روعة! ربحت +${reward} مجوهرات!`
              : `Super ! +${reward} joyaux !`,
            tone: 'purple',
          });
          setState((prev) => ({
            ...prev,
            gems: prev.gems + reward,
            eventPoints: prev.eventPoints + 2 * bet,
          }));
        } else if (sym === 'shield') {
          audioEngine.playShieldBlock();
          setState((prev) => {
            const added = prev.shields < prev.maxShields;
            const bonusCoins = added ? 0 : 1800 * bet * doubleFactor;
            if (added) {
              showFloating(isAr ? '+1 درع حماية!' : '+1 Bouclier !');
              setLastBanner({
                text: isAr
                  ? 'ربحت درع يحمي قريتك من الهجوم!'
                  : 'Vous gagnez un bouclier de protection !',
                tone: 'sky',
              });
            } else {
              showFloating(`+${formatNum(bonusCoins)} ${isAr ? 'ذهب' : 'Or'}`);
              setLastBanner({
                text: isAr
                  ? `الدروع كاملة! تحوّلت إلى +${formatNum(bonusCoins)} ذهب!`
                  : `Boucliers pleins ! Convertis en +${formatNum(bonusCoins)} or !`,
                tone: 'sky',
              });
            }
            return {
              ...prev,
              shields: Math.min(prev.maxShields, prev.shields + 1),
              coins: prev.coins + bonusCoins,
              eventPoints: prev.eventPoints + 2 * bet,
            };
          });
        } else if (sym === 'spins') {
          const bonusSpins = 10 * bet;
          audioEngine.playWin(true);
          showFloating(`+${bonusSpins} ${isAr ? 'سبين!' : 'Spins !'}`);
          setLastBanner({
            text: isAr
              ? `مبروك! +${bonusSpins} سبينات زيادة!`
              : `Bravo ! +${bonusSpins} spins bonus !`,
            tone: 'gold',
          });
          setState((prev) => ({
            ...prev,
            spins: prev.spins + bonusSpins,
            eventPoints: prev.eventPoints + 2 * bet,
          }));
        } else if (sym === 'attack') {
          audioEngine.playWin(false);
          const players = stateRef.current.mockPlayers;
          const target =
            players[Math.floor(Math.random() * players.length)];
          setLastBanner({
            text: isAr
              ? `هجوم بالمطرقة على ${target.name}!`
              : `Attaque au marteau contre ${target.name} !`,
            tone: 'orange',
          });
          setState((prev) => ({ ...prev, eventPoints: prev.eventPoints + 3 * bet }));
          window.setTimeout(() => {
            setAttackContext({ target, betMultiplier: bet });
          }, 380);
        } else if (sym === 'raid') {
          audioEngine.playWin(false);
          const players = stateRef.current.mockPlayers;
          const target =
            players[Math.floor(Math.random() * players.length)];
          setLastBanner({
            text: isAr
              ? `سرقة كنز من خزينة ${target.name}!`
              : `Vol du trésor chez ${target.name} !`,
            tone: 'gold',
          });
          setState((prev) => ({ ...prev, eventPoints: prev.eventPoints + 3 * bet }));
          window.setTimeout(() => {
            setRaidContext({ target, betMultiplier: bet });
          }, 380);
        }
      } else {
        // Check strictly if there is a PAIR (2 matching symbols) vs NO MATCH (all 3 different)
        const pairSymbol: SymbolId | null =
          outcome[0] === outcome[1]
            ? outcome[0]
            : outcome[0] === outcome[2]
              ? outcome[0]
              : outcome[1] === outcome[2]
                ? outcome[1]
                : null;

        if (pairSymbol) {
          // Clear SMALL win for matching 2 symbols (NO "try again" mixed in!)
          if (pairSymbol === 'coins') {
            const smallCoins = 700 * bet * doubleFactor;
            audioEngine.playCoin();
            showFloating(`+${formatNum(smallCoins)} ${isAr ? 'ذهب' : 'Or'}`);
            setLastBanner({
              text: isAr
                ? `جائزة صغيرة (2 فلوس): ربحت +${formatNum(smallCoins)} ذهب!`
                : `Petit gain (2 pièces) : +${formatNum(smallCoins)} or !`,
              tone: 'gold',
            });
            setState((prev) => ({
              ...prev,
              coins: prev.coins + smallCoins,
              eventPoints: prev.eventPoints + 1,
            }));
          } else if (pairSymbol === 'gems') {
            const smallGems = 2 * bet * doubleFactor;
            audioEngine.playGem();
            showFloating(`+${smallGems} 💎`);
            setLastBanner({
              text: isAr
                ? `جائزة صغيرة (2 مجوهرات): ربحت +${smallGems} مجوهرات!`
                : `Petit gain (2 joyaux) : +${smallGems} joyaux !`,
              tone: 'purple',
            });
            setState((prev) => ({
              ...prev,
              gems: prev.gems + smallGems,
              eventPoints: prev.eventPoints + 1,
            }));
          } else if (pairSymbol === 'spins') {
            const smallSpins = bet; // e.g., x1 -> +1 spin, x2 -> +2, x5 -> +5
            audioEngine.playWin(false);
            showFloating(`+${smallSpins} ${isAr ? 'سبين' : 'Spin'}`);
            setLastBanner({
              text: isAr
                ? `جائزة صغيرة (2 سبينات): ربحت +${smallSpins} سبين!`
                : `Petit gain (2 spins) : +${smallSpins} spin(s) !`,
              tone: 'gold',
            });
            setState((prev) => ({
              ...prev,
              spins: prev.spins + smallSpins,
              eventPoints: prev.eventPoints + 1,
            }));
          } else {
            // Pair of attack, raid, or shield -> small coins bonus clearly labeled
            const pairCoins = 500 * bet * doubleFactor;
            const labelAr =
              pairSymbol === 'attack'
                ? 'هجوم'
                : pairSymbol === 'raid'
                  ? 'سرقة'
                  : 'درع';
            const labelFr =
              pairSymbol === 'attack'
                ? 'attaque'
                : pairSymbol === 'raid'
                  ? 'vol'
                  : 'bouclier';
            audioEngine.playCoin();
            showFloating(`+${formatNum(pairCoins)} ${isAr ? 'ذهب' : 'Or'}`);
            setLastBanner({
              text: isAr
                ? `جائزة صغيرة (2 ${labelAr}): ربحت +${formatNum(pairCoins)} ذهب!`
                : `Petit gain (2 ${labelFr}) : +${formatNum(pairCoins)} or !`,
              tone: pairSymbol === 'shield' ? 'sky' : 'orange',
            });
            setState((prev) => ({
              ...prev,
              coins: prev.coins + pairCoins,
              eventPoints: prev.eventPoints + 1,
            }));
          }
        } else {
          // ZERO match (all 3 symbols different) -> NO reward at all!
          audioEngine.playError();
          setLastBanner({
            text: isAr
              ? 'ما ربحتش، جرّب مرّة أخرى!'
              : 'Perdu, réessayez !',
            tone: 'purple',
          });
        }
      }
    }, stop3Delay);

    timersRef.current.push(stop1, stop2, stop3);
  }, [spinning, isAr, showFloating, showToast]);

  /* ---------------- ATTACK & RAID HANDLERS ---------------- */
  const handleCompleteAttack = (result: {
    coinsWon: number;
    blocked: boolean;
    usedGoldenHammer: boolean;
    buildingName: string;
  }) => {
    if (!attackContext) return;
    const { target, revengeEventId } = attackContext;
    setState((prev) => ({
      ...prev,
      coins: prev.coins + result.coinsWon,
      goldenHammerCharges: result.usedGoldenHammer
        ? Math.max(0, prev.goldenHammerCharges - 1)
        : prev.goldenHammerCharges,
      totalAttacksWon: prev.totalAttacksWon + 1,
      mockPlayers: prev.mockPlayers.map((p) =>
        p.id === target.id
          ? {
              ...p,
              shields: result.blocked ? Math.max(0, p.shields - 1) : p.shields,
              coins: Math.max(0, p.coins - Math.round(result.coinsWon * 0.6)),
            }
          : p
      ),
      activityLog: [
        {
          id: `evt_${Date.now()}`,
          type: 'outgoing_attack' as const,
          actorId: target.id,
          actorName: target.name,
          amountCoins: result.coinsWon,
          timestamp: Date.now(),
          revenged: false,
          canRevenge: false,
        },
        ...prev.activityLog.map((e) =>
          e.id === revengeEventId ? { ...e, revenged: true } : e
        ),
      ].slice(0, 25),
    }));
    setAttackContext(null);
    showToast(
      isAr
        ? `+${formatNum(result.coinsWon)} ذهب من هجوم ${target.name}!`
        : `+${formatNum(result.coinsWon)} or gagnés !`
    );
  };

  const handleCompleteRaid = (coinsWon: number, gemsWon: number) => {
    if (!raidContext) return;
    const { target } = raidContext;
    setState((prev) => ({
      ...prev,
      coins: prev.coins + coinsWon,
      gems: prev.gems + gemsWon,
      totalRaidsWon: prev.totalRaidsWon + 1,
      mockPlayers: prev.mockPlayers.map((p) =>
        p.id === target.id
          ? { ...p, coins: Math.max(0, p.coins - Math.round(coinsWon * 0.5)) }
          : p
      ),
      activityLog: [
        {
          id: `evt_${Date.now()}`,
          type: 'outgoing_raid' as const,
          actorId: target.id,
          actorName: target.name,
          amountCoins: coinsWon,
          timestamp: Date.now(),
          revenged: false,
          canRevenge: false,
        },
        ...prev.activityLog,
      ].slice(0, 25),
    }));
    setRaidContext(null);
    showToast(
      isAr
        ? `سرقت +${formatNum(coinsWon)} ذهب${gemsWon ? ` و +${gemsWon} مجوهرات` : ''}!`
        : `+${formatNum(coinsWon)} or volés !`
    );
  };

  /* ---------------- VILLAGE UPGRADE & REPAIR ---------------- */
  const handleUpgradeBuilding = (buildingId: string) => {
    const village = VILLAGES[state.currentVillageIndex % VILLAGES.length];
    const bDef = village.buildings.find((b) => b.id === buildingId);
    if (!bDef) return;
    const cycleNum = Math.floor(state.currentVillageIndex / VILLAGES.length) + 1;
    const costScale = Math.pow(1.6, cycleNum - 1);
    const bs = state.buildings[buildingId] ?? { level: 0, damaged: false };
    if (bs.level >= 5) return;
    const cost = Math.round(getBuildingUpgradeCost(bDef.baseCost, bs.level) * costScale);
    if (state.coins < cost) {
      audioEngine.playError();
      return;
    }

    audioEngine.playBuild();
    setState((prev) => {
      const nextBuildings = {
        ...prev.buildings,
        [buildingId]: { level: bs.level + 1, damaged: false },
      };
      const allMaxed = village.buildings.every((b) => (nextBuildings[b.id]?.level ?? 0) >= 5);

      if (allMaxed) {
        const bonus = {
          coins: Math.round(village.completionBonus.coins * costScale),
          gems: village.completionBonus.gems,
          spins: village.completionBonus.spins,
        };
        const nextIndex = prev.currentVillageIndex + 1;
        const nextVillage = VILLAGES[nextIndex % VILLAGES.length];
        const pack = grantRandomSilverCards(prev.silverCardCounts, 3);

        // Reset building levels for the new loop if wrapping beyond 4th village
        const freshBuildings = { ...nextBuildings };
        if (nextIndex >= VILLAGES.length) {
          nextVillage.buildings.forEach((b) => {
            freshBuildings[b.id] = { level: 0, damaged: false };
          });
        }

        window.setTimeout(() => {
          audioEngine.playWin(true);
          setVillageCompleteData({
            completed: village,
            next: nextVillage,
            bonus,
          });
        }, 250);

        return {
          ...prev,
          coins: prev.coins - cost + bonus.coins,
          gems: prev.gems + bonus.gems,
          spins: prev.spins + bonus.spins,
          currentVillageIndex: nextIndex,
          buildings: freshBuildings,
          silverCardCounts: pack.next,
        };
      }

      return {
        ...prev,
        coins: prev.coins - cost,
        buildings: nextBuildings,
      };
    });
  };

  const handleRepairBuilding = (buildingId: string) => {
    const village = VILLAGES[state.currentVillageIndex % VILLAGES.length];
    const bDef = village.buildings.find((b) => b.id === buildingId);
    if (!bDef) return;
    const cycleNum = Math.floor(state.currentVillageIndex / VILLAGES.length) + 1;
    const costScale = Math.pow(1.6, cycleNum - 1);
    const bs = state.buildings[buildingId] ?? { level: 0, damaged: false };
    const repairCost = Math.round(getBuildingUpgradeCost(bDef.baseCost, bs.level) * costScale * 0.45);
    if (state.coins < repairCost) {
      audioEngine.playError();
      return;
    }
    audioEngine.playBuild();
    setState((prev) => ({
      ...prev,
      coins: prev.coins - repairCost,
      buildings: {
        ...prev.buildings,
        [buildingId]: { ...bs, damaged: false },
      },
    }));
    showToast(isAr ? 'تصلّح المعلم بنجاح!' : 'Bâtiment réparé !');
  };

  /* ---------------- GIFTS, WHEEL, EVENTS & CODES ---------------- */
  const handleClaimDaily = () => {
    const todayStr = new Date().toISOString().slice(0, 10);
    if (state.lastDailyClaimDate === todayStr) return;
    const dayReward =
      DAILY_CALENDAR_REWARDS[Math.min(6, state.dailyStreakDay - 1)];
    audioEngine.playWin(dayReward.day === 7);

    setState((prev) => {
      const pack = dayReward.silverPack
        ? grantRandomSilverCards(prev.silverCardCounts, 3)
        : { next: prev.silverCardCounts };
      return {
        ...prev,
        coins: prev.coins + dayReward.coins,
        gems: prev.gems + dayReward.gems,
        spins: prev.spins + dayReward.spins,
        silverCardCounts: pack.next,
        lastDailyClaimDate: todayStr,
        dailyStreakDay: prev.dailyStreakDay >= 7 ? 1 : prev.dailyStreakDay + 1,
      };
    });
    showToast(
      isAr
        ? `مبروك! خذيت هدية النهار ${dayReward.day}!`
        : `Cadeau Jour ${dayReward.day} récupéré !`
    );
  };

  const handleClaimFreeGift = () => {
    if (Date.now() < state.freeGiftNextAt) return;
    audioEngine.playCoin();
    setState((prev) => ({
      ...prev,
      coins: prev.coins + 2500,
      gems: prev.gems + 8,
      spins: prev.spins + 10,
      freeGiftNextAt: Date.now() + 10 * 60 * 1000,
    }));
    showToast(isAr ? '+10 سبين · +8 مجوهرات · +2,500 ذهب!' : '+10 Spins · +8 Joyaux · +2 500 Or !');
  };

  const handleSpinWheelResult = (sector: WheelSector, paidWithGems: boolean) => {
    audioEngine.playWin(true);
    setState((prev) => {
      const gemDeduction = paidWithGems ? 20 : 0;
      return {
        ...prev,
        gems:
          Math.max(0, prev.gems - gemDeduction) +
          (sector.type === 'gems' ? sector.amount : 0),
        coins: prev.coins + (sector.type === 'coins' ? sector.amount : 0),
        spins: prev.spins + (sector.type === 'spins' ? sector.amount : 0),
        shields:
          sector.type === 'shield'
            ? Math.min(prev.maxShields, prev.shields + sector.amount)
            : prev.shields,
        goldenHammerCharges:
          prev.goldenHammerCharges + (sector.type === 'hammer' ? sector.amount : 0),
        wheelNextFreeAt: paidWithGems
          ? prev.wheelNextFreeAt
          : Date.now() + 20 * 60 * 1000,
      };
    });
  };

  const handleClaimEventMilestone = (step: number) => {
    const ms = TREASURE_MILESTONES.find((m) => m.step === step);
    if (!ms || state.eventPoints < ms.target || state.eventClaimedSteps.includes(step)) return;
    audioEngine.playWin(step === 5);

    setState((prev) => {
      const nextClaimed = [...prev.eventClaimedSteps, step];
      const pack = ms.reward.silverPack
        ? grantRandomSilverCards(prev.silverCardCounts, 3)
        : { next: prev.silverCardCounts };
      const resetCycle = nextClaimed.length >= TREASURE_MILESTONES.length;

      return {
        ...prev,
        coins: prev.coins + ms.reward.coins,
        gems: prev.gems + ms.reward.gems,
        spins: prev.spins + ms.reward.spins,
        silverCardCounts: pack.next,
        eventClaimedSteps: resetCycle ? [] : nextClaimed,
        eventPoints: resetCycle ? 0 : prev.eventPoints,
        eventCycle: resetCycle ? prev.eventCycle + 1 : prev.eventCycle,
      };
    });
    showToast(isAr ? `ربحت جائزة مرحلة ${step}!` : `Palier ${step} récupéré !`);
  };

  const handleRedeemCode = (rawInput: string): { ok: boolean; message: string } => {
    const clean = rawInput.trim().toUpperCase();
    const found = codes.find((c) => c.code.toUpperCase() === clean && c.active);
    if (!found) {
      audioEngine.playError();
      return {
        ok: false,
        message: isAr ? 'الكود هذا غالط ولا موش موجود.' : 'Code invalide ou introuvable.',
      };
    }
    if (found.usedCount >= found.maxUses) {
      audioEngine.playError();
      return {
        ok: false,
        message: isAr ? 'الكود هذا كمل عدد الاستعمالات متاعو.' : 'Ce code a atteint sa limite.',
      };
    }
    if (
      found.usedByPlayerIds.includes(state.playerId) ||
      state.redeemedCodes.includes(found.code)
    ) {
      audioEngine.playError();
      return {
        ok: false,
        message: isAr ? 'سبق واستعملت الكود هذا!' : 'Vous avez déjà utilisé ce code.',
      };
    }

    audioEngine.playCodeRedeem();
    setCodes((prev) =>
      prev.map((c) =>
        c.code === found.code
          ? {
              ...c,
              usedCount: c.usedCount + 1,
              usedByPlayerIds: [...c.usedByPlayerIds, state.playerId],
            }
          : c
      )
    );
    setState((prev) => ({
      ...prev,
      spins: prev.spins + (found.rewardType === 'spins' ? found.amount : 0),
      gems: prev.gems + (found.rewardType === 'gems' ? found.amount : 0),
      coins: prev.coins + (found.rewardType === 'coins' ? found.amount : 0),
      redeemedCodes: [...prev.redeemedCodes, found.code],
      activityLog: [
        {
          id: `evt_${Date.now()}`,
          type: 'code_redeem' as const,
          actorName: state.playerName,
          timestamp: Date.now(),
          revenged: false,
          canRevenge: false,
        },
        ...prev.activityLog,
      ].slice(0, 25),
    }));

    const unit =
      found.rewardType === 'spins'
        ? isAr
          ? 'سبين'
          : 'spins'
        : found.rewardType === 'gems'
          ? isAr
            ? 'مجوهرات'
            : 'joyaux'
          : isAr
            ? 'ذهب'
            : 'or';
    return {
      ok: true,
      message: isAr
        ? `مبروك! ربحت +${formatNum(found.amount)} ${unit}!`
        : `Bravo ! +${formatNum(found.amount)} ${unit} reçus !`,
    };
  };

  /* ---------------- CARDS & SHOP ---------------- */
  const handleBuySilverPackWithCoins = () => {
    if (state.coins < 4500) return;
    audioEngine.playWin(false);
    setState((prev) => {
      const pack = grantRandomSilverCards(prev.silverCardCounts, 3);
      return {
        ...prev,
        coins: prev.coins - 4500,
        silverCardCounts: pack.next,
      };
    });
    showToast(isAr ? 'فتحت ظرف فيه 3 بطاقات فضية!' : '3 nouvelles cartes argent reçues !');
  };

  const handleTradeSilverCard = (
    friendId: string,
    giveCardId: string,
    wantCardId: string
  ) => {
    if ((state.silverCardCounts[giveCardId] ?? 0) < 2) return;
    const friend = state.mockPlayers.find((p) => p.id === friendId);
    audioEngine.playCodeRedeem();
    setState((prev) => ({
      ...prev,
      silverCardCounts: {
        ...prev.silverCardCounts,
        [giveCardId]: prev.silverCardCounts[giveCardId] - 1,
        [wantCardId]: (prev.silverCardCounts[wantCardId] ?? 0) + 1,
      },
      activityLog: [
        {
          id: `evt_${Date.now()}`,
          type: 'trade' as const,
          actorName: friend?.name ?? '',
          timestamp: Date.now(),
          revenged: false,
          canRevenge: false,
        },
        ...prev.activityLog,
      ].slice(0, 25),
    }));
    showToast(
      isAr
        ? `تم التبديل مع ${friend?.name ?? 'صاحبك'}!`
        : `Échange réussi avec ${friend?.name ?? ''} !`
    );
  };

  const handleClaimGoldReveal = () => {
    if (!goldRevealGift) return;
    const card = CARDS_CATALOG.find((c) => c.id === goldRevealGift.cardId);
    if (!card) return;
    const bonus = card.surpriseBonus ?? { coins: 20000, gems: 50, spins: 25 };

    setState((prev) => ({
      ...prev,
      coins: prev.coins + bonus.coins,
      gems: prev.gems + bonus.gems,
      spins: prev.spins + bonus.spins,
      goldCardCounts: {
        ...prev.goldCardCounts,
        [card.id]: (prev.goldCardCounts[card.id] ?? 0) + 1,
      },
      pendingGoldGifts: prev.pendingGoldGifts.filter(
        (g) => g.giftId !== goldRevealGift.giftId
      ),
      activityLog: [
        {
          id: `evt_${Date.now()}`,
          type: 'gold_gift' as const,
          actorName: state.playerName,
          cardName: card.name,
          timestamp: Date.now(),
          revenged: false,
          canRevenge: false,
        },
        ...prev.activityLog,
      ].slice(0, 25),
    }));
    setGoldRevealGift(null);
    showToast(
      isAr
        ? `مبروك! ربحت ${card.name.ar} والمفاجأة الكبيرة!`
        : `Bravo ! ${card.name.fr} débloquée !`
    );
  };

  const handleBuyPower = (item: ShopPowerItem) => {
    if (state.gems < item.costGems) {
      audioEngine.playError();
      return;
    }
    audioEngine.playWin(false);
    setState((prev) => {
      const next: GameState = { ...prev, gems: prev.gems - item.costGems };
      switch (item.id) {
        case 'spins_small':
          next.spins += 20;
          break;
        case 'spins_big':
          next.spins += 60;
          break;
        case 'double_profit':
          next.doubleProfitUntil = Math.max(Date.now(), prev.doubleProfitUntil) + 2 * 60 * 1000;
          break;
        case 'shield':
          next.shields = Math.min(prev.maxShields, prev.shields + 1);
          break;
        case 'golden_hammer':
          next.goldenHammerCharges += 3;
          break;
        case 'silver_pack': {
          const pack = grantRandomSilverCards(prev.silverCardCounts, 3);
          next.silverCardCounts = pack.next;
          break;
        }
      }
      return next;
    });
    showToast(
      isAr
        ? `فعّلت: ${item.name.ar}!`
        : `Acheté : ${item.name.fr} !`
    );
  };

  /* ---------------- OWNER ACTIONS ---------------- */
  const handleSendGoldCardFromOwner = (
    cardId: string,
    recipientId: string,
    note: string
  ) => {
    const gift: PendingGoldGift = {
      giftId: `gold_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      cardId,
      sentAt: Date.now(),
      fromOwnerNote: note,
      recipientId,
    };
    setState((prev) => {
      if (recipientId === prev.playerId) {
        return {
          ...prev,
          pendingGoldGifts: [gift, ...prev.pendingGoldGifts],
        };
      }
      return {
        ...prev,
        mockPlayers: prev.mockPlayers.map((p) =>
          p.id === recipientId
            ? { ...p, receivedGoldCards: [...p.receivedGoldCards, cardId] }
            : p
        ),
      };
    });
  };

  const handleResetAllData = () => {
    void gameRepository.resetState();
    setState(createInitialGameState());
    setCodes([]);
    setOwnerPanelOpen(false);
    showToast(isAr ? 'تعاودت اللعبة من جديد.' : 'Jeu réinitialisé.');
  };

  const pendingGoldCount = state.pendingGoldGifts.filter(
    (g) => g.recipientId === state.playerId
  ).length;
  const navItems: { id: NavTab; label: { ar: string; fr: string }; icon: typeof Disc3; badge?: number }[] = [
    { id: 'spin', label: { ar: 'سبين', fr: 'Spin' }, icon: Disc3 },
    { id: 'village', label: { ar: 'القرية', fr: 'Village' }, icon: Castle },
    { id: 'gifts', label: { ar: 'الهدايا', fr: 'Cadeaux' }, icon: Gift },
    {
      id: 'cards',
      label: { ar: 'البطاقات', fr: 'Cartes' },
      icon: Sparkles,
      badge: pendingGoldCount > 0 ? pendingGoldCount : undefined,
    },
    { id: 'social', label: { ar: 'الأصحاب', fr: 'Amis' }, icon: Users },
    { id: 'shop', label: { ar: 'المتجر', fr: 'Boutique' }, icon: ShoppingBag },
  ];

  const activeGoldCard: CardDef | undefined = goldRevealGift
    ? CARDS_CATALOG.find((c) => c.id === goldRevealGift.cardId)
    : undefined;

  return (
    <div className="min-h-screen bg-[#16082c] bg-[radial-gradient(ellipse_at_top,_#3b126d_0%,_#1e083b_45%,_#110424_100%)] text-[#fdf6e7]">
      <HeaderHUD
        state={state}
        onToggleLanguage={() => {
          audioEngine.playClick();
          setState((p) => ({ ...p, language: p.language === 'ar' ? 'fr' : 'ar' }));
        }}
        onToggleMusic={() => {
          const next = !state.musicEnabled;
          audioEngine.setMusicEnabled(next);
          setState((p) => ({ ...p, musicEnabled: next }));
        }}
        onToggleSfx={() => {
          const next = !state.sfxEnabled;
          audioEngine.setSfxEnabled(next);
          setState((p) => ({ ...p, sfxEnabled: next }));
        }}
        onOpenOwnerPanel={() => {
          audioEngine.unlock();
          audioEngine.playClick();
          setOwnerPanelOpen(true);
        }}
        onQuickTab={(t) => {
          audioEngine.playClick();
          setActiveTab(t);
        }}
      />

      {/* Desktop horizontal tab strip */}
      <nav className="hidden lg:block border-b border-purple-700/40 bg-[#1a0834]/75">
        <div className="mx-auto flex max-w-7xl items-center justify-center gap-2 px-5 py-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  audioEngine.playClick();
                  setActiveTab(item.id);
                }}
                className={`relative flex min-h-[44px] items-center gap-2 rounded-xl px-5 text-sm font-black transition-all whitespace-nowrap ${
                  active
                    ? 'btn-gold'
                    : 'text-purple-200 hover:bg-purple-900/60 hover:text-amber-200'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{isAr ? item.label.ar : item.label.fr}</span>
                {item.badge && (
                  <span className="ms-1 rounded-full bg-amber-300 px-1.5 py-0.5 text-[10px] font-black text-[#2e1065]">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </nav>

      {/* Main Active View */}
      <main>
        {activeTab === 'spin' && (
          <SpinMachineView
            state={state}
            reels={reels}
            spinning={spinning}
            reelSpinning={reelSpinning}
            reelLanded={reelLanded}
            suspenseActive={suspenseActive}
            lastBanner={lastBanner}
            floatingReward={floatingReward}
            onSpin={handleSpin}
            onChangeBet={(bet: BetMultiplier) => {
              if (isSpinningRef.current || spinning) return;
              audioEngine.playClick();
              setState((p) => ({ ...p, betMultiplier: bet }));
            }}
            onNavigate={(tab) => {
              audioEngine.playClick();
              setActiveTab(tab);
            }}
            onOpenRevenge={(actorId, eventId) => {
              const target = state.mockPlayers.find((p) => p.id === actorId);
              if (target) {
                setAttackContext({
                  target,
                  betMultiplier: state.betMultiplier,
                  revengeEventId: eventId,
                });
              }
            }}
            nowMs={nowMs}
          />
        )}

        {activeTab === 'village' && (
          <VillageView
            state={state}
            onUpgradeBuilding={handleUpgradeBuilding}
            onRepairBuilding={handleRepairBuilding}
          />
        )}

        {activeTab === 'gifts' && (
          <GiftsWheelEventView
            state={state}
            nowMs={nowMs}
            onClaimDaily={handleClaimDaily}
            onClaimFreeGift={handleClaimFreeGift}
            onSpinWheelResult={handleSpinWheelResult}
            onClaimEventMilestone={handleClaimEventMilestone}
            onRedeemCode={handleRedeemCode}
          />
        )}

        {activeTab === 'cards' && (
          <CardsView
            state={state}
            onBuySilverPackWithCoins={handleBuySilverPackWithCoins}
            onTradeSilverCard={handleTradeSilverCard}
            onOpenGoldGift={(gift) => setGoldRevealGift(gift)}
          />
        )}

        {activeTab === 'social' && (
          <SocialView
            state={state}
            onAttackPlayer={(playerId, revengeEventId) => {
              const target = state.mockPlayers.find((p) => p.id === playerId);
              if (target) {
                setAttackContext({
                  target,
                  betMultiplier: state.betMultiplier,
                  revengeEventId,
                });
              }
            }}
            onRaidPlayer={(playerId) => {
              const target = state.mockPlayers.find((p) => p.id === playerId);
              if (target) {
                setRaidContext({ target, betMultiplier: state.betMultiplier });
              }
            }}
            onToggleFriend={(playerId) => {
              audioEngine.playClick();
              setState((prev) => ({
                ...prev,
                mockPlayers: prev.mockPlayers.map((p) =>
                  p.id === playerId ? { ...p, isFriend: !p.isFriend } : p
                ),
              }));
            }}
          />
        )}

        {activeTab === 'shop' && (
          <ShopView
            state={state}
            nowMs={nowMs}
            onBuyPower={handleBuyPower}
          />
        )}
      </main>

      {/* Compact Fixed Bottom Tab Bar for Mobile Thumb Zone */}
      <nav className="fixed bottom-0 left-0 right-0 z-40 border-t border-amber-400/25 bg-[#190733]/95 backdrop-blur-md lg:hidden pb-safe">
        <div className="grid grid-cols-6 items-center h-16 px-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  audioEngine.playClick();
                  setActiveTab(item.id);
                }}
                className={`relative flex h-full flex-col items-center justify-center gap-0.5 rounded-xl transition-colors ${
                  active ? 'text-amber-300' : 'text-purple-300'
                }`}
              >
                <Icon className={`h-5 w-5 ${active ? 'scale-110' : ''}`} />
                <span className="text-[10px] font-extrabold leading-none whitespace-nowrap">
                  {isAr ? item.label.ar : item.label.fr}
                </span>
                {item.badge && (
                  <span className="absolute top-1.5 end-2 rounded-full bg-amber-300 px-1 text-[9px] font-black text-[#2e1065]">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </nav>

      {/* Transient Toast */}
      {toast && (
        <div
          key={toast.id}
          className="animate-pop-in pointer-events-none fixed left-1/2 top-20 z-50 -translate-x-1/2 rounded-2xl border border-amber-300 bg-[#2a0f4f]/95 px-5 py-2.5 text-sm font-black text-amber-200 shadow-2xl whitespace-nowrap max-w-[92vw] truncate"
        >
          {toast.text}
        </div>
      )}

      {/* Mini-Game & Owner Modals */}
      {attackContext && (
        <AttackModal
          language={state.language}
          target={attackContext.target}
          betMultiplier={attackContext.betMultiplier}
          hasGoldenHammer={state.goldenHammerCharges > 0}
          onComplete={handleCompleteAttack}
        />
      )}

      {raidContext && (
        <RaidModal
          language={state.language}
          target={raidContext.target}
          betMultiplier={raidContext.betMultiplier}
          onComplete={handleCompleteRaid}
        />
      )}

      {goldRevealGift && activeGoldCard && (
        <GoldRevealModal
          language={state.language}
          gift={goldRevealGift}
          card={activeGoldCard}
          onClaim={handleClaimGoldReveal}
        />
      )}

      {villageCompleteData && (
        <VillageCompleteModal
          language={state.language}
          completedVillage={villageCompleteData.completed}
          nextVillage={villageCompleteData.next}
          bonus={villageCompleteData.bonus}
          onClose={() => setVillageCompleteData(null)}
        />
      )}

      {ownerPanelOpen && (
        <OwnerPanelModal
          state={state}
          codes={codes}
          onClose={() => setOwnerPanelOpen(false)}
          onCreateCode={(code) => setCodes((prev) => [code, ...prev])}
          onDeleteCode={(codeStr) =>
            setCodes((prev) => prev.filter((c) => c.code !== codeStr))
          }
          onSendGoldCard={handleSendGoldCardFromOwner}
          onUpdateOwnerPin={(newPin) => setState((p) => ({ ...p, ownerPin: newPin }))}
          onResetAllData={handleResetAllData}
        />
      )}
    </div>
  );
}
