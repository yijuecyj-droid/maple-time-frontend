# AGENTS.md — Maple Time Frontend (Web)

> Read this fully before doing anything. It defines how you work in this repo.

## What we're building

The **web frontend** for Maple Time — a marketplace where ordinary people rent
out their free time. It talks to an existing, finished backend over HTTP
(endpoints documented in `docs/API.md`). One app, two modes:
**卖 (Village / seller)** and **买 (Town / buyer)** — a mode switch, not two apps.

Build it **test-first, one phase at a time**, following `docs/ROADMAP.md`.

## Your working method (non-negotiable)

1. Open `docs/ROADMAP.md`. Find the **first unchecked phase**.
2. Write that phase's acceptance tests first; watch them fail.
3. Write the **minimum** code to pass. Run `npm test` until green and
   `npm run typecheck` is clean.
4. Tick the phase in ROADMAP.md, summarise in 3–5 lines, then **STOP**.
   One phase per run. Never skip ahead.
5. If a test contradicts earlier code, **fix the code, not the test**.

## Stack (fixed — do not swap without asking)

- **React 18 + Vite + TypeScript (strict)**.
- **Tests:** Vitest + @testing-library/react + jsdom. No Cypress/Playwright
  unless a phase says so.
- **State:** React hooks + context. No Redux/Zustand unless a phase says so.
- **Styling:** plain CSS with the design tokens in `src/shared/theme.css`.
  No Tailwind, no UI kits — the Maple Time look is hand-rolled and warm.
- **API access:** ALWAYS through the `ApiClient` interface (Phase 1).
  Components never call `fetch` directly. Tests use `FakeApiClient`.

## Design language (keep it consistent)

Tokens live in `src/shared/theme.css`: cream background `#FAF6F0`, maple
`#E85D2C` for primary actions, forest `#2D5F3F` for trust/success, sunshine
`#F4B942` for celebration, ink `#1F1B16` for text. Rounded cards (16px),
soft shadows, friendly microcopy in Chinese. Warm, not corporate.

## Hard rules

- Every phase ends green (`npm test` + `npm run typecheck`).
- Strict types; no `any` to dodge errors.
- Components stay small; page logic in hooks; API via `ApiClient` only.
- No new dependencies unless the phase explicitly allows it.
- Do not build features ahead of the current phase.

## Repo layout (grows by phase)

```
src/
  shared/       # theme.css, ApiClient interface, FakeApiClient, test utils
  app/          # App shell, mode switch (Phase 2)
  sellers/      # seller onboarding + listings (Phase 3)
  market/       # browse + order flow (Phase 4)
  level/        # level page (Phase 5)
test/           # mirrors src/
docs/
  ROADMAP.md    # your task list
  API.md        # backend endpoints (the contract)
```

## Commands

```bash
npm install
npm test            # vitest run
npm run typecheck   # tsc --noEmit
npm run dev         # vite dev server (manual check)
```

## Definition of Done (per phase)

- [ ] Acceptance tests exist and pass.
- [ ] Typecheck clean.
- [ ] ROADMAP box ticked.
- [ ] Short summary, then stop.
