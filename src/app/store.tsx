import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { dateKey } from "@/core/date";
import { createBackup, parseBackup, restoreBackup, storage } from "@/core/storage";
import type { AppData, Outcome, SessionResult, Settings, SourceRef, Targets } from "@/core/types";
import { emptyLevelsProgress } from "@/modules/lessons";
import { emptyPlanProgress } from "@/modules/plan";
import { DEFAULT_SETTINGS, sanitizeSettings } from "@/modules/settings/schema";
import { computeStreak, type StreakInfo } from "@/modules/streak/streak";
import { applySession } from "./record";

const emptyData = (): AppData => ({
  settings: DEFAULT_SETTINGS,
  levels: emptyLevelsProgress(),
  plan: emptyPlanProgress(),
  activity: {},
  keyStats: {},
  history: [],
});

interface Store {
  ready: boolean;
  data: AppData;
  settings: Settings;
  streak: StreakInfo;
  today: string;
  updateSettings: (patch: Partial<Settings>) => void;
  recordSession: (result: SessionResult, source: SourceRef, label: string, targets?: Targets) => Outcome;
  exportData: () => Promise<string>;
  importData: (text: string) => Promise<void>;
  resetAll: () => Promise<void>;
}

const Ctx = createContext<Store | null>(null);

export function useStore(): Store {
  const v = useContext(Ctx);
  if (!v) throw new Error("useStore outside provider");
  return v;
}

async function loadAll(): Promise<AppData> {
  const [settings, levels, plan, activity, keyStats, history] = await Promise.all([
    storage.get<Settings>("settings"),
    storage.get<AppData["levels"]>("levels"),
    storage.get<AppData["plan"]>("plan"),
    storage.get<AppData["activity"]>("activity"),
    storage.get<AppData["keyStats"]>("keystats"),
    storage.get<AppData["history"]>("history"),
  ]);
  const base = emptyData();
  return {
    settings: sanitizeSettings(settings),
    levels: levels ?? base.levels,
    plan: plan ?? base.plan,
    activity: activity ?? base.activity,
    keyStats: keyStats ?? base.keyStats,
    history: Array.isArray(history) ? history : base.history,
  };
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<AppData>(emptyData);
  const [ready, setReady] = useState(false);
  const ref = useRef(data);
  ref.current = data;
  const hydrated = useRef(false);

  useEffect(() => {
    let alive = true;
    loadAll().then((d) => {
      if (!alive) return;
      ref.current = d;
      setData(d);
      hydrated.current = true;
      setReady(true);
    });
    return () => {
      alive = false;
    };
  }, []);

  // persist each slice when it changes (after hydration)
  useEffect(() => void (hydrated.current && storage.set("settings", data.settings)), [data.settings]);
  useEffect(() => void (hydrated.current && storage.set("levels", data.levels)), [data.levels]);
  useEffect(() => void (hydrated.current && storage.set("plan", data.plan)), [data.plan]);
  useEffect(() => void (hydrated.current && storage.set("activity", data.activity)), [data.activity]);
  useEffect(() => void (hydrated.current && storage.set("keystats", data.keyStats)), [data.keyStats]);
  useEffect(() => void (hydrated.current && storage.set("history", data.history)), [data.history]);

  const updateSettings = useCallback((patch: Partial<Settings>) => {
    setData((d) => ({ ...d, settings: sanitizeSettings({ ...d.settings, ...patch }) }));
  }, []);

  const recordSession = useCallback((result: SessionResult, source: SourceRef, label: string, targets?: Targets): Outcome => {
    const { next, outcome } = applySession(ref.current, result, source, { now: Date.now(), today: dateKey(), label, targets });
    ref.current = next;
    setData(next);
    return outcome;
  }, []);

  const exportData = useCallback(async () => JSON.stringify(await createBackup(storage), null, 2), []);

  const importData = useCallback(async (text: string) => {
    const backup = parseBackup(text);
    await restoreBackup(storage, backup);
    const d = await loadAll();
    ref.current = d;
    setData(d);
  }, []);

  const resetAll = useCallback(async () => {
    await storage.clear();
    const d = emptyData();
    ref.current = d;
    setData(d);
  }, []);

  const today = dateKey();
  const streak = useMemo(() => computeStreak(data.activity, today), [data.activity, today]);

  const value = useMemo<Store>(
    () => ({ ready, data, settings: data.settings, streak, today, updateSettings, recordSession, exportData, importData, resetAll }),
    [ready, data, streak, today, updateSettings, recordSession, exportData, importData, resetAll],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
