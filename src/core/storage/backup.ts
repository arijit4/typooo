import { STORAGE_KEYS, type StorageAdapter } from "./StorageAdapter";

export interface Backup {
  app: "typewise";
  version: 1;
  exportedAt: string;
  data: Record<string, unknown>;
}

export async function createBackup(adapter: StorageAdapter): Promise<Backup> {
  const data: Record<string, unknown> = {};
  for (const key of STORAGE_KEYS) {
    const v = await adapter.get<unknown>(key);
    if (v !== null) data[key] = v;
  }
  return { app: "typewise", version: 1, exportedAt: new Date().toISOString(), data };
}

export function parseBackup(text: string): Backup {
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new Error("The file is not valid JSON.");
  }
  const b = parsed as Partial<Backup>;
  if (!b || b.app !== "typewise" || typeof b.data !== "object" || b.data === null) {
    throw new Error("This file is not a Typewise backup.");
  }
  if (b.version !== 1) throw new Error("Unsupported backup version.");
  return b as Backup;
}

/** Replaces stored data with the backup contents (known keys only). */
export async function restoreBackup(adapter: StorageAdapter, backup: Backup): Promise<void> {
  for (const key of STORAGE_KEYS) {
    if (key in backup.data) await adapter.set(key, backup.data[key]);
    else await adapter.remove(key);
  }
}
