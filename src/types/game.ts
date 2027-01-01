export type Language = 'ar' | 'fr';

export type NavTab = 'spin' | 'village' | 'gifts' | 'cards' | 'social' | 'shop';

export type SymbolId = 'coins' | 'gems' | 'attack' | 'raid' | 'shield' | 'spins';

export type BetMultiplier = 1 | 2 | 5;

export type RewardType = 'spins' | 'gems' | 'coins';

export interface BilingualText {
  ar: string;
  fr: string;
}

export interface BuildingDef {
  id: string;
  name: BilingualText;
  baseCost: number;
  icon: 'palace' | 'fountain' | 'house' | 'bazaar' | 'tower' | 'gate';
}

export interface VillageDef {
  id: string;
  index: number;
  name: BilingualText;
  subtitle: BilingualText;
  image: string;
  completionBonus: {
    coins: number;
    gems: number;
    spins: number;
  };
  buildings: BuildingDef[];
}

export interface BuildingState {
  level: number; // 0 to 5
  damaged: boolean;
}

export interface CardDef {
  id: string;
  rarity: 'silver' | 'gold';
  name: BilingualText;
  description: BilingualText;
  setName: BilingualText;
  tradeValueCoins: number;
  surpriseBonus?: {
    coins: number;
    gems: number;
    spins: number;
  };
  emblemVariant: number;
}

export interface PendingGoldGift {
  giftId: string;
  cardId: string;
  sentAt: number;
  fromOwnerNote: string;
  recipientId: string;
}

export interface MockPlayer {
  id: string;
  name: string;
  handle: string;
  avatarEmoji: string;
  villageIndex: number;
  coins: number;
  shields: number;
  isFriend: boolean;
  buildingsDamaged: number[];
  duplicateSilverCards: Record<string, number>;
  receivedGoldCards: string[];
  lastActiveMinutesAgo: number;
}

export interface ActivityEvent {
  id: string;
  type: 'incoming_attack' | 'incoming_raid' | 'blocked_attack' | 'outgoing_attack' | 'outgoing_raid' | 'trade' | 'gold_gift' | 'code_redeem';
  actorId?: string;
  actorName: string;
  amountCoins?: number;
  amountGems?: number;
  amountSpins?: number;
  cardName?: BilingualText;
  timestamp: number;
  revenged: boolean;
  canRevenge: boolean;
}

export interface RedeemCode {
  code: string;
  rewardType: RewardType;
  amount: number;
  mode: 'single' | 'multi';
  maxUses: number;
  usedCount: number;
  usedByPlayerIds: string[];
  createdAt: number;
  active: boolean;
  note?: string;
}

export interface TradeOffer {
  id: string;
  friendId: string;
  friendName: string;
  giveCardId: string;
  wantCardId: string;
}

export interface TreasureMilestone {
  step: number;
  target: number;
  reward: {
    coins: number;
    gems: number;
    spins: number;
    silverPack?: boolean;
  };
}

export interface GameState {
  playerId: string;
  playerName: string;
  language: Language;
  musicEnabled: boolean;
  sfxEnabled: boolean;
  coins: number;
  gems: number;
  spins: number;
  maxAutoRegenSpins: number;
  nextRegenAt: number;
  shields: number;
  maxShields: number;
  betMultiplier: BetMultiplier;
  doubleProfitUntil: number; // timestamp
  goldenHammerCharges: number;
  currentVillageIndex: number;
  buildings: Record<string, BuildingState>;
  // Gifts & Wheel & Events
  dailyStreakDay: number; // 1..7 (next day to claim)
  lastDailyClaimDate: string | null; // YYYY-MM-DD
  freeGiftNextAt: number;
  wheelNextFreeAt: number;
  eventPoints: number;
  eventCycle: number;
  eventClaimedSteps: number[];
  // Cards
  silverCardCounts: Record<string, number>;
  goldCardCounts: Record<string, number>;
  pendingGoldGifts: PendingGoldGift[];
  // Social
  mockPlayers: MockPlayer[];
  activityLog: ActivityEvent[];
  redeemedCodes: string[];
  // Owner settings (v1 local demo only)
  ownerPin: string;
  // Stats
  totalSpinsDone: number;
  totalAttacksWon: number;
  totalRaidsWon: number;
  lastSavedAt: number;
}

export interface IGameRepository {
  backendMode: 'local' | 'firebase';
  loadState(): Promise<GameState | null>;
  saveState(state: GameState): Promise<void>;
  resetState(): Promise<void>;
  loadCodes(): Promise<RedeemCode[]>;
  saveCodes(codes: RedeemCode[]): Promise<void>;
}
