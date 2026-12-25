/**
 * Storage abstraction. All methods are async so a remote backend can replace
 * the local implementation without touching any feature code.
 */
export interface StorageAdapter {
  get<T>(key: string): Promise<T | null>;
  set<T>(key: string, value: T): Promise<void>;
  remove(key: string): Promise<void>;
  keys(): Promise<string[]>;
  clear(): Promise<void>;
}

export const STORAGE_KEYS = ["settings", "levels", "plan", "activity", "keystats", "history"] as const;
export type StorageKey = (typeof STORAGE_KEYS)[number];
