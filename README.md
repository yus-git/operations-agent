# Operations Agent

A ticket &amp; incident triage app for operations teams, built on
[Rayfin](https://aka.ms/rayfin) (React + Vite frontend, Fabric-hosted MSSQL
backend). It ingests inbound tickets/incidents and **analyzes their priorities**
against an ITIL-style impact × urgency matrix, tracks SLA and risk, and
surfaces the highest-risk work.

## Features

- **Priority analysis** — every ticket's assigned priority is checked against
  the impact × urgency matrix and flagged as *under-* or *over-prioritized*.
- **SLA & risk tracking** — per-priority resolution targets with
  on-track / at-risk / breached status and a computed risk level.
- **Operations dashboard** — KPI cards (open queue, critical open, SLA
  breaches, priority mismatches, avg resolution), priority distribution, and a
  top-risk queue.
- **Triage workspace** — searchable/filterable ticket list with a detail pane
  showing recommended actions, missing information, and one-click re-prioritize
  / status updates.
- **New ticket intake** — a form that auto-derives priority from impact and
  urgency.
- The backend seeds a realistic sample queue on first run so there is data to
  analyze immediately.

## Project structure

```text
├── rayfin/
│   ├── data/
│   │   ├── Ticket.ts        # Ticket/incident entity (@entity)
│   │   └── schema.ts        # Schema registration
│   └── rayfin.yml           # Fabric service configuration
├── src/
│   ├── types/ticket.ts      # Shared types, labels, priority matrix, SLA targets
│   ├── lib/priorityAnalysis.ts   # Priority/SLA/risk analysis engine + insights
│   ├── services/ticketService.ts # Rayfin data client CRUD + seeding
│   ├── hooks/useTickets.ts  # Load/create/update tickets + derived analysis
│   ├── components/          # Dashboard UI (list, detail, cards, form, badges)
│   ├── pages/DashboardPage.tsx
│   └── __tests__/           # Vitest unit tests (analysis engine + auth)
└── package.json
```

## Getting started

This app deploys to a **Microsoft Fabric data app** (managed MSSQL + Fabric SSO).
Deployment-specific files (`rayfin/.env`, `rayfin/.deployments.json`,
`.env.local`) are gitignored, so after cloning you point the app at **your own**
Fabric workspace:

```bash
npm install
npx rayfin login      # sign in with your Entra ID
npx rayfin up         # create/deploy the Fabric data app + apply the schema
```

`rayfin up` provisions the backend, applies the `Ticket` schema, and deploys the
static frontend. Sign-in and data access work inside the Fabric Portal (Fabric
SSO); local email/password is for local development only.

## Scripts

| Command | Description |
|---------|-------------|
| `npm run build` / `npm run build:fabric` | Production build |
| `npm run lint` | Lint with ESLint |
| `npm run test` | Run unit tests with Vitest |
| `npm run rayfin:up` | Deploy to Fabric (no local dev server) |

## How priority analysis works

Priority is derived from a matrix of **business impact** (organization →
individual) crossed with **urgency** (critical → low). The engine
(`src/lib/priorityAnalysis.ts`) compares each ticket's assigned priority to the
matrix suggestion, computes SLA status from per-priority resolution targets and
ticket age, assigns a risk level, and aggregates queue-wide insights for the
dashboard.
