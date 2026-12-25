import { useRef, useState, type ReactNode } from "react";
import { useStore } from "@/app/store";
import { Icon } from "@/app/icons";
import { Button, Card, ConfirmDialog, PageHeader, Segmented, Select, Slider, Toggle } from "@/app/ui";
import { cn } from "@/utils/cn";
import type { Settings } from "@/core/types";
import { TypingSession } from "@/modules/engine";
import { TypedText } from "@/features/arena/TypedText";
import { sound } from "@/modules/sound";
import { SYSTEM_THEME_ID, THEMES } from "@/modules/themes";
import { CATEGORIES, type CategoryDef, type FieldDef } from "./schema";

function Row({ label, description, htmlFor, children }: { label: string; description?: string; htmlFor?: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-3 border-b border-border py-4 last:border-0 sm:flex-row sm:items-center sm:justify-between sm:gap-8">
      <div className="min-w-0 sm:max-w-sm">
        <label htmlFor={htmlFor} className="block text-sm font-medium">
          {label}
        </label>
        {description && <p className="mt-0.5 text-xs text-muted">{description}</p>}
      </div>
      <div className="shrink-0">{children}</div>
    </div>
  );
}

function ThemeGrid({ value, onChange }: { value: string; onChange: (id: string) => void }) {
  const items = [
    { id: SYSTEM_THEME_ID, name: "System", tokens: null as null | (typeof THEMES)[number]["tokens"] },
    ...THEMES.map((t) => ({ id: t.id, name: t.name, tokens: t.tokens })),
  ];
  return (
    <div role="group" aria-label="Theme" className="grid grid-cols-2 gap-2 sm:grid-cols-4">
      {items.map((t) => {
        const on = value === t.id;
        return (
          <button
            key={t.id}
            type="button"
            aria-pressed={on}
            onClick={() => onChange(t.id)}
            className={cn("rounded-xl border p-2 text-left transition", on ? "border-accent ring-2 ring-accent/40" : "border-border hover:border-muted")}
          >
            <span
              className="relative block h-12 overflow-hidden rounded-lg border border-border"
              style={{ background: t.tokens ? t.tokens.bg : "linear-gradient(135deg, #f6f6f3 50%, #121418 50%)" }}
            >
              {t.tokens && (
                <>
                  <span className="absolute top-2 left-2 h-2 w-10 rounded" style={{ background: t.tokens.fg, opacity: 0.8 }} />
                  <span className="absolute top-5 left-2 h-2 w-14 rounded" style={{ background: t.tokens.muted, opacity: 0.6 }} />
                  <span className="absolute right-2 bottom-2 h-3 w-3 rounded-full" style={{ background: t.tokens.accent }} />
                </>
              )}
            </span>
            <span className="mt-1.5 flex items-center justify-between text-sm font-medium">
              {t.name}
              {on && <Icon name="check" size={15} className="text-accent" />}
            </span>
          </button>
        );
      })}
    </div>
  );
}

const PREVIEW_TEXT = "Typing feels better when it looks right.";
function AppearancePreview() {
  const { settings } = useStore();
  const session = new TypingSession(PREVIEW_TEXT);
  let t = 0;
  for (const ch of "Typing feels bxtter w") session.input(ch, (t += 120));
  return (
    <div className="mb-2 rounded-xl border border-border bg-bg px-5 py-4" aria-label="Preview of typing text">
      <TypedText session={session} tick={0} caretStyle={settings.caretStyle} smooth={false} lines={2} />
    </div>
  );
}

function Field({ def, settings, set }: { def: FieldDef; settings: Settings; set: (p: Partial<Settings>) => void }) {
  const id = `f-${def.key}`;
  const value = settings[def.key];
  const control = (() => {
    switch (def.type) {
      case "toggle":
        return <Toggle checked={value as boolean} label={def.label} onChange={(v) => set({ [def.key]: v })} />;
      case "slider":
        return (
          <Slider
            label={def.label}
            value={value as number}
            min={def.min}
            max={def.max}
            step={def.step}
            format={(v) => `${v}${def.unit ? (def.unit === "%" || def.unit === "px" ? def.unit : ` ${def.unit}`) : ""}`}
            onChange={(v) => set({ [def.key]: v })}
          />
        );
      case "select":
        return (
          <Select
            label={def.label}
            value={String(value)}
            options={def.options.map((o) => ({ value: String(o.value), label: o.label }))}
            onChange={(v) => {
              const orig = def.options.find((o) => String(o.value) === v)!.value;
              set({ [def.key]: orig });
            }}
          />
        );
      case "segmented":
        return <Segmented label={def.label} value={value as string | number} options={def.options} onChange={(v) => set({ [def.key]: v })} />;
      case "theme":
        return null;
    }
  })();

  if (def.type === "theme") {
    return (
      <div className="border-b border-border py-4">
        <div className="mb-3">
          <div className="text-sm font-medium">{def.label}</div>
          {def.description && <p className="mt-0.5 text-xs text-muted">{def.description}</p>}
        </div>
        <ThemeGrid value={settings.theme} onChange={(theme) => set({ theme })} />
      </div>
    );
  }
  return (
    <Row label={def.label} description={def.description} htmlFor={id}>
      {control}
    </Row>
  );
}

function DataActions() {
  const { exportData, importData, resetAll } = useStore();
  const fileRef = useRef<HTMLInputElement>(null);
  const [pending, setPending] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [msg, setMsg] = useState<{ tone: "ok" | "error"; text: string } | null>(null);

  const doExport = async () => {
    const json = await exportData();
    const url = URL.createObjectURL(new Blob([json], { type: "application/json" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `typewise-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setMsg({ tone: "ok", text: "Backup downloaded." });
  };

  const onFile = async (f: File | undefined) => {
    if (!f) return;
    const text = await f.text();
    try {
      JSON.parse(text);
      setPending(text);
    } catch {
      setMsg({ tone: "error", text: "That file is not valid JSON." });
    }
    if (fileRef.current) fileRef.current.value = "";
  };

  return (
    <div className="py-4">
      <div className="mb-3 text-sm font-medium">Your data</div>
      <p className="mb-4 max-w-lg text-xs text-muted">
        Progress, streaks, settings and statistics are stored on this device. Export a backup to move them elsewhere or keep them safe.
      </p>
      <div className="flex flex-wrap gap-2">
        <Button icon="download" onClick={doExport}>
          Export data
        </Button>
        <Button icon="upload" onClick={() => fileRef.current?.click()}>
          Import data
        </Button>
        <Button variant="danger" icon="trash" onClick={() => setConfirmReset(true)}>
          Reset all data
        </Button>
        <input ref={fileRef} type="file" accept="application/json,.json" className="sr-only" tabIndex={-1} aria-label="Choose backup file" onChange={(e) => onFile(e.target.files?.[0])} />
      </div>
      {msg && (
        <p role="status" className={`mt-3 text-sm ${msg.tone === "ok" ? "text-ok" : "text-error"}`}>
          {msg.text}
        </p>
      )}
      <ConfirmDialog
        open={pending !== null}
        title="Replace current data?"
        body="Importing a backup replaces your current progress, streaks and settings."
        confirmLabel="Import and replace"
        onCancel={() => setPending(null)}
        onConfirm={async () => {
          try {
            await importData(pending!);
            setMsg({ tone: "ok", text: "Backup imported." });
          } catch (e) {
            setMsg({ tone: "error", text: e instanceof Error ? e.message : "Import failed." });
          }
          setPending(null);
        }}
      />
      <ConfirmDialog
        open={confirmReset}
        title="Reset all data?"
        body="This permanently deletes your progress, streaks, statistics and settings on this device. Export a backup first if you want to keep them."
        confirmLabel="Reset everything"
        onCancel={() => setConfirmReset(false)}
        onConfirm={async () => {
          await resetAll();
          setConfirmReset(false);
          setMsg({ tone: "ok", text: "All data was reset." });
        }}
      />
    </div>
  );
}

function Panel({ cat }: { cat: CategoryDef }) {
  const { settings, updateSettings } = useStore();
  return (
    <Card>
      <h2 className="text-lg font-semibold">{cat.label}</h2>
      <p className="mb-2 text-sm text-muted">{cat.summary}</p>
      {cat.id === "appearance" && <AppearancePreview />}
      {cat.fields.map((f) => (
        <Field key={String(f.key)} def={f} settings={settings} set={updateSettings} />
      ))}
      {cat.id === "sound" && (
        <div className="pt-4">
          <Button icon="volume" onClick={() => sound.preview()} disabled={!settings.soundEnabled}>
            Preview sound
          </Button>
        </div>
      )}
      {cat.id === "data" && <DataActions />}
    </Card>
  );
}

export function SettingsPage() {
  const [active, setActive] = useState<CategoryDef["id"]>("appearance");
  const cat = CATEGORIES.find((c) => c.id === active)!;
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);

  const onKey = (e: React.KeyboardEvent, i: number) => {
    const horizontal = e.key === "ArrowRight" || e.key === "ArrowLeft";
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp" && !horizontal) return;
    e.preventDefault();
    const n = (i + (e.key === "ArrowDown" || e.key === "ArrowRight" ? 1 : -1) + CATEGORIES.length) % CATEGORIES.length;
    setActive(CATEGORIES[n].id);
    tabs.current[n]?.focus();
  };

  return (
    <div>
      <PageHeader title="Settings" subtitle="Everything is saved automatically." />
      <div className="grid gap-6 md:grid-cols-[220px_minmax(0,1fr)]">
        <div role="tablist" aria-label="Settings categories" aria-orientation="vertical" className="flex gap-1 overflow-x-auto md:flex-col md:overflow-visible">
          {CATEGORIES.map((c, i) => {
            const on = c.id === active;
            return (
              <button
                key={c.id}
                ref={(el) => {
                  tabs.current[i] = el;
                }}
                role="tab"
                id={`tab-${c.id}`}
                aria-selected={on}
                aria-controls={`panel-${c.id}`}
                tabIndex={on ? 0 : -1}
                onClick={() => setActive(c.id)}
                onKeyDown={(e) => onKey(e, i)}
                className={cn(
                  "flex shrink-0 items-center gap-3 rounded-xl px-3 py-2.5 text-left transition",
                  on ? "bg-accent/12 text-accent" : "text-muted hover:bg-surface-2 hover:text-fg",
                )}
              >
                <Icon name={c.icon} size={20} />
                <span>
                  <span className="block text-sm font-medium">{c.label}</span>
                  <span className="hidden text-xs opacity-80 md:block">{c.summary}</span>
                </span>
              </button>
            );
          })}
        </div>
        <div role="tabpanel" id={`panel-${cat.id}`} aria-labelledby={`tab-${cat.id}`} key={cat.id} className="rise min-w-0">
          <Panel cat={cat} />
        </div>
      </div>
    </div>
  );
}
