# typooo ⌨️

**typooo** is a friendly, focused typing tutor for building speed without sacrificing accuracy. Take the guided course or just practise, follow the keys, and watch your progress grow.

[![Deploy to GitHub Pages](https://github.com/arijit4/typooo/actions/workflows/deploy-pages.yml/badge.svg?branch=master)](https://github.com/arijit4/typooo/actions/workflows/deploy-pages.yml)
![React](https://img.shields.io/badge/React-19-149eca?logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178c6?logo=typescript)

## The 20-day course

A few new keys at a time, and lesson text only ever uses keys you have already been taught.

| Days  | Stage               | What you learn                                             |
| ----- | ------------------- | ---------------------------------------------------------- |
| 1–12  | Letters             | Home row, top row and bottom row, plus comma and period    |
| 13–14 | Capitals            | Opposite-hand Shift, names, acronyms and titles            |
| 15–18 | Numbers and symbols | The number row, punctuation, brackets and operators        |
| 19–20 | Mastery             | Stamina runs, code snippets and a final test               |

- From day 2, each day opens with a **2-minute review of your weakest keys**.
- Tasks unlock in order, and each one has its own speed and accuracy target.
- Most days end with a checkpoint; day 20 ends with the final test.

## What else you can do

- **Practise your way:** timed or word-count tests, quotes, endless Zen mode, or your own pasted text.
- **Make it a challenge:** add punctuation and numbers, choose your test length, and set how mistakes behave (keep going, block wrong keys, or fix before continuing).
- **See your mistakes:** a wrong keystroke shows the key you actually pressed.
- **Find the right finger:** optional animated hands and a highlighted on-screen keyboard, with QWERTY, Dvorak and Colemak layouts.
- **Track progress:** your streak and daily goal, minutes over the last 7 days, speed and accuracy trends, a streak calendar and a trouble-key heatmap.
- **Make it yours:** light, dark and accent themes, typing fonts and sizes, caret styles, and key sounds with several switch types.
- **Keep your data:** everything stays in your browser. Export a backup, import it later, or reset it all from Settings.

## Shortcuts

| Keys                        | Action                              |
| --------------------------- | ----------------------------------- |
| `Esc`                       | New text                            |
| `Tab`                       | Fill indentation when typing code   |
| `Ctrl`/`Cmd` + `Shift` + `P` | Finish an infinite test             |

## Give it a go

Open [typooo](https://arijit4.github.io/typooo/) and start typing. Your settings and progress are saved automatically in this browser on this device.

## Run it locally

You’ll need Node.js 22 or newer.

```bash
npm ci
npm run dev
```

Run the tests:

```bash
npm test
```

Create a production build:

```bash
npm run build
```

## Project layout

The code is split into self-contained modules under `src/modules`, and content such as course days, themes, sound packs and keyboard layouts lives in `data/` folders. See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md). The course itself is defined in [src/modules/plan/data/course.ts](src/modules/plan/data/course.ts).

## Deploy

GitHub Actions builds and deploys the site to GitHub Pages when changes are pushed to `master`. To enable it for a repository, go to **Settings → Pages** and set **Build and deployment → Source** to **GitHub Actions**. You can also start the workflow manually from the [Actions tab](https://github.com/arijit4/typooo/actions/workflows/deploy-pages.yml).
