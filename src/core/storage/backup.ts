import { STORAGE_KEYS, type StorageAdapter } from "./StorageAdapter";

export interface Backup {
  app: "typooo";
  version: 1;
  exportedAt: string;
  data: Record<string, unknown>;
}

const CURRENT_APP = "typooo";
const LEGACY_APP = "typewise";

export async function createBackup(adapter: StorageAdapter): Promise<Backup> {
  const data: Record<string, unknown> = {};
  for (const key of STORAGE_KEYS) {
    const v = await adapter.get<unknown>(key);
    if (v !== null) data[key] = v;
  }
  return { app: CURRENT_APP, version: 1, exportedAt: new Date().toISOString(), data };
}

export function parseBackup(text: string): Backup {
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new Error("The file is not valid JSON.");
  }
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new Error("This file is not a typooo backup.");
  }
  const b = parsed as { app?: unknown; data?: unknown; version?: unknown; exportedAt?: unknown };
  if (
    (b.app !== CURRENT_APP && b.app !== LEGACY_APP) ||
    typeof b.data !== "object" ||
    b.data === null ||
    typeof b.exportedAt !== "string"
  ) {
    throw new Error("This file is not a typooo backup.");
  }
  if (b.version !== 1) throw new Error("Unsupported backup version.");
  return { app: CURRENT_APP, version: 1, exportedAt: b.exportedAt, data: b.data as Record<string, unknown> };
}

/** Replaces stored data with the backup contents (known keys only). */
export async function restoreBackup(adapter: StorageAdapter, backup: Backup): Promise<void> {
  for (const key of STORAGE_KEYS) {
    if (key in backup.data) await adapter.set(key, backup.data[key]);
    else await adapter.remove(key);
  }
}
