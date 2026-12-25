import type { StorageAdapter } from "./StorageAdapter";

export class LocalStorageAdapter implements StorageAdapter {
  constructor(private prefix = "typewise:v1:") {}

  private store(): Storage | null {
    try {
      return typeof localStorage === "undefined" ? null : localStorage;
    } catch {
      return null;
    }
  }

  async get<T>(key: string): Promise<T | null> {
    try {
      const raw = this.store()?.getItem(this.prefix + key);
      return raw ? (JSON.parse(raw) as T) : null;
    } catch {
      return null;
    }
  }

  async set<T>(key: string, value: T): Promise<void> {
    try {
      this.store()?.setItem(this.prefix + key, JSON.stringify(value));
    } catch {
      /* quota or privacy mode: fail silently, app keeps working in memory */
    }
  }

  async remove(key: string): Promise<void> {
    this.store()?.removeItem(this.prefix + key);
  }

  async keys(): Promise<string[]> {
    const s = this.store();
    if (!s) return [];
    const out: string[] = [];
    for (let i = 0; i < s.length; i++) {
      const k = s.key(i);
      if (k && k.startsWith(this.prefix)) out.push(k.slice(this.prefix.length));
    }
    return out;
  }

  async clear(): Promise<void> {
    for (const k of await this.keys()) await this.remove(k);
  }
}
