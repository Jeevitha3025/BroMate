# BroMato

An AI-powered workflow assistant built for student content creators. BroMato helps creators plan, create, organize, schedule, publish, and improve content while automatically adapting to college schedules, exams, assignments, and internships.

## Run & Operate

- `pnpm --filter @workspace/bromato run dev` — run the frontend (port allocated by workflow)
- `pnpm --filter @workspace/api-server run dev` — run the API server (port 8080)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Frontend: React + Vite, TailwindCSS, Framer Motion, Recharts, Wouter, Zustand
- API: Express 5
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)

## Where things live

- `artifacts/bromato/src/pages/` — all feature pages (dashboard, burnout, analytics, etc.)
- `artifacts/bromato/src/components/layout/` — sidebar + main layout
- `artifacts/bromato/src/components/ui/shared.tsx` — GlassCard, GradientButton, AnimatedCounter, CircularProgress
- `artifacts/bromato/src/hooks/use-auth.ts` — Zustand auth state (mock, persisted to localStorage)
- `artifacts/api-server/src/routes/` — all API route handlers
- `lib/db/src/schema/` — Drizzle ORM schemas (tasks, academic, content, memory, schedule)
- `lib/api-spec/openapi.yaml` — single source of truth for all API contracts

## Features Built

1. **Main Dashboard** — tasks, academic events, productivity score, burnout ring, weekly calendar, AI recommendations
2. **AI Semester Guardian** — academic schedule import (mock), busy week detection, AI rescheduling
3. **Prompt-to-Reel Generator** — generates script, hook, storyboard, captions, hashtags, CTA
4. **AI Prompt Editor** — split-pane editing with AI instructions (shorten, add subtitles, etc.)
5. **AI Creator Memory** — natural language search, tagged memory items (templates, hooks, styles)
6. **Platform Workspaces** — Instagram, YouTube, LinkedIn with stats and content management
7. **Smart Scheduling** — monthly calendar, AI-recommended posting times, academic conflict detection
8. **AI Growth Simulator** — predicts virality, reach, watch time, hook strength before publishing
9. **AI Analytics Coach** — retention curves, AI explanation of performance, next content suggestions
10. **Burnout Monitor** — risk gauge, factor breakdown, weekly trend, AI recommendations

## Architecture decisions

- All enum types in frontend pages are defined as local TypeScript literal union types (not imported from generated subpaths) — avoids `@workspace/api-client-react/src/generated/api.schemas` subpath export issue
- Date query params in API routes use manual string validation instead of Zod (Zod `.date()` rejects plain strings from query params in Express)
- Zustand (with persist middleware) handles auth state; no real OAuth in MVP — mock login stored in localStorage
- Content hashtags stored as JSON strings in PostgreSQL text columns (not a separate table) for simplicity

## User preferences

_Populate as you build — explicit user instructions worth remembering across sessions._

## Gotchas

- After any OpenAPI spec change: `pnpm --filter @workspace/api-spec run codegen` then `pnpm run typecheck:libs`
- API date/time query params must be handled with manual string parsing in routes — `GetTasksQueryParams`, `GetAcademicEventsQueryParams`, `GetScheduledPostsQueryParams` from `@workspace/api-zod` use `zod.date()` which rejects ISO strings sent by browsers
- Never import from `@workspace/api-client-react/src/generated/api.schemas` subpath — only `@workspace/api-client-react` root

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
