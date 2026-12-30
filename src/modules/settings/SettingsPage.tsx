import { useRef, useState } from "react";
import { useStore } from "@/app/store";
import { Icon } from "@/app/icons";
import { Button, ConfirmDialog, Segmented, Slider, Toggle } from "@/app/ui";
import { cn } from "@/utils/cn";
import type { Settings } from "@/core/types";
import { TypingSession } from "@/modules/engine";
import { TypedText } from "@/features/arena/TypedText";
import { sound } from "@/modules/sound";
import { fontStack, SYSTEM_THEME_ID, THEMES } from "@/modules/themes";
import { CATEGORIES, type CategoryDef, type FieldDef } from "./schema";

function Label({ label, description }: { label: string; description?: string }) {
  return (
    <div className="min-w-0 sm:max-w-sm">
      <div className="font-semibold">{label}</div>
      {description && <p className="mt-0.5 text-sm text-muted">{description}</p>}
    </div>
  );
}

/** Fields whose options deserve a card each rather than a segmented control. */
const CARD_FIELDS: (keyof Settings)[] = ["font", "errorBehavior", "soundPack"];

/** Splits "Name (detail)" and "Name - detail" option labels. */
function splitLabel(label: string): [string, string?] {
  const m = /^(.*?)(?: \((.*)\)| - (.*))$/.exec(label);
  return m && !(m[1] === "Inter") ? [m[1], m[2] ?? m[3]] : [label];
}

function ChoiceCards({
  field,
  label,
  value,
  options,
  onChange,
}: {
  field: keyof Settings;
  label: string;
  value: string | number;
  options: { value: string | number; label: string }[];
  onChange: (v: string | number) => void;
}) {
  return (
    <div role="group" aria-label={label} className="grid gap-2.5 sm:grid-cols-2 xl:grid-cols-3">
      {options.map((o) => {
        const on = o.value === value;
        const [name, detail] = splitLabel(o.label);
        return (
          <button
            key={String(o.value)}
            type="button"
            aria-pressed={on}
            onClick={() => onChange(o.value)}
            className={cn("keycap flex items-center gap-3 rounded-2xl border p-3 text-left", on ? "keycap-accent border-accent bg-accent/10" : "border-border bg-surface hover:bg-surface-2")}
          >
            {field === "font" && (
              <span aria-hidden="true" className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-surface-2 text-xl" style={{ fontFamily: fontStack(String(o.value)) }}>
                Aa
              </span>
            )}
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-semibold">{name}</span>
              {detail && <span className="block text-xs text-muted">{detail}</span>}
            </span>
            {on && <Icon name="check" size={18} className="shrink-0 text-accent" />}
          </button>
        );
      })}
    </div>
  );
}

function ThemeGrid({ value, onChange }: { value: string; onChange: (id: string) => void }) {
  const items = [
    { id: SYSTEM_THEME_ID, name: "System", tokens: null as null | (typeof THEMES)[number]["tokens"] },
    ...THEMES.map((t) => ({ id: t.id, name: t.name, tokens: t.tokens })),
  ];
  return (
    <div role="group" aria-label="Theme" className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
      {items.map((t) => {
        const on = value === t.id;
        return (
          <button
            key={t.id}
            type="button"
            aria-pressed={on}
            onClick={() => onChange(t.id)}
            className={cn("keycap rounded-2xl border p-2 text-left", on ? "keycap-accent border-accent ring-2 ring-accent/40" : "border-border hover:border-muted")}
          >
            <span
              className="relative block h-16 overflow-hidden rounded-xl border border-border"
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
    <div className="panel px-5 py-5 sm:px-8" aria-label="Preview of typing text">
      <div className="eyebrow mb-3">Live preview</div>
      <TypedText session={session} tick={0} caretStyle={settings.caretStyle} smooth={false} lines={2} />
    </div>
  );
}

function Field({ def, settings, set }: { def: FieldDef; settings: Settings; set: (p: Partial<Settings>) => void }) {
  const value = settings[def.key];
  const stacked = def.type === "theme" || CARD_FIELDS.includes(def.key);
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
      case "segmented":
        return CARD_FIELDS.includes(def.key) ? (
          <ChoiceCards field={def.key} label={def.label} value={value as string | number} options={def.options} onChange={(v) => set({ [def.key]: v })} />
        ) : (
          <Segmented label={def.label} value={value as string | number} options={def.options} onChange={(v) => set({ [def.key]: v })} />
        );
      case "theme":
        return <ThemeGrid value={settings.theme} onChange={(theme) => set({ theme })} />;
    }
  })();

  return (
    <div className={cn("panel flex flex-col gap-4 p-5 sm:px-6", !stacked && "sm:flex-row sm:items-center sm:justify-between sm:gap-8")}>
      <Label label={def.label} description={def.description} />
      <div className={stacked ? undefined : "shrink-0"}>{control}</div>
    </div>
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
    a.download = `typooo-backup-${new Date().toISOString().slice(0, 10)}.json`;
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
    <div className="space-y-3">
      <div className="panel p-5 sm:px-6">
        <Label label="Backup" description="Save your progress to a file, or restore it on another device." />
        <div className="mt-4 flex flex-wrap gap-2">
          <Button icon="download" onClick={doExport}>
            Export data
          </Button>
          <Button icon="upload" onClick={() => fileRef.current?.click()}>
            Import data
          </Button>
          <input ref={fileRef} type="file" accept="application/json,.json" className="sr-only" tabIndex={-1} aria-label="Choose backup file" onChange={(e) => onFile(e.target.files?.[0])} />
        </div>
      </div>
      <div className="panel flex flex-col gap-4 !border-error/40 p-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <Label label="Danger zone" description="Deletes progress, streaks, statistics and settings from this browser." />
        <Button variant="danger" icon="trash" className="shrink-0" onClick={() => setConfirmReset(true)}>
          Reset all data
        </Button>
      </div>
      {msg && (
        <p role="status" className={`text-sm ${msg.tone === "ok" ? "text-ok" : "text-error"}`}>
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
        body="This permanently deletes your progress, streaks, statistics and settings. Export a backup first if you want to keep them."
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
    <div className="space-y-3">
      {cat.id === "appearance" && <AppearancePreview />}
      {cat.fields.map((f) => (
        <Field key={String(f.key)} def={f} settings={settings} set={updateSettings} />
      ))}
      {cat.id === "sound" && (
        <Button variant="primary" icon="volume" onClick={() => sound.preview()} disabled={!settings.soundEnabled}>
          Preview sound
        </Button>
      )}
      {cat.id === "data" && <DataActions />}
    </div>
  );
}

export function SettingsPage() {
  const [active, setActive] = useState<CategoryDef["id"]>("appearance");
  const cat = CATEGORIES.find((c) => c.id === active)!;
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);

  const onKey = (e: React.KeyboardEvent, i: number) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    e.preventDefault();
    const n = (i + (e.key === "ArrowRight" ? 1 : -1) + CATEGORIES.length) % CATEGORIES.length;
    setActive(CATEGORIES[n].id);
    tabs.current[n]?.focus();
  };

  return (
    <div className="mx-auto max-w-4xl">
      <h1 className="display text-3xl font-bold">Settings</h1>
      <p className="mt-1 text-sm text-muted">Everything is saved automatically.</p>

      <div role="tablist" aria-label="Settings categories" className="panel my-5 flex flex-wrap gap-1 !rounded-2xl p-1.5">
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
              aria-label={c.label}
              aria-selected={on}
              aria-controls={`panel-${c.id}`}
              tabIndex={on ? 0 : -1}
              onClick={() => setActive(c.id)}
              onKeyDown={(e) => onKey(e, i)}
              className={cn(
                "flex h-11 flex-1 items-center justify-center gap-2 rounded-xl px-3 text-sm font-semibold whitespace-nowrap transition",
                on ? "bg-accent text-accent-fg" : "text-muted hover:bg-surface-2 hover:text-fg",
              )}
            >
              <Icon name={c.icon} size={18} />
              <span className="hidden md:inline">{c.label}</span>
            </button>
          );
        })}
      </div>

      <div role="tabpanel" id={`panel-${cat.id}`} aria-labelledby={`tab-${cat.id}`} key={cat.id} className="rise">
        <p className="eyebrow mb-3">{cat.summary}</p>
        <Panel cat={cat} />
      </div>
    </div>
  );
}
