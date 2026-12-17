# KME suite tables for HR

Single-company tables for the shared KME Supabase project. Run in the SQL editor, in order:

1. `0001_profiles.sql` (shared by every KME app; safe to run again)
2. `0002_hr_suite.sql`

Do **not** run these together with `../migrations` (the older multi-tenant design has its own, different `profiles` table).

`tests/policies.check.mjs` runs both files on an in-memory Postgres (`@electric-sql/pglite`, install it in a scratch folder) and tries to break the rules: 40 checks.
