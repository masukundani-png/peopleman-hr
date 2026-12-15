# Test strategy

Use Vitest for unit tests and add Supabase integration tests against a disposable local/test project.

Critical tests:
- Tenant A cannot access Tenant B data by ID.
- Cross-tenant foreign-key references are rejected.
- Membership revocation removes access.
- Employee role cannot modify HR-only records.
- Leave approval and ledger posting are atomic and idempotent.
- Concurrent approvals do not double-post leave usage.
- Document storage policies enforce tenant and employee scope.
- Billing webhooks reject invalid signatures and duplicate event IDs.
