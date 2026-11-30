# Job Dashboard

Personal job-search dashboard: today's strong matches, vacancies, applications, analytics and the agents (Claude skills) behind them.

The heavy work (vacancy search, fit reports, tailored CV and cover letter, form answers) happens in a Claude chat with skills. Both the chat and this dashboard read and write one Google Sheet, so the dashboard is a window and a control panel, never a single point of failure.

```
        Google Sheet (single source of truth)
        ▲                          ▲
  chat skills write          dashboard reads / updates status
  (/job-digest, packages)    (Claude Artifact, Sheets connector)
```

## Stack

React 19 + TypeScript (strict) + Vite 8 with React Compiler · React Router 8 (data mode, lazy routes, per-route error boundaries) · TanStack Query · Zod · React Hook Form · Base UI · TanStack Table · Recharts · React Flow · plain modern CSS (tokens, themes, cascade layers, CSS Modules) · Vitest + Testing Library · Playwright · Biome · GitHub Actions.

## Architecture

Feature-Sliced Design, dependencies point down only:

```
app       providers, router, layout, dependency wiring
pages     one folder per route, loaded lazily
widgets   composite blocks reused across pages
features  user actions (change status, copy command, add vacancy)
entities  vacancy, application: schemas, repositories, queries
shared    sheet client, config, ui kit, utilities, styles
```

Data path: repository → batching sheet client (all reads in one tick become one request) → transport (Google Sheets via Claude connectors, or in-memory sample data). Every sheet row is validated with Zod; a broken row is reported, not fatal.

Routing: the Artifact host owns the address bar, so the published build uses memory history and restores the last location; development and tests use normal browser history. Only `src/app/router/create-router.ts` knows the difference.

## Scripts

| Command                           | What it does                                       |
| --------------------------------- | -------------------------------------------------- |
| `npm run dev`                     | dev server with sample data                        |
| `npm test`                        | unit and component tests                           |
| `npm run e2e`                     | Playwright end-to-end tests                        |
| `npm run lint` / `npm run format` | Biome check / fix                                  |
| `npm run typecheck`               | TypeScript                                         |
| `npm run build:artifact`          | production build for the Claude Artifact (`dist/`) |
