import { useEffect, type ReactNode } from "react";
import { cn } from "@/utils/cn";
import { AboutPage } from "@/features/pages/AboutPage";
import { PlanPage, TaskPage } from "@/features/pages/PlanPage";
import { PracticePage } from "@/features/pages/PracticePage";
import { ProgressPage } from "@/modules/stats/ProgressPage";
import { SettingsPage } from "@/modules/settings/SettingsPage";
import { resolveTheme } from "@/modules/themes";
import { Icon, Logo, type IconName } from "./icons";
import { useRoute } from "./router";
import { useStore } from "./store";

const NAV: { id: string; label: string; icon: IconName }[] = [
  { id: "practice", label: "Practice", icon: "keyboard" },
  { id: "plan", label: "Course", icon: "calendar" },
  { id: "progress", label: "Progress", icon: "chart" },
  { id: "settings", label: "Settings", icon: "settings" },
  { id: "about", label: "About", icon: "info" },
];

function HeaderButton({ label, onClick, pressed, children }: { label: string; onClick: () => void; pressed?: boolean; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      aria-pressed={pressed}
      onClick={onClick}
      className="grid h-9 w-9 place-items-center rounded-xl border border-transparent text-muted transition hover:bg-surface-2 hover:text-fg"
    >
      {children}
    </button>
  );
}

export function Shell() {
  const { path, navigate } = useRoute();
  const { settings, updateSettings, streak, today, data } = useStore();
  // "levels" was folded into the course; keep old links working
  const section = path[0] === "levels" ? "plan" : (path[0] ?? "practice");
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [path.join("/")]);

  const goalSec = settings.dailyGoalMinutes * 60;
  const todaySec = data.activity[today]?.seconds ?? 0;
  const pct = Math.min(100, (todaySec / goalSec) * 100);
  const prefersDark = window.matchMedia?.("(prefers-color-scheme: dark)").matches ?? false;
  const isDark = resolveTheme(settings.theme, prefersDark).mode === "dark";

  let page: ReactNode;
  switch (section) {
    case "about":
      page = <AboutPage />;
      break;
    case "plan":
      page = path[0] === "plan" && path[1] && path[2] ? <TaskPage key={`${path[1]}-${path[2]}`} day={Number(path[1])} taskId={path[2]} navigate={navigate} /> : <PlanPage navigate={navigate} />;
      break;
    case "progress":
      page = <ProgressPage />;
      break;
    case "settings":
      page = <SettingsPage />;
      break;
    default:
      page = <PracticePage />;
  }

  return (
    <div className={cn("flex", section === "practice" ? "h-dvh overflow-hidden" : "min-h-full")}>
      <a
        href="#main"
        onClick={(e) => {
          e.preventDefault();
          document.getElementById("main")?.focus();
        }}
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-accent focus:px-3 focus:py-2 focus:text-accent-fg"
      >
        Skip to content
      </a>
      <aside className="sticky top-0 flex h-dvh w-16 shrink-0 flex-col border-r border-border bg-surface px-2 py-4 lg:w-56 lg:px-3">
        <a href="#/practice" className="display mb-6 flex items-center justify-center gap-2.5 text-lg font-bold lg:justify-start lg:px-2" aria-label="typooo home">
          <Logo />
          <span className="hidden lg:inline">typooo</span>
        </a>
        <nav aria-label="Main" className="flex flex-col gap-1.5">
          {NAV.map((n) => {
            const on = section === n.id;
            return (
              <a
                key={n.id}
                href={`#/${n.id}`}
                title={n.label}
                aria-label={n.label}
                aria-current={on ? "page" : undefined}
                className={cn(
                  "flex h-11 items-center justify-center gap-3 rounded-xl text-sm font-semibold transition lg:justify-start lg:px-3",
                  on ? "bg-accent text-accent-fg" : "text-muted hover:bg-surface-2 hover:text-fg",
                )}
              >
                <Icon name={n.icon} size={20} />
                <span className="hidden lg:inline">{n.label}</span>
              </a>
            );
          })}
        </nav>
        <a
          href="https://github.com/arijit4/typooo"
          target="_blank"
          rel="noreferrer"
          aria-label="Star typooo on GitHub"
          title="Star typooo on GitHub"
          className="mt-auto flex h-11 items-center justify-center gap-3 rounded-xl border border-border text-sm font-medium text-muted transition hover:bg-surface-2 hover:text-fg lg:justify-start lg:px-3"
        >
          <Icon name="star" size={18} />
          <span className="hidden lg:inline">Star on GitHub</span>
        </a>
      </aside>
      <div className="flex min-w-0 flex-1 flex-col">
      <header className="px-3 pt-3 sm:px-6">
        <div className="mx-auto flex max-w-6xl items-center justify-end gap-1">
            <a
              href="#/progress"
              className="mr-1 flex items-center gap-2 rounded-xl border border-border bg-surface px-3 py-1.5 text-sm"
              title={`Daily goal: ${Math.floor(todaySec / 60)} of ${settings.dailyGoalMinutes} min. Best streak ${streak.best}.`}
              aria-label={`Streak ${streak.current} days. Today ${Math.floor(todaySec / 60)} of ${settings.dailyGoalMinutes} minutes.`}
            >
              <Icon name="flame" size={18} className={streak.current > 0 ? "text-accent" : "text-muted"} />
              <span className="font-semibold tabular-nums">{streak.current}</span>
              <span className="hidden h-1.5 w-12 overflow-hidden rounded-full bg-surface-2 sm:block" aria-hidden="true">
                <span className="block h-full rounded-full bg-accent" style={{ width: `${pct}%` }} />
              </span>
            </a>
            <HeaderButton
              label={settings.soundEnabled ? "Mute key sounds" : "Unmute key sounds"}
              pressed={settings.soundEnabled}
              onClick={() => updateSettings({ soundEnabled: !settings.soundEnabled })}
            >
              <Icon name={settings.soundEnabled ? "volume" : "volumeOff"} />
            </HeaderButton>
            <HeaderButton label={isDark ? "Switch to light theme" : "Switch to dark theme"} onClick={() => updateSettings({ theme: isDark ? "light" : "dark" })}>
              <Icon name={isDark ? "sun" : "moon"} />
            </HeaderButton>
        </div>
      </header>
      <main
        id="main"
        tabIndex={-1}
        className={cn(
          "mx-auto w-full max-w-6xl flex-1 px-4 outline-none sm:px-6",
          section === "practice" ? "min-h-0 overflow-y-auto py-2 sm:py-3" : "py-6 sm:py-8",
        )}
      >
        <div key={section + (path[1] ?? "")} className={section === "practice" ? "rise h-full" : "rise"}>
          {page}
        </div>
      </main>
      </div>
    </div>
  );
}
