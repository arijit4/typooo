import { useMemo, useState } from "react";
import { newSeed } from "@/core/rng";
import { Icon, type IconName } from "@/app/icons";
import { useStore } from "@/app/store";
import { Button, Card, Chip } from "@/app/ui";
import { generateText } from "@/modules/content";
import {
  ACTIVE_PLAN,
  currentDay,
  isDayComplete,
  isDayUnlocked,
  isTaskDone,
  isTaskUnlocked,
  planStats,
  resolveTask,
  type PlanDay,
  type PlanTask,
} from "@/modules/plan";
import { cn } from "@/utils/cn";
import { TypingArena } from "../arena/TypingArena";

const TASK_META: Record<PlanTask["type"], { label: string; icon: IconName }> = {
  warmup: { label: "Warm-up", icon: "bolt" },
  practice: { label: "Practice", icon: "type" },
  test: { label: "Test", icon: "flag" },
};

const PHASES = [...new Set(ACTIVE_PLAN.days.map((d) => d.phase))];

function keyCaps(keys: string): string[] {
  if (/^[A-Z]+$/.test(keys)) return ["Shift"];
  return [...keys].map((k) => k.toUpperCase());
}

function NewKeys({ keys }: { keys: string }) {
  if (!keys) return null;
  return (
    <div className="flex flex-wrap items-center gap-1.5" aria-label="New keys">
      {keyCaps(keys).map((k) => (
        <kbd key={k} className="kbd text-sm">
          {k}
        </kbd>
      ))}
    </div>
  );
}

function Ring({ value, label }: { value: number; label: string }) {
  const r = 52;
  const c = 2 * Math.PI * r;
  return (
    <div role="progressbar" aria-label="Course progress" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(value)} className="relative h-32 w-32 shrink-0">
      <svg viewBox="0 0 128 128" className="h-full w-full -rotate-90" aria-hidden="true">
        <circle cx="64" cy="64" r={r} fill="none" stroke="var(--surface-2)" strokeWidth="12" />
        {value > 0 && <circle cx="64" cy="64" r={r} fill="none" stroke="var(--accent)" strokeWidth="12" strokeLinecap="round" strokeDasharray={`${(value / 100) * c} ${c}`} />}
      </svg>
      <div className="absolute inset-0 grid place-content-center text-center">
        <span className="display text-2xl font-bold tabular-nums">{Math.round(value)}%</span>
        <span className="text-xs text-muted">{label}</span>
      </div>
    </div>
  );
}

export function PlanPage({ navigate }: { navigate: (to: string) => void }) {
  const { data } = useStore();
  const plan = data.plan;
  const stats = planStats(plan, ACTIVE_PLAN);
  const current = currentDay(plan, ACTIVE_PLAN);
  const [selected, setSelected] = useState<number>(current?.day ?? ACTIVE_PLAN.days.length);
  const day = ACTIVE_PLAN.days.find((d) => d.day === selected) ?? ACTIVE_PLAN.days[0];
  const nextTask = current?.tasks.find((t) => !isTaskDone(plan, current.day, t.id));

  return (
    <div className="space-y-6">
      <section className="panel relative overflow-hidden p-6 sm:p-9">
        <div className="flex flex-wrap items-center justify-between gap-6">
          <div className="min-w-0 max-w-xl">
            <div className="eyebrow">{ACTIVE_PLAN.title}</div>
            {current && nextTask ? (
              <>
                <h1 className="display mt-2 text-3xl font-bold sm:text-4xl">
                  Day {current.day}: {current.title}
                </h1>
                <p className="mt-2 text-muted">{current.focus}</p>
                <div className="mt-4">
                  <NewKeys keys={current.newKeys} />
                </div>
                <div className="mt-6 flex flex-wrap items-center gap-3">
                  <Button variant="primary" icon="play" className="!h-12 !px-6 !text-base" onClick={() => navigate(`plan/${current.day}/${nextTask.id}`)}>
                    {stats.tasksDone ? "Continue" : "Start the course"}
                  </Button>
                  <span className="text-sm text-muted">Up next: {nextTask.title}</span>
                </div>
              </>
            ) : (
              <>
                <h1 className="display mt-2 flex items-center gap-3 text-3xl font-bold sm:text-4xl">
                  <Icon name="trophy" size={34} className="text-ok" /> Course complete
                </h1>
                <p className="mt-2 text-muted">You passed the final test. Keep your streak going in practice mode.</p>
              </>
            )}
          </div>
          <Ring value={(stats.tasksDone / stats.tasksTotal) * 100} label={`${stats.daysDone}/${stats.daysTotal} days`} />
        </div>
      </section>

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <nav aria-label="Course days" className="space-y-5">
          {PHASES.map((phase) => (
            <div key={phase}>
              <h2 className="eyebrow mb-2 !text-muted">{phase}</h2>
              <ol className="grid grid-cols-4 gap-2 sm:grid-cols-6 lg:grid-cols-4 xl:grid-cols-6">
                {ACTIVE_PLAN.days
                  .filter((d) => d.phase === phase)
                  .map((d) => (
                    <li key={d.day}>
                      <DayTile day={d} selected={d.day === selected} current={d.day === current?.day} onSelect={() => setSelected(d.day)} />
                    </li>
                  ))}
              </ol>
            </div>
          ))}
        </nav>
        <DayDetail key={day.day} day={day} navigate={navigate} />
      </div>
    </div>
  );
}

function DayTile({ day, selected, current, onSelect }: { day: PlanDay; selected: boolean; current: boolean; onSelect: () => void }) {
  const { data } = useStore();
  const complete = isDayComplete(data.plan, day);
  const unlocked = isDayUnlocked(data.plan, ACTIVE_PLAN, day.day);
  const done = day.tasks.filter((t) => isTaskDone(data.plan, day.day, t.id)).length;
  return (
    <button
      type="button"
      aria-pressed={selected}
      aria-label={`Day ${day.day}: ${day.title}${complete ? ", complete" : unlocked ? "" : ", locked"}`}
      title={day.title}
      onClick={onSelect}
      className={cn(
        "keycap flex h-16 w-full flex-col items-center justify-center gap-0.5 rounded-2xl border",
        complete ? "border-ok/50 bg-ok/10 text-ok" : current ? "keycap-accent border-accent bg-accent text-accent-fg" : "border-border bg-surface",
        !unlocked && "text-muted opacity-60",
        selected && "ring-2 ring-fg ring-offset-2 ring-offset-bg",
      )}
    >
      <span className="display text-xl font-bold">{day.day}</span>
      {complete ? <Icon name="check" size={15} /> : !unlocked ? <Icon name="lock" size={13} /> : <span className="text-[0.7rem] tabular-nums">{done}/{day.tasks.length}</span>}
    </button>
  );
}

function DayDetail({ day, navigate }: { day: PlanDay; navigate: (to: string) => void }) {
  const { data } = useStore();
  const plan = data.plan;
  const unlocked = isDayUnlocked(plan, ACTIVE_PLAN, day.day);
  return (
    <Card className="rise lg:sticky lg:top-4">
      <div className="eyebrow">Day {day.day}</div>
      <h2 className="display mt-1 text-2xl font-bold">{day.title}</h2>
      <p className="mt-1 text-sm text-muted">{day.focus}</p>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <NewKeys keys={day.newKeys} />
        <Chip tone="accent">
          <Icon name="target" size={13} /> {day.goal.wpm} WPM, {day.goal.accuracy}%
        </Chip>
      </div>
      {!unlocked && <p className="mt-4 text-sm text-muted">Complete day {day.day - 1} to unlock this day.</p>}
      <ol className="mt-5 space-y-2">
        {day.tasks.map((task, i) => {
          const r = resolveTask(ACTIVE_PLAN, day, task, data.keyStats);
          const done = isTaskDone(plan, day.day, task.id);
          const open = isTaskUnlocked(plan, ACTIVE_PLAN, day, task.id);
          const best = plan.days[day.day]?.tasks[task.id];
          const meta = TASK_META[task.type];
          return (
            <li key={task.id} className={cn("flex items-center gap-3 rounded-2xl border border-border bg-bg px-3 py-2.5", !open && "opacity-55")}>
              <span className={cn("grid h-9 w-9 shrink-0 place-items-center rounded-xl border", done ? "border-ok/50 bg-ok/10 text-ok" : "border-border bg-surface text-muted")}>
                <Icon name={done ? "check" : open ? meta.icon : "lock"} size={16} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-semibold">
                  {i + 1}. {r.title}
                </span>
                <span className="block text-xs text-muted">
                  {task.type === "warmup" ? r.subtitle : `${meta.label} · ${r.targets.wpm} WPM, ${r.targets.accuracy}%`}
                  {best && ` · best ${best.wpm} WPM`}
                </span>
              </span>
              <Button size="sm" variant={done || !open ? "secondary" : "primary"} disabled={!open} icon={done ? "restart" : "play"} onClick={() => navigate(`plan/${day.day}/${task.id}`)}>
                {done ? "Redo" : "Start"}
              </Button>
            </li>
          );
        })}
      </ol>
    </Card>
  );
}

export function TaskPage({ day: dayNum, taskId, navigate }: { day: number; taskId: string; navigate: (to: string) => void }) {
  const { data, recordSession } = useStore();
  const [seed, setSeed] = useState(newSeed);
  const [typing, setTyping] = useState(false);
  const day = ACTIVE_PLAN.days.find((d) => d.day === dayNum);
  const task = day?.tasks.find((t) => t.id === taskId);

  // resolve once per attempt so text does not change when stats update at the end of a run
  const resolved = useMemo(() => {
    if (!day || !task) return null;
    const r = resolveTask(ACTIVE_PLAN, day, task, data.keyStats);
    return { r, text: generateText({ ...r.request, seed }) };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dayNum, taskId, seed]);

  if (!day || !task || !resolved) {
    return (
      <Card>
        <p>Task not found.</p>
        <Button className="mt-3" onClick={() => navigate("plan")}>
          Back to course
        </Button>
      </Card>
    );
  }
  if (!isTaskUnlocked(data.plan, ACTIVE_PLAN, day, taskId)) {
    return (
      <Card className="max-w-lg">
        <div className="flex items-center gap-2 font-semibold">
          <Icon name="lock" /> This task is locked
        </div>
        <p className="mt-2 text-sm text-muted">Finish the earlier tasks first.</p>
        <Button className="mt-4" onClick={() => navigate("plan")}>
          Back to course
        </Button>
      </Card>
    );
  }
  const { r, text } = resolved;
  const isCode = r.request.kind === "code";
  const nextTask = () => day.tasks.find((t) => t.id !== taskId && !isTaskDone(data.plan, dayNum, t.id));

  return (
    <div className={typing ? "typing-active" : ""}>
      <div className="chrome mb-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button type="button" onClick={() => navigate("plan")} className="inline-flex items-center gap-1 text-sm text-muted hover:text-fg">
            <Icon name="chevronLeft" size={16} /> Course
          </button>
          <ol className="flex items-center gap-1.5" aria-label={`Day ${dayNum} steps`}>
            {day.tasks.map((t) => (
              <li
                key={t.id}
                aria-label={`${t.title}${isTaskDone(data.plan, dayNum, t.id) ? ", done" : ""}`}
                aria-current={t.id === taskId ? "step" : undefined}
                className={cn("h-2 rounded-full transition-all", t.id === taskId ? "w-8 bg-accent" : isTaskDone(data.plan, dayNum, t.id) ? "w-4 bg-ok" : "w-4 bg-border")}
              />
            ))}
          </ol>
        </div>
        <div className="mt-3 flex flex-wrap items-end justify-between gap-3">
          <div>
            <div className="eyebrow">
              Day {day.day}: {day.title}
            </div>
            <h1 className="display mt-1 text-2xl font-bold">{r.title}</h1>
            <p className="mt-1 text-sm text-muted">{r.subtitle}</p>
          </div>
          {task.type !== "warmup" && <NewKeys keys={day.newKeys} />}
        </div>
      </div>
      <TypingArena
        key={seed}
        text={text}
        isCode={isCode}
        targets={r.targets}
        timeLimitSeconds={r.timeLimitSeconds}
        onExtend={r.timeLimitSeconds ? () => generateText({ ...r.request, seed: newSeed() }) : undefined}
        onTypingChange={setTyping}
        onNew={() => setSeed(newSeed())}
        onComplete={(res) => recordSession(res, { kind: "plan", day: dayNum, taskId }, `Day ${dayNum}: ${r.title}`, r.targets)}
        actions={({ outcome, repeat, restart }) => {
          const upNext = outcome?.passed ? nextTask() : undefined;
          const tomorrow = outcome?.passed && !upNext && dayNum < ACTIVE_PLAN.days.length ? ACTIVE_PLAN.days[dayNum] : undefined;
          return (
            <>
              {upNext ? (
                <Button variant="primary" icon="arrowRight" autoFocus data-keep-focus onClick={() => navigate(`plan/${dayNum}/${upNext.id}`)}>
                  Next task
                </Button>
              ) : tomorrow ? (
                <Button variant="primary" icon="arrowRight" autoFocus data-keep-focus onClick={() => navigate(`plan/${tomorrow.day}/${tomorrow.tasks[0].id}`)}>
                  Start day {tomorrow.day}
                </Button>
              ) : outcome?.passed ? (
                <Button variant="primary" icon="calendar" autoFocus data-keep-focus onClick={() => navigate("plan")}>
                  Back to course
                </Button>
              ) : (
                <Button variant="primary" icon="restart" autoFocus data-keep-focus onClick={restart}>
                  Try again
                </Button>
              )}
              <Button icon="restart" onClick={repeat}>
                Repeat same text
              </Button>
              {(upNext || tomorrow || !outcome?.passed) && (
                <Button variant="ghost" onClick={() => navigate("plan")}>
                  Back to course
                </Button>
              )}
            </>
          );
        }}
      />
    </div>
  );
}
