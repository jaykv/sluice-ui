# sluice-ui

Local control room for [sluice](https://github.com/jaykv/sluice).

## How it works

`sluice` owns all git state, sandboxing, blinded build and review, the merge queue, and the gate checks. `sluice-ui` talks to `sluice serve` over HTTP and Server-Sent Events. It never writes to git or repository files directly.

## Run it

Start the backend in your repository, or use demo data with no repository setup:

```sh
sluice serve --demo
```

Start the web app in a second terminal:

```sh
npm install
npm run dev
```

Open `http://localhost:5173`.

## Screens

- **Morning briefing.** Shows landed commits, reverts, blocked changes, repro hit rate, and pending decisions. Clicking Approve writes an eval case under `evals/cases/`.
- **Idea to task board.** Takes plain-English requests or links, moves them across Backlog, Research, Formalizer, and Ready, and promotes them to `tasks/*.toml`.
- **Lander and five walls.** Runs the tiered parallel gate, traces how Lander bisects a failing batch of three commits, lists blinded 2+2 runs with reproduced bugs, and displays `sluice/ledger`.
- **Skills and autonomy.** Edits `/design-principles`, `/project-goals`, and `/empirical-research`, shows autonomy bounds per area, and copies the five setup prompts.

Press `Cmd+K` or `Ctrl+K` to jump between screens, filter by project, run the gate, or trigger a Lander cycle.

## Build

```sh
npm run build
```

TypeScript compiles and Vite writes the static bundle to `dist/`.
