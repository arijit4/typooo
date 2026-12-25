import { useMemo, useState } from "react";
import { newSeed } from "@/core/rng";
import type { SessionResult } from "@/core/types";
import { Icon } from "@/app/icons";
import { useStore } from "@/app/store";
import { Button, Card, Chip, PageHeader, ProgressBar } from "@/app/ui";
import { generateText } from "@/modules/content";
import {
  findLesson,
  isLessonUnlocked,
  LEVELS,
  levelStatus,
  nextLessonId,
  overallProgress,
} from "@/modules/lessons";
import { TypingArena } from "../arena/TypingArena";

export function LevelsPage({ navigate }: { navigate: (to: string) => void }) {
  const { data } = useStore();
  const prog = data.levels;
  const overall = overallProgress(prog);
  return (
    <div>
      <PageHeader
        title="Levels"
        subtitle="Pass each lesson's WPM and accuracy targets to unlock the next one."
        actions={
          <div className="w-56">
            <div className="mb-1 flex justify-between text-xs text-muted">
              <span>Overall</span>
              <span>
                {overall.done}/{overall.total} lessons
              </span>
            </div>
            <ProgressBar value={(overall.done / overall.total) * 100} label="Overall lesson progress" />
          </div>
        }
      />
      <div className="grid gap-5 lg:grid-cols-2">
        {LEVELS.map((level, li) => {
          const status = levelStatus(prog, level);
          const done = level.lessons.filter((l) => prog.lessons[l.id]?.passed).length;
          return (
            <Card key={level.id} className={status === "locked" ? "opacity-80" : ""}>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="text-xs font-medium tracking-wide text-muted uppercase">Level {li + 1}</div>
                  <h2 className="mt-0.5 text-lg font-semibold">{level.title}</h2>
                  <p className="mt-1 text-sm text-muted">{level.summary}</p>
                </div>
                {status === "complete" ? (
                  <Chip tone="ok">
                    <Icon name="check" size={14} /> Complete
                  </Chip>
                ) : status === "locked" ? (
                  <Chip>
                    <Icon name="lock" size={14} /> Locked
                  </Chip>
                ) : (
                  <Chip tone="accent">
                    {done}/{level.lessons.length}
                  </Chip>
                )}
              </div>
              <ul className="mt-4 space-y-2">
                {level.lessons.map((lesson, i) => {
                  const unlocked = isLessonUnlocked(prog, lesson.id);
                  const p = prog.lessons[lesson.id];
                  return (
                    <li key={lesson.id}>
                      <button
                        type="button"
                        disabled={!unlocked}
                        onClick={() => navigate(`levels/${lesson.id}`)}
                        className="flex w-full items-center gap-3 rounded-xl border border-border bg-bg px-3 py-2.5 text-left transition enabled:hover:border-accent disabled:opacity-60"
                        aria-label={`${lesson.title}${unlocked ? "" : ", locked"}${p?.passed ? ", passed" : ""}`}
                      >
                        <span
                          className={`grid h-8 w-8 shrink-0 place-items-center rounded-full border text-sm font-semibold ${
                            p?.passed ? "border-ok/50 bg-ok/10 text-ok" : unlocked ? "border-accent/50 bg-accent/10 text-accent" : "border-border text-muted"
                          }`}
                        >
                          {p?.passed ? <Icon name="check" size={16} /> : unlocked ? i + 1 : <Icon name="lock" size={15} />}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-medium">{lesson.title}</span>
                          <span className="block text-xs text-muted">
                            Goal {lesson.targets.wpm} WPM, {lesson.targets.accuracy}%
                            {p && p.attempts > 0 && ` · best ${p.bestWpm} WPM, ${p.bestAccuracy}%`}
                          </span>
                        </span>
                        {unlocked && <Icon name="chevronRight" size={18} className="text-muted" />}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </Card>
          );
        })}
      </div>
    </div>
  );
}

export function LessonPage({ lessonId, navigate }: { lessonId: string; navigate: (to: string) => void }) {
  const { data, recordSession } = useStore();
  const found = findLesson(lessonId);
  const [seed, setSeed] = useState(newSeed);
  const [typing, setTyping] = useState(false);
  const text = useMemo(() => (found ? generateText({ ...found.lesson.text, seed }) : ""), [found, seed]);

  if (!found) {
    return (
      <Card>
        <p>Lesson not found.</p>
        <Button className="mt-3" onClick={() => navigate("levels")}>
          Back to levels
        </Button>
      </Card>
    );
  }
  const { lesson, level } = found;
  if (!isLessonUnlocked(data.levels, lessonId)) {
    return (
      <Card className="max-w-lg">
        <div className="flex items-center gap-2 font-semibold">
          <Icon name="lock" /> This lesson is locked
        </div>
        <p className="mt-2 text-sm text-muted">Pass the previous lesson to unlock it.</p>
        <Button className="mt-4" onClick={() => navigate("levels")}>
          Back to levels
        </Button>
      </Card>
    );
  }
  const p = data.levels.lessons[lessonId];
  const isCode = lesson.text.kind === "code";

  return (
    <div className={typing ? "typing-active" : ""}>
      <div className="chrome mb-5">
        <button type="button" onClick={() => navigate("levels")} className="mb-3 inline-flex items-center gap-1 text-sm text-muted hover:text-fg">
          <Icon name="chevronLeft" size={16} /> Levels
        </button>
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <div className="text-xs font-medium tracking-wide text-muted uppercase">{level.title}</div>
            <h1 className="text-2xl font-semibold tracking-tight">{lesson.title}</h1>
            <p className="mt-1 text-sm text-muted">{lesson.description}</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {lesson.keys && <Chip>Keys: {lesson.keys}</Chip>}
            <Chip tone="accent">
              <Icon name="target" size={14} /> {lesson.targets.wpm} WPM, {lesson.targets.accuracy}%
            </Chip>
            {p?.passed && (
              <Chip tone="ok">
                <Icon name="check" size={14} /> Passed
              </Chip>
            )}
          </div>
        </div>
      </div>
      <TypingArena
        key={seed}
        text={text}
        isCode={isCode}
        targets={lesson.targets}
        onTypingChange={setTyping}
        onNew={() => setSeed(newSeed())}
        onComplete={(r: SessionResult) => recordSession(r, { kind: "lesson", lessonId }, lesson.title)}
        actions={({ outcome, repeat, restart }) => {
          const next = nextLessonId(lessonId);
          return (
            <>
              {outcome?.passed && next ? (
                <Button variant="primary" icon="arrowRight" autoFocus data-keep-focus onClick={() => navigate(`levels/${next}`)}>
                  Next lesson
                </Button>
              ) : (
                <Button variant="primary" icon="restart" autoFocus data-keep-focus onClick={restart}>
                  {outcome?.passed ? "Practice again" : "Try again"}
                </Button>
              )}
              <Button icon="restart" onClick={repeat}>
                Repeat same text
              </Button>
              {outcome?.passed && next && (
                <Button variant="ghost" onClick={restart}>
                  Practice again
                </Button>
              )}
              <Button variant="ghost" onClick={() => navigate("levels")}>
                All levels
              </Button>
            </>
          );
        }}
      />
    </div>
  );
}
