# KME HR (repo: peopleman-hr)

Commercial multi-tenant HR SaaS for South African organisations. Brand name: **KME** (`src/brand.ts`).
Stack: React 18 + TypeScript + Vite + Tailwind, Supabase (Auth, Postgres + RLS, private Storage), Zod, Vitest.

## SDLC tracking
Owner (Lindani, address as "Sir") wants every software project tracked through the standard SDLC phases
(planning, requirements, design, implementation, testing, deployment, maintenance). **State which phase the
project is in whenever you report progress.**
Current phase: **Implementation** (app shell + demo done; backend not yet connected or verified).
Build order follows `docs/CLAUDE_CODE_MASTER_BRIEF.md` (Phase 0 security remediation first, then Phases 1-8).

## Read first
`docs/CLAUDE_CODE_MASTER_BRIEF.md`, `docs/PHASE_0_REMEDIATION.md`, `docs/SECURITY_AND_POPIA.md`, then the rest of `docs/`.

## Commands
`npm install` · `npm run dev` · `npm run typecheck` · `npm run lint` · `npm test` · `npm run build` · `npm run test:db` (needs Supabase CLI + Docker).
All of typecheck, lint, test and build must pass before committing.

## Current state
- Done: app shell (sidebar/header layout, routed pages, 404, error boundary), Supabase auth gate + login page,
  futuristic dark UI (design tokens in `tailwind.config.js` and `src/styles.css`), fictional demo data
  (`src/demo/`), GitHub Pages demo deploy (`.github/workflows/pages.yml`).
- NOT done: migration `0003` has never been executed against a database; RLS tests have never been run;
  no real data access layer; Attendance, Documents, Reports, Settings are placeholders; Employees, Leave, Recruitment and Performance are demo-data pages only (no database). Demo "View as" switcher (src/demo/ViewAs.tsx) scopes data to a department manager; it is UI-only, not security — real scoping must come from RLS.
- Audit log page (`/audit`, `src/pages/AuditLog.tsx`): demo mode shows a fictional append-only store (`src/demo/audit.ts`) fed by Employees, Leave and Recruitment actions; real mode reads `public.audit_logs` (RLS: owner/HR admin only, DB triggers make rows append-only). NOT yet verified against a database. Only `decide_leave_request` writes audit rows today; employee, contract and balance changes still need DB-side audit writes.
- Reports page (`/reports`, `src/pages/Reports.tsx`): demo-only aggregate reports (headcount, status, joiners per year, approved leave days, recruitment pipeline, review completion) from `src/lib/reports.ts` (tested). HR-only CSV export (formula-injection safe) is written to the demo audit log. Reads seed data, so it does not reflect changes made in-session. No attendance or leavers data yet; real reports need server-side tenant-scoped queries (phase 7).
- **Live mode for the KME suite (build phase: implementation, NOT production-ready):** with `VITE_SUPABASE_URL`/`VITE_SUPABASE_ANON_KEY` set (and `VITE_DEMO_MODE` not `true`) the Employees, Leave, Recruitment, Performance (read-only), Reports, Dashboard and Audit pages read/write the simple single-company tables in `supabase/suite/0002_hr_suite.sql` (`hr_*`, roles Owner/Manager from the shared `profiles` table from `0001_profiles.sql`). Code: `src/live/{remote,store,useHr}.ts`; `useHr()` is the one place pages ask for data (demo / live / none). Rules enforced by DB triggers + RLS: Owner-only employees/vacancies/reviews/goals; work email unique and fixed; leave decided once, never by the person it belongs to; candidates move one stage at a time; audit rows written only by the database, Owner reads. 40 PGlite checks in `supabase/suite/tests/policies.check.mjs`; unit tests in `src/live/remote.test.ts`. Never tested against a real Supabase project. The older multi-tenant migrations in `supabase/migrations` are a different, unexecuted design and must not be run in the same project as `supabase/suite`.
- No role-aware navigation yet (waiting on the roles/permissions decision).

## Rules that must not be broken
- Demo mode (`VITE_DEMO_MODE=true`, see `src/lib/demo.ts`) is only for the public Pages demo. NEVER set it on a build
  connected to real employee data. Demo data is shown only when `useDemo()` is true (no real session).
- Tenant isolation comes from RLS, constraints and server-side checks. Never trust client-supplied tenant IDs or roles.
- Never put a Supabase service-role key in frontend code or commit `.env*` (only `.env.example`).
- Do not claim the project is production-ready or security-certified. Do not load real employee data until
  the security/legal review in the master brief is done.
- Keep the UI style: dark glass, neon cyan/violet, use the shared classes (`glass`, `btn-primary`, `input-field`, `eyebrow`, `headline`).
- Vite `base` and the router basename are driven by `VITE_BASE` / `import.meta.env.BASE_URL` (Pages serves under `/peopleman-hr/`).

## Suggested next steps
1. Phase 0: run `supabase start && supabase db reset && supabase test db`; review/fix migration `0003`; expand RLS tests.
2. Connect a Supabase dev project; add typed data access and env validation; real sign-in.
3. Replace demo pages with database-backed Employees and Leave (master brief Phases 2-4).

## Work email auto-creation
Adding an employee auto-creates a unique work email (`src/lib/email.ts`, tested). Rule: `firstname` + first letter of surname
(`Naledi Khumalo` -> `naledik@`); if taken, first initial + surname (`nkhumalo@`); if still taken, `naledik2@`, `naledik3@`...
`brand.emailDomain` is a PLACEHOLDER (`kme.example`) until KME's real domain is confirmed.
Production TODO: generate the address server-side in a database function/transaction, add a UNIQUE constraint on the email
per organisation, and (separately) provision the actual mailbox via the mail provider. The UI currently only generates the address.
