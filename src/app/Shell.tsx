import { useEffect, useState, type ReactNode } from "react";
import { cn } from "@/utils/cn";
import { AboutPage } from "@/features/pages/AboutPage";
import { LessonPage, LevelsPage } from "@/features/pages/LevelsPage";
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
  { id: "plan", label: "10-Day Plan", icon: "calendar" },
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
  const section = path[0] ?? "practice";
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [path.join("/")]);
  useEffect(() => setDrawerOpen(false), [path.join("/")]);
  useEffect(() => {
    if (!drawerOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.stopPropagation();
        setDrawerOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown, true);
    return () => window.removeEventListener("keydown", onKeyDown, true);
  }, [drawerOpen]);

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
    case "levels":
      page = path[1] ? <LessonPage key={path[1]} lessonId={path[1]} navigate={navigate} /> : <LevelsPage navigate={navigate} />;
      break;
    case "plan":
      page = path[1] && path[2] ? <TaskPage key={`${path[1]}-${path[2]}`} day={Number(path[1])} taskId={path[2]} navigate={navigate} /> : <PlanPage navigate={navigate} />;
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
    <div className={section === "practice" ? "flex h-dvh flex-col overflow-hidden" : "flex min-h-full flex-col"}>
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
      <header className="border-b border-border bg-surface/80 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center gap-2 px-4 py-2 sm:gap-4 sm:px-6">
          <button
            type="button"
            aria-label={drawerOpen ? "Close navigation" : "Open navigation"}
            aria-expanded={drawerOpen}
            aria-controls="navigation-drawer"
            onClick={() => setDrawerOpen((open) => !open)}
            className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-transparent text-muted transition hover:bg-surface-2 hover:text-fg"
          >
            <Icon name={drawerOpen ? "x" : "menu"} />
          </button>
          <a href="#/practice" className="flex items-center gap-2.5 font-semibold tracking-tight" aria-label="typooo home">
            <Logo />
            <span>typooo</span>
          </a>
          <div className="ml-auto flex items-center gap-1">
            <a
              href="https://github.com/arijit4/typooo"
              target="_blank"
              rel="noreferrer"
              aria-label="Star typooo on GitHub"
              title="Star typooo on GitHub"
              className="flex h-9 items-center gap-2 rounded-xl border border-border bg-surface px-2.5 text-sm font-medium text-muted transition hover:bg-surface-2 hover:text-fg sm:px-3"
            >
              <Icon name="star" size={17} />
              <span className="hidden md:inline">Star on GitHub</span>
            </a>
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
        </div>
      </header>
      {drawerOpen && (
        <>
          <button
            type="button"
            aria-label="Close navigation"
            onClick={() => setDrawerOpen(false)}
            className="fixed inset-0 z-40 cursor-default bg-black/40"
          />
          <aside
            id="navigation-drawer"
            aria-label="Navigation drawer"
            className="fixed inset-y-0 left-0 z-50 flex w-72 max-w-[85vw] flex-col border-r border-border bg-surface p-4 shadow-2xl"
          >
            <div className="mb-5 flex items-center gap-2.5 px-2 font-semibold">
              <Logo />
              <span>typooo</span>
            </div>
            <nav aria-label="Main" className="flex flex-col gap-1">
              {NAV.map((n) => {
                const on = section === n.id;
                return (
                  <a
                    key={n.id}
                    href={`#/${n.id}`}
                    aria-current={on ? "page" : undefined}
                    onClick={() => setDrawerOpen(false)}
                    className={cn(
                      "flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition",
                      on ? "bg-accent/12 text-accent" : "text-muted hover:bg-surface-2 hover:text-fg",
                    )}
                  >
                    <Icon name={n.icon} size={20} />
                    {n.label}
                  </a>
                );
              })}
            </nav>
          </aside>
        </>
      )}
      <main
        id="main"
        tabIndex={-1}
        className={cn(
          "mx-auto w-full max-w-6xl flex-1 px-4 outline-none sm:px-6",
          section === "practice" ? "min-h-0 overflow-y-auto py-3 sm:py-4" : "py-6 sm:py-8",
        )}
      >
        <div key={section + (path[1] ?? "")} className={section === "practice" ? "rise h-full" : "rise"}>
          {page}
        </div>
      </main>
    </div>
  );
}
