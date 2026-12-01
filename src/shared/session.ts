/**
 * Remembers which seller / buyer account this browser owns, so a page refresh
 * does not lose the user's village. Storage access is wrapped in try/catch:
 * private mode or blocked storage must never break the app.
 */
export interface SessionStore {
  get(key: string): string | null;
  set(key: string, value: string): void;
  remove(key: string): void;
}

export const SESSION_KEYS = {
  seller: "mapletime.sellerId",
  buyer: "mapletime.buyerId",
} as const;

export function browserSession(): SessionStore {
  return {
    get(key) {
      try {
        return window.localStorage.getItem(key);
      } catch {
        return null;
      }
    },
    set(key, value) {
      try {
        window.localStorage.setItem(key, value);
      } catch {
        /* storage unavailable — continue without persistence */
      }
    },
    remove(key) {
      try {
        window.localStorage.removeItem(key);
      } catch {
        /* ignore */
      }
    },
  };
}

export function memorySession(initial: Record<string, string> = {}): SessionStore {
  const data = new Map(Object.entries(initial));
  return {
    get: (key) => data.get(key) ?? null,
    set: (key, value) => void data.set(key, value),
    remove: (key) => void data.delete(key),
  };
}
