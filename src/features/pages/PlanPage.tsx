import { useMemo, useState } from "react";
import { newSeed } from "@/core/rng";
import { Icon } from "@/app/icons";
import { useStore } from "@/app/store";
import { Button, Card, Chip, PageHeader, ProgressBar } from "@/app/ui";
import { generateText } from "@/modules/content";
import {
  ACTIVE_PLAN,
  currentDay,
  isDayComplete,
  isDayUnlocked,
  isTaskDone,
  planStats,
  resolveTask,
  type PlanDay,
} from "@/modules/plan";
import { weakKeys } from "@/modules/stats/aggregate";
import { TypingArena } from "../arena/TypingArena";

const TASK_LABEL = { lesson: "Lesson", revision: "Weak-key revision", practice: "Practice", test: "Final test" } as const;

export function PlanPage({ navigate }: { navigate: (to: string) => void }) {
  const { data } = useStore();
  const plan = data.plan;
  const stats = planStats(plan, ACTIVE_PLAN);
  const current = currentDay(plan, ACTIVE_PLAN);
  const weak = weakKeys(data.keyStats, 5).map((k) => k.key);
  const [open, setOpen] = useState<number>(current?.day ?? 10);

  return (
    <div>
      <PageHeader
        title={ACTIVE_PLAN.title}
        subtitle="One guided lesson set per day, with revision of your weak keys and a final test on day 10."
        actions={
          <div className="w-60">
            <div className="mb-1 flex justify-between text-xs text-muted">
              <span>
                {stats.daysDone}/{stats.daysTotal} days
              </span>
              <span>
                {stats.tasksDone}/{stats.tasksTotal} tasks
              </span>
            </div>
            <ProgressBar value={(stats.tasksDone / stats.tasksTotal) * 100} label="Plan progress" />
          </div>
        }
      />

      {!current && (
        <Card className="mb-6 flex items-center gap-4 border-ok/40 bg-ok/5">
          <Icon name="trophy" size={32} className="text-ok" />
          <div>
            <div className="font-semibold">Plan complete</div>
            <p className="text-sm text-muted">You passed the final test. Keep your streak going in practice mode.</p>
          </div>
        </Card>
      )}

      {weak.length > 0 && (
        <p className="mb-5 flex flex-wrap items-center gap-2 text-sm text-muted">
          <Icon name="target" size={16} /> Current weak keys:
          {weak.map((k) => (
            <kbd key={k} className="rounded-md border border-border bg-surface-2 px-1.5 py-0.5 font-mono text-xs text-fg">
              {k}
            </kbd>
          ))}
        </p>
      )}

      <ol className="space-y-3">
        {ACTIVE_PLAN.days.map((day) => (
          <DayCard
            key={day.day}
            day={day}
            expanded={open === day.day}
            onToggle={() => setOpen(open === day.day ? -1 : day.day)}
            navigate={navigate}
            isCurrent={current?.day === day.day}
          />
        ))}
      </ol>
    </div>
  );
}

function DayCard({
  day,
  expanded,
  onToggle,
  navigate,
  isCurrent,
}: {
  day: PlanDay;
  expanded: boolean;
  onToggle: () => void;
  navigate: (to: string) => void;
  isCurrent: boolean;
}) {
  const { data } = useStore();
  const plan = data.plan;
  const unlocked = isDayUnlocked(plan, ACTIVE_PLAN, day.day);
  const complete = isDayComplete(plan, day);
  const doneCount = day.tasks.filter((t) => isTaskDone(plan, day.day, t.id)).length;
  const weak = weakKeys(data.keyStats, 5).map((k) => k.key);
  const panelId = `day-${day.day}-panel`;
  return (
    <li>
      <Card className={`p-0 ${isCurrent ? "border-accent/60" : ""} ${!unlocked ? "opacity-75" : ""}`}>
        <button
          type="button"
          onClick={onToggle}
          aria-expanded={expanded}
          aria-controls={panelId}
          className="flex w-full items-center gap-4 rounded-2xl px-5 py-4 text-left"
        >
          <span
            className={`grid h-10 w-10 shrink-0 place-items-center rounded-full border font-semibold ${
              complete ? "border-ok/50 bg-ok/10 text-ok" : unlocked ? "border-accent/50 bg-accent/10 text-accent" : "border-border text-muted"
            }`}
          >
            {complete ? <Icon name="check" size={18} /> : unlocked ? day.day : <Icon name="lock" size={16} />}
          </span>
          <span className="min-w-0 flex-1">
            <span className="flex flex-wrap items-center gap-2">
              <span className="font-semibold">
                Day {day.day}: {day.title}
              </span>
              {day.day === 10 && (
                <Chip tone="accent">
                  <Icon name="flag" size={13} /> Final test
                </Chip>
              )}
              {isCurrent && <Chip tone="accent">Today</Chip>}
            </span>
            <span className="block truncate text-sm text-muted">{day.focus}</span>
          </span>
          <span className="hidden text-right text-xs text-muted sm:block">
            <span className="block">
              Goal {day.goal.wpm} WPM, {day.goal.accuracy}%
            </span>
            <span className="block">
              {doneCount}/{day.tasks.length} tasks
            </span>
          </span>
          <Icon name="chevronRight" size={18} className={`text-muted transition-transform ${expanded ? "rotate-90" : ""}`} />
        </button>
        {expanded && (
          <div id={panelId} className="border-t border-border px-5 py-4">
            {!unlocked && <p className="mb-3 text-sm text-muted">Complete day {day.day - 1} to unlock this day.</p>}
            <ul className="space-y-2">
              {day.tasks.map((task) => {
                const r = resolveTask(day, task, weak);
                const done = isTaskDone(plan, day.day, task.id);
                const best = plan.days[day.day]?.tasks[task.id];
                if (!r) return null;
                return (
                  <li key={task.id} className="flex flex-wrap items-center gap-3 rounded-xl border border-border bg-bg px-3 py-2.5">
                    <span className={`grid h-7 w-7 place-items-center rounded-full border ${done ? "border-ok/50 bg-ok/10 text-ok" : "border-border text-muted"}`}>
                      {done ? <Icon name="check" size={15} /> : <Icon name={task.type === "test" ? "flag" : task.type === "revision" ? "target" : "type"} size={15} />}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-medium">{r.title}</span>
                      <span className="block text-xs text-muted">
                        {TASK_LABEL[task.type]} · {r.subtitle} · goal {r.targets.wpm} WPM, {r.targets.accuracy}%
                        {best && ` · best ${best.wpm} WPM, ${best.accuracy}%`}
                      </span>
                    </span>
                    <Button
                      size="sm"
                      variant={done ? "secondary" : "primary"}
                      disabled={!unlocked}
                      icon={done ? "restart" : "play"}
                      onClick={() => navigate(`plan/${day.day}/${task.id}`)}
                    >
                      {done ? "Redo" : "Start"}
                    </Button>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
      </Card>
    </li>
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
    const weak = weakKeys(data.keyStats, 5).map((k) => k.key);
    const r = resolveTask(day, task, weak);
    return r ? { r, text: generateText({ ...r.request, seed }) } : null;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dayNum, taskId, seed]);

  if (!day || !task || !resolved) {
    return (
      <Card>
        <p>Task not found.</p>
        <Button className="mt-3" onClick={() => navigate("plan")}>
          Back to plan
        </Button>
      </Card>
    );
  }
  if (!isDayUnlocked(data.plan, ACTIVE_PLAN, dayNum)) {
    return (
      <Card className="max-w-lg">
        <div className="flex items-center gap-2 font-semibold">
          <Icon name="lock" /> Day {dayNum} is locked
        </div>
        <p className="mt-2 text-sm text-muted">Finish the previous day first.</p>
        <Button className="mt-4" onClick={() => navigate("plan")}>
          Back to plan
        </Button>
      </Card>
    );
  }
  const { r, text } = resolved;
  const isCode = r.request.kind === "code";
  const nextTask = () => day.tasks.find((t) => t.id !== taskId && !isTaskDone(data.plan, dayNum, t.id));

  return (
    <div className={typing ? "typing-active" : ""}>
      <div className="chrome mb-5">
        <button type="button" onClick={() => navigate("plan")} className="mb-3 inline-flex items-center gap-1 text-sm text-muted hover:text-fg">
          <Icon name="chevronLeft" size={16} /> 10-Day Plan
        </button>
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <div className="text-xs font-medium tracking-wide text-muted uppercase">
              Day {day.day}: {day.title}
            </div>
            <h1 className="text-2xl font-semibold tracking-tight">{r.title}</h1>
            <p className="mt-1 text-sm text-muted">{r.subtitle}</p>
          </div>
          <Chip tone="accent">
            <Icon name="target" size={14} /> {r.targets.wpm} WPM, {r.targets.accuracy}%
          </Chip>
        </div>
      </div>
      <TypingArena
        key={seed}
        text={text}
        isCode={isCode}
        targets={r.targets}
        onTypingChange={setTyping}
        onNew={() => setSeed(newSeed())}
        onComplete={(res) =>
          recordSession(res, { kind: "plan", day: dayNum, taskId, lessonId: r.lessonId }, `Day ${dayNum}: ${r.title}`, r.targets)
        }
        actions={({ outcome, repeat, restart }) => {
          const upNext = outcome?.passed ? nextTask() : undefined;
          return (
            <>
              {upNext ? (
                <Button variant="primary" icon="arrowRight" autoFocus data-keep-focus onClick={() => navigate(`plan/${dayNum}/${upNext.id}`)}>
                  Next task
                </Button>
              ) : outcome?.passed ? (
                <Button variant="primary" icon="calendar" autoFocus data-keep-focus onClick={() => navigate("plan")}>
                  Back to plan
                </Button>
              ) : (
                <Button variant="primary" icon="restart" autoFocus data-keep-focus onClick={restart}>
                  Try again
                </Button>
              )}
              <Button icon="restart" onClick={repeat}>
                Repeat same text
              </Button>
              {(upNext || !outcome?.passed) && (
                <Button variant="ghost" onClick={() => navigate("plan")}>
                  Back to plan
                </Button>
              )}
            </>
          );
        }}
      />
    </div>
  );
}
