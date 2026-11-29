# Puzzles

> A tile-based collection of standalone puzzles<br/>
> [Live - Puzzles](https://puzzles.ryan-brock.com/)

---

## Table of Contents

- [What's My Purpose?](#whats-my-purpose)
- [How to Use](#how-to-use)
- [Adding a New Puzzle](#adding-a-new-puzzle)
- [Technologies](#technologies)
- [Getting Started (Local Setup)](#getting-started-local-setup)
  - [Run Locally](#run-locally)
  - [Test](#test)
  - [GitHub Actions](#github-actions)
  - [Build](#build)
  - [Deploy](#deploy)
- [How to Contribute](#how-to-contribute)

---

## What's My Purpose?

To showcase and play the various puzzzles I've ran across in life and chosen to implement

---

## How to Use

- `Tile Grid` - The home page shows categories of puzzles, each containing one or more selectable tiles
- `Tile` - Click a tile to open and play that puzzle
- `Logo` - Click the `Puzzles` logo in the header to return to the tile grid

---

## Adding a New Puzzle

See [`.claude/skills/add-puzzle/SKILL.md`](.claude/skills/add-puzzle/SKILL.md) (mirrored at [`.github/skills/add-puzzle/SKILL.md`](.github/skills/add-puzzle/SKILL.md)) for the full step-by-step: component scaffold, the `GAME_VIEW` play/info/scores pattern, wiring into `app.ts`/`app.html`/`constants/categories.ts`, optional persistence + high scores, and optional patterns like an auto-solver or a custom tile logo.

---

## Technologies

- Framework: `Angular 22`
- Language: `TypeScript 6`
- Testing: `Vitest 5`
- Runtime: `Node 26`
- Deployment: `GitHub Pages`

---

## Getting Started (Local Setup)

- Install [Node](https://nodejs.org/en) 26 (pinned in `.nvmrc`)
- Clone the [repo](https://github.com/rbrock44/puzzles)

### Run Locally

```
npm install
npm start
```

Opens at `http://localhost:4200`.

### Test

```
npm test
```

Unit tests run with Vitest.

### GitHub Actions

- `deploy.yml`
    - Trigger: push to `master`
    - Steps: installs dependencies, runs unit tests (`ng test --watch=false`), builds with `npm run deploy`, adds the `CNAME`, publishes `dist/puzzles/browser` to GitHub Pages

### Build

```
npm run build
```

Output goes to `dist/puzzles/`.

### Deploy

Pushing to `master` deploys through GitHub Actions. `npm run prod` builds and publishes from your machine with `gh-pages`, but CI is the normal path.

---

## How to Contribute

Found a typo or a small, obvious fix? Open a PR directly.
Want to change behavior or add something bigger? Open an issue first so we can talk it through before you put in the work.
