# PeopleHub HR — Advanced Developer Package

**Live demo:** https://masukundani-png.github.io/peopleman-hr/ (sample data in your browser)  
**Portfolio:** https://masukundani-png.github.io/

Commercial multi-tenant HR SaaS for South African organisations.

## Package contents
- React + TypeScript + Vite application foundation
- Responsive SaaS dashboard and module navigation
- Supabase client and authentication foundation
- Expanded PostgreSQL schema and tenant-aware RLS
- Employee, leave, attendance, recruitment, performance, documents and billing domain models
- Product requirements, architecture, API contracts, security, QA and deployment documentation
- Claude Code master implementation brief

## Current maturity
This is an advanced development starter with a proposed Phase 0 security-remediation migration, initial negative-access tests, application unit tests and CI configuration. It is not a finished or independently security-certified HRMS. The UI foundation and domain schema are provided; complete the remaining workflows, RLS review, tests, integrations and legal review before production use.

## Live mode with the KME suite (Supabase)
The GitHub Pages build is a demo with fictional data. To use real storage, point it at the shared KME Supabase project:
1. In the SQL editor run `supabase/suite/0001_profiles.sql`, then `supabase/suite/0002_hr_suite.sql` (not the files in `supabase/migrations`, which are a separate multi-tenant design).
2. Add people in Supabase Auth, then make the Owner: `update public.profiles set role = 'Owner' where email = '…';`. Everyone else is a Manager.
3. In this repository's Settings, Secrets and variables, Actions, Variables add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` (the anon key is public by design; never use the service_role key), then re-run the Pages workflow. With those set the build turns demo mode off and shows no demo sign-in.
4. Owner: add employees, open vacancies, see the audit log, export reports. Managers: read everything, submit and decide leave (never their own), add candidates and move them forward.

Not yet tested against a real Supabase project. Do not load real employee data before a security and legal review.

## Quick start
1. Create a Supabase project.
2. Copy `.env.example` to `.env.local` and configure Supabase URL and anon key.
3. Run `npm install`.
4. Run `npm run dev`.
5. Apply SQL migrations in `supabase/migrations` to a disposable local/development Supabase project only after reviewing them. Run `supabase test db` for database tests.
6. Read `docs/CLAUDE_CODE_MASTER_BRIEF.md` and use Claude Code to implement modules in sequence.

## Commands
- `npm run dev` — local development
- `npm run build` — production build
- `npm run typecheck` — TypeScript validation
- `npm run lint` — ESLint
- `npm run test` — unit tests
- `npm run test:db` — pgTAP database tests via Supabase CLI

## Security
Never put a Supabase service-role key in browser environment variables. Tenant isolation must be enforced by database RLS and tested using separate test tenants. Do not load real employee data until access policies, storage policies, backups and privacy processes have been independently reviewed.

## South Africa
Defaults: ZA, ZAR, Africa/Johannesburg, en-ZA. Leave entitlements and employment rules must be configurable and validated against current legislation, contracts and applicable collective agreements.
