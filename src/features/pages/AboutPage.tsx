import { Icon, type IconName } from "@/app/icons";
import { Card } from "@/app/ui";
import { ACTIVE_PLAN } from "@/modules/plan";

const HOME_ROW = ["A", "S", "D", "F", "J", "K", "L", ";"];

const PHASES = [...new Set(ACTIVE_PLAN.days.map((d) => d.phase))].map((name) => {
  const days = ACTIVE_PLAN.days.filter((d) => d.phase === name);
  return { name, from: days[0].day, to: days[days.length - 1].day };
});

const PRINCIPLES: { icon: IconName; title: string; body: string }[] = [
  { icon: "target", title: "Accuracy before speed", body: "Clean keystrokes build the habit. Speed follows once your fingers stop guessing." },
  { icon: "layers", title: "A few keys at a time", body: "Each day adds a little to what you know, and lessons never ask for a key you have not met." },
  { icon: "bolt", title: "Work on what is weak", body: "A two-minute warm-up goes back to the keys you miss or hesitate on." },
];

const SHORTCUTS: { keys: string[]; action: string }[] = [
  { keys: ["Esc"], action: "Get a new text" },
  { keys: ["Tab"], action: "Fill indentation in code" },
  { keys: ["Ctrl", "Shift", "P"], action: "Finish an infinite test" },
];

export function AboutPage() {
  return (
    <div className="space-y-6">
      <section className="panel px-6 py-10 text-center sm:px-10 sm:py-14">
        <h1 className="display text-5xl font-bold sm:text-6xl">typooo</h1>
        <p className="mt-3 text-muted">Eyes up, fingers home.</p>
        <div className="mt-7 flex flex-wrap justify-center gap-1.5 sm:gap-2" aria-hidden="true">
          {HOME_ROW.map((k) => (
            <kbd key={k} className={`kbd h-10 w-10 text-base ${k === "F" || k === "J" ? "!border-accent !bg-accent !text-accent-fg" : ""} ${k === "J" ? "ml-4" : ""}`}>
              {k}
            </kbd>
          ))}
        </div>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <a href="#/plan" className="keycap keycap-accent inline-flex h-11 items-center gap-2 rounded-xl bg-accent px-5 text-sm font-semibold text-accent-fg hover:brightness-110">
            <Icon name="play" size={17} /> Open the course
          </a>
          <a href="#/practice" className="keycap inline-flex h-11 items-center gap-2 rounded-xl border border-border bg-surface px-5 text-sm font-semibold hover:bg-surface-2">
            <Icon name="keyboard" size={17} /> Just practise
          </a>
        </div>
      </section>

      <ul className="grid gap-4 md:grid-cols-3">
        {PRINCIPLES.map((p) => (
          <li key={p.title} className="panel p-6">
            <span className="grid h-11 w-11 place-items-center rounded-xl bg-accent/12 text-accent">
              <Icon name={p.icon} size={22} />
            </span>
            <h2 className="mt-4 font-semibold">{p.title}</h2>
            <p className="mt-1.5 text-sm leading-relaxed text-muted">{p.body}</p>
          </li>
        ))}
      </ul>

      <Card>
        <h2 className="display text-xl font-bold">The {ACTIVE_PLAN.days.length}-day path</h2>
        <ol className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {PHASES.map((p) => (
            <li key={p.name} className="border-t-4 border-accent pt-3">
              <div className="eyebrow">
                Days {p.from}&ndash;{p.to}
              </div>
              <div className="mt-1 font-semibold">{p.name}</div>
            </li>
          ))}
        </ol>
      </Card>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <h2 className="display text-xl font-bold">Shortcuts</h2>
          <dl className="mt-3 divide-y divide-border">
            {SHORTCUTS.map((s) => (
              <div key={s.action} className="flex items-center justify-between gap-3 py-3">
                <dt className="text-sm text-muted">{s.action}</dt>
                <dd className="flex gap-1 text-xs">
                  {s.keys.map((k) => (
                    <kbd key={k} className="kbd">
                      {k}
                    </kbd>
                  ))}
                </dd>
              </div>
            ))}
          </dl>
        </Card>
        <Card className="flex flex-col">
          <h2 className="display text-xl font-bold">Your data stays yours</h2>
          <p className="mt-3 text-sm leading-relaxed text-muted">
            Your typing, settings, progress, streaks, and statistics stay in this browser on this device; typooo does not send them
            anywhere. A backup leaves your device only if you choose to export and share it.
          </p>
          <div className="mt-auto flex flex-wrap gap-x-5 gap-y-2 pt-5 text-sm font-semibold text-accent">
            <a href="#/settings" className="inline-flex items-center gap-1.5 hover:underline">
              <Icon name="database" size={16} /> Back up or reset
            </a>
            <a href="https://github.com/arijit4/typooo" target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 hover:underline">
              <Icon name="code" size={16} /> Source on GitHub
            </a>
          </div>
        </Card>
      </div>
    </div>
  );
}
