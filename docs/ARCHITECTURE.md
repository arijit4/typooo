# Typewise - architecture proposal

## Principles

* **Every feature is a module** under `src/modules/<name>`. A module owns its data, pure logic and (if needed) UI. Modules talk to each other only through their `index.ts`.
* **The typing engine is UI independent** (`modules/engine`). It receives a target string and key events, and returns state and metrics. It never touches React, the DOM, audio or storage. It takes timestamps as arguments, so it is deterministic and testable.
* **Content is data.** Levels, plan days, themes, sound packs, keyboard layouts and code snippet packs live in `data/` folders and are auto-registered with `import.meta.glob`. Adding a file adds a feature; no core code changes.
* **Storage sits behind an async interface** (`core/storage/StorageAdapter`). The shipped implementation is `localStorage`; a REST/IndexedDB adapter can replace it in `core/storage/index.ts`.

## Folder structure

```
src/
  core/                    shared kernel (no React)
    types.ts               data models shared across modules
    date.ts rng.ts         date keys, seeded random
    storage/               StorageAdapter, LocalStorage, Memory, backup (export/import)
  modules/
    engine/                TypingSession, metrics            (+ tests)
    content/               word/sentence/paragraph lists, code packs (data/code/*), text generator
    lessons/               level definitions (data/*), unlock logic (+ tests)
    plan/                  10-day plan (data/*), task resolution, day unlock logic (+ tests)
    streak/                activity log, streak math (+ tests), calendar UI
    sound/                 packs (data/*), synth renderer, low-latency WebAudio player
    fingerGuide/           layouts (data/*), finger map, Keyboard, Hands, FingerGuide
    themes/                themes (data/*), fonts, apply-to-DOM
    settings/              defaults, categorized schema, settings UI
    stats/                 aggregation, weak keys, charts, heatmap, progress page
  app/                     store (hydration + persistence), session recording, router, shell, icons, UI kit
  features/
    arena/                 TypingArena (input, caret, summary) - bridges engine, sound, guide
    pages/                 Practice, Levels/Lesson, Plan/Task
```

## Data models (`core/types.ts`)

| Model | Shape (abridged) |
| --- | --- |
| `Settings` | theme, font, fontSize, caretStyle, contentType, codeLanguage, wordCount, errorBehavior, showHands, showKeyboard, keyboardLayout, soundEnabled, soundPack, volume, dailyGoalMinutes ... |
| `TextRequest` | `{ kind, seed, count, wordLen, charset, capitals, digits, punctuation, lang, keys, text }` - everything needed to generate practice text |
| `LevelDef` | `{ id, order, title, summary, charset, lessons: LessonDef[] }` |
| `LessonDef` | `{ id, title, description, text: TextRequest, targets: { wpm, accuracy } }` |
| `PlanDay` | `{ day, title, focus, goal: { wpm, accuracy }, tasks: PlanTask[] }`; task = lesson ref, weak-key revision, practice or final test |
| `ThemeDef` | `{ id, name, mode, tokens: { bg, surface, surface2, border, fg, muted, accent, accentFg, ok, error } }` |
| `SoundPack` | `{ id, name, down: Layer[], up?: Layer[], space/enter/back voicing }`, synthesized at runtime, no audio files |
| `KeyboardLayout` | `{ id, name, rows: [{ base, shift }] x 4 }`; finger map is positional so it works for any layout |
| `SessionResult` | `{ wpm, rawWpm, accuracy, errors, durationMs, series, keyStats ... }` |
| `LessonProgress` / `PlanProgress` | best scores, attempts, passed flags, per-day task completion |
| `DayActivity` | `{ date, seconds, sessions, chars, bestWpm, goalMet }`, keyed by local date |
| `KeyStats` | per character `{ hits, misses, ms, timed }`, used for weak keys and the heatmap |

## Persistence keys

`settings`, `levels`, `plan`, `activity`, `keystats`, `history`. Backups are a versioned JSON envelope of those keys.

## Build phases

1. Typing engine + tests
2. Content generator and Practice mode
3. Levels with unlock logic
4. 10-day plan and streak (+ tests)
5. Finger guide and sound
6. Stats, themes, settings, data management
