import { LocalStorageAdapter } from "./LocalStorageAdapter";
import type { StorageAdapter } from "./StorageAdapter";

export * from "./StorageAdapter";
export * from "./backup";
export { MemoryStorageAdapter } from "./MemoryStorageAdapter";
export { LocalStorageAdapter } from "./LocalStorageAdapter";

/** The single place to swap persistence (e.g. for a REST or IndexedDB adapter). */
export const storage: StorageAdapter = new LocalStorageAdapter();
