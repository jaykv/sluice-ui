# sluice-ui

Control room UI for [sluice](https://github.com/jaykv/sluice) — built for both developers and
non-developers to steer a deterministic software factory.

## Two-binary architecture

- **`sluice`** (Go single binary) owns all state, git operations, sandboxing, blinded 2+2
  build/review, Lander merge queue, and the 5 deterministic walls.
- **`sluice-ui`** (React 19 + TypeScript + Vite + Tailwind CSS; ready for Tauri v2 desktop
  packaging) talks exclusively to `sluice serve` over HTTP + Server-Sent Events.

## Quickstart

1. Start the `sluice` backend (live repo or zero-setup demo):
   ```sh
   sluice serve --demo
   # or inside any sluice-initialized repo:
   sluice serve
   ```
2. Start the UI:
   ```sh
   npm install
   npm run dev
   ```
3. Open `http://localhost:5173`.

## Views

- **Morning Briefing** — commits landed, reverts, broken changes stopped, repro hit rate, and
  interactive **Decision Cards** (`Look` / `Approve`) that write directly into `evals/cases/`.
- **Idea -> Task Board** — drop a plain-English idea or link; track Backlog -> Research ->
  Formalizer -> Ready to Build and promote straight into `tasks/*.toml`.
- **Lander & 5 Walls** — run the tiered parallel gate live, inspect blinded 2+2 runs and
  reproduced bugs (including `base_failing` flags), and follow the append-only `sluice/ledger`.
- **Skills & Autonomy** — edit `/design-principles`, `/project-goals`, and `/empirical-research`,
  track earned autonomy per area, and copy the 5 `setup.md` prompts.
