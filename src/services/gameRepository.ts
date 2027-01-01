import { GameState, IGameRepository, RedeemCode } from '../types/game';
import { createInitialGameState } from '../data/gameData';

const STATE_KEY = 'jewel_kingdom_state_v1';
const CODES_KEY = 'jewel_kingdom_codes_v1';

/**
 * LocalGameRepository persists the entire game state and owner-created codes
 * on the device via localStorage so v1 works completely offline and resumes
 * exactly where the player stopped.
 *
 * Ready for Firebase migration:
 * Implement a `FirebaseGameRepository implements IGameRepository` backed by:
 *   - Firebase Auth (real player accounts + owner custom claims `role: 'owner'`)
 *   - Cloud Firestore (`players/{uid}`, `codes/{code}`, `goldGifts/{giftId}`, `trades/{tradeId}`)
 *   - Cloud Functions (server-authoritative spin RNG, anti-cheat validation, atomic code redemption,
 *     and owner-only Gold Card minting/dispatch).
 */
export class LocalGameRepository implements IGameRepository {
  public readonly backendMode = 'local' as const;

  async loadState(): Promise<GameState | null> {
    try {
      const raw = localStorage.getItem(STATE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw) as Partial<GameState>;
      const base = createInitialGameState();
      return {
        ...base,
        ...parsed,
        buildings: {
          ...base.buildings,
          ...(parsed.buildings ?? {}),
        },
        silverCardCounts: {
          ...base.silverCardCounts,
          ...(parsed.silverCardCounts ?? {}),
        },
        goldCardCounts: {
          ...base.goldCardCounts,
          ...(parsed.goldCardCounts ?? {}),
        },
        pendingGoldGifts: parsed.pendingGoldGifts ?? [],
        mockPlayers: parsed.mockPlayers ?? base.mockPlayers,
        activityLog: parsed.activityLog ?? base.activityLog,
        redeemedCodes: parsed.redeemedCodes ?? [],
      };
    } catch {
      return null;
    }
  }

  async saveState(state: GameState): Promise<void> {
    try {
      localStorage.setItem(
        STATE_KEY,
        JSON.stringify({ ...state, lastSavedAt: Date.now() })
      );
    } catch {
      // Ignore storage quota errors safely
    }
  }

  async resetState(): Promise<void> {
    try {
      localStorage.removeItem(STATE_KEY);
      localStorage.removeItem(CODES_KEY);
    } catch {
      // Ignore
    }
  }

  async loadCodes(): Promise<RedeemCode[]> {
    try {
      const raw = localStorage.getItem(CODES_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  async saveCodes(codes: RedeemCode[]): Promise<void> {
    try {
      localStorage.setItem(CODES_KEY, JSON.stringify(codes));
    } catch {
      // Ignore
    }
  }
}

/**
 * Placeholder factory showing where Firebase swaps in with zero UI rewrites.
 */
export const gameRepository: IGameRepository = new LocalGameRepository();
