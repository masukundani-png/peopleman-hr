-- KME HR (PeopleHub): simple single-company tables for the shared KME Supabase project.
-- Run 0001_profiles.sql first. Safe to run more than once.
-- NOTE: this is NOT the older multi-tenant schema in ../migrations (which has its own, different `profiles` table).
-- Do not run both in one project.
--
-- Who can do what (roles come from public.profiles):
--   Owner   : everything below.
--   Manager : read all HR records; submit and decide leave (never their own); add candidates and move them forward.
--   Audit log is readable by the Owner only and is written only by the database.

-- ---------- employees ----------
create table if not exists public.hr_employees (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles (id) on delete set null,   -- optional: links a person to their sign-in
  name text not null check (length(trim(name)) > 0),
  title text not null check (length(trim(title)) > 0),
  department text not null check (length(trim(department)) > 0),
  location text not null check (length(trim(location)) > 0),
  start_date date not null,
  status text not null default 'Probation' check (status in ('Active', 'On leave', 'Probation')),
  email text not null check (email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  created_by uuid,
  created_at timestamptz not null default now()
);
create unique index if not exists hr_employees_email_key on public.hr_employees (lower(email));
create unique index if not exists hr_employees_user_key on public.hr_employees (user_id) where user_id is not null;

-- ---------- leave ----------
create table if not exists public.hr_leave_requests (
  id uuid primary key default gen_random_uuid(),
  employee_id uuid not null references public.hr_employees (id) on delete restrict,
  type text not null check (type in ('Annual', 'Sick', 'Family responsibility', 'Study')),
  start_date date not null,
  days int not null check (days between 1 and 60),
  status text not null default 'Pending' check (status in ('Pending', 'Approved', 'Declined')),
  note text not null default '' check (length(note) <= 500),
  requested_by uuid,
  decided_by uuid,
  decided_at timestamptz,
  created_at timestamptz not null default now()
);

-- ---------- recruitment ----------
create table if not exists public.hr_vacancies (
  id uuid primary key default gen_random_uuid(),
  title text not null check (length(trim(title)) > 0),
  department text not null check (length(trim(department)) > 0),
  location text not null check (length(trim(location)) > 0),
  opened_on date not null default current_date,
  status text not null default 'Open' check (status in ('Open', 'On hold', 'Filled')),
  created_at timestamptz not null default now()
);

create table if not exists public.hr_candidates (
  id uuid primary key default gen_random_uuid(),
  vacancy_id uuid not null references public.hr_vacancies (id) on delete restrict,
  name text not null check (length(trim(name)) > 0),
  stage text not null default 'Applied' check (stage in ('Applied', 'Screening', 'Interview', 'Offer')),
  source text not null default '' check (length(source) <= 100),
  rating int not null default 3 check (rating between 1 and 5),
  applied_on date not null default current_date,
  created_at timestamptz not null default now()
);

-- ---------- performance ----------
create table if not exists public.hr_review_cycles (
  id uuid primary key default gen_random_uuid(),
  name text not null check (length(trim(name)) > 0),
  due_on date not null,
  created_at timestamptz not null default now()
);
create table if not exists public.hr_reviews (
  id uuid primary key default gen_random_uuid(),
  cycle_id uuid not null references public.hr_review_cycles (id) on delete cascade,
  employee_id uuid not null references public.hr_employees (id) on delete cascade,
  stage text not null default 'Self-assessment' check (stage in ('Self-assessment', 'Manager review', 'Completed')),
  rating int check (rating between 1 and 5),
  unique (cycle_id, employee_id),
  check ((stage = 'Completed') = (rating is not null))
);
create table if not exists public.hr_goals (
  id uuid primary key default gen_random_uuid(),
  employee_id uuid not null references public.hr_employees (id) on delete cascade,
  title text not null check (length(trim(title)) > 0),
  progress int not null default 0 check (progress between 0 and 100),
  due_on date not null,
  status text not null default 'On track' check (status in ('On track', 'At risk', 'Complete'))
);

-- ---------- audit (append-only, written only by triggers below) ----------
create table if not exists public.hr_audit (
  id bigint generated always as identity primary key,
  at timestamptz not null default now(),
  actor_id uuid,
  actor text not null,
  action text not null,
  entity_type text not null,
  entity_id text,
  detail text not null default ''
);

create or replace function public.hr_actor() returns text
language sql stable security definer set search_path = public as
$$ select coalesce((select name from public.profiles where id = auth.uid()), 'System') $$;

create or replace function public.hr_log(p_action text, p_type text, p_id text, p_detail text) returns void
language sql security definer set search_path = public as
$$ insert into public.hr_audit (actor_id, actor, action, entity_type, entity_id, detail)
   values (auth.uid(), public.hr_actor(), p_action, p_type, p_id, p_detail) $$;
revoke all on function public.hr_log(text, text, text, text) from public, anon, authenticated;

-- The browser asks the database to record a report export; only the Owner can, and the text is fixed.
create or replace function public.hr_log_export() returns void
language plpgsql security definer set search_path = public as
$$
begin
  if not public.is_owner() then raise exception 'Only the Owner can export reports.'; end if;
  perform public.hr_log('report_exported', 'report', null, 'HR summary (CSV), aggregate counts only');
end
$$;
revoke all on function public.hr_log_export() from public, anon;
grant execute on function public.hr_log_export() to authenticated;

-- ---------- guards ----------
create or replace function public.hr_employee_guard() returns trigger
language plpgsql security definer set search_path = public as
$$
begin
  if tg_op = 'INSERT' then
    new.status := 'Probation';
    new.created_by := auth.uid();
    new.created_at := now();
    new.name := trim(new.name);
    perform public.hr_log('employee_created', 'employee', new.id::text, 'Added ' || new.name || ' (' || new.department || ')');
  else
    new.id := old.id; new.created_by := old.created_by; new.created_at := old.created_at;
    new.email := old.email;   -- the work email never changes after it is issued
  end if;
  return new;
end
$$;
drop trigger if exists hr_employee_guard on public.hr_employees;
create trigger hr_employee_guard before insert or update on public.hr_employees
  for each row execute function public.hr_employee_guard();

create or replace function public.hr_leave_guard() returns trigger
language plpgsql security definer set search_path = public as
$$
declare who uuid; emp text;
begin
  select user_id, name into who, emp from public.hr_employees where id = new.employee_id;
  if tg_op = 'INSERT' then
    new.status := 'Pending'; new.requested_by := auth.uid(); new.decided_by := null; new.decided_at := null; new.created_at := now();
    return new;
  end if;
  -- update: only the decision may change, once, from Pending
  if new.employee_id <> old.employee_id or new.type <> old.type or new.start_date <> old.start_date or new.days <> old.days
     or new.note <> old.note or new.requested_by is distinct from old.requested_by then
    raise exception 'Only the decision on a leave request can change.';
  end if;
  if new.status = old.status then
    new.decided_by := old.decided_by; new.decided_at := old.decided_at; return new;
  end if;
  if old.status <> 'Pending' then raise exception 'This request has already been decided.'; end if;
  if who is not null and who = auth.uid() then raise exception 'You cannot decide your own leave request.'; end if;
  new.decided_by := auth.uid(); new.decided_at := now();
  perform public.hr_log(case new.status when 'Approved' then 'leave_request_approved' else 'leave_request_rejected' end,
    'leave_request', new.id::text, emp || ' · ' || new.type || ' · ' || new.days || ' day' || case when new.days > 1 then 's' else '' end);
  return new;
end
$$;
drop trigger if exists hr_leave_guard on public.hr_leave_requests;
create trigger hr_leave_guard before insert or update on public.hr_leave_requests
  for each row execute function public.hr_leave_guard();

create or replace function public.hr_candidate_guard() returns trigger
language plpgsql security definer set search_path = public as
$$
declare steps text[] := array['Applied', 'Screening', 'Interview', 'Offer']; i int; j int;
begin
  if tg_op = 'INSERT' then
    new.stage := 'Applied'; new.created_at := now();
    return new;
  end if;
  if new.vacancy_id <> old.vacancy_id or new.name <> old.name or new.applied_on <> old.applied_on then
    raise exception 'Only the stage, source and rating of a candidate can change.';
  end if;
  if new.stage <> old.stage then
    i := array_position(steps, old.stage); j := array_position(steps, new.stage);
    if j <> i + 1 then raise exception 'A candidate moves forward one stage at a time.'; end if;
    perform public.hr_log('candidate_stage_changed', 'candidate', new.id::text, new.name || ' moved to ' || new.stage);
  end if;
  return new;
end
$$;
drop trigger if exists hr_candidate_guard on public.hr_candidates;
create trigger hr_candidate_guard before insert or update on public.hr_candidates
  for each row execute function public.hr_candidate_guard();

-- ---------- access ----------
alter table public.hr_employees enable row level security;
alter table public.hr_leave_requests enable row level security;
alter table public.hr_vacancies enable row level security;
alter table public.hr_candidates enable row level security;
alter table public.hr_review_cycles enable row level security;
alter table public.hr_reviews enable row level security;
alter table public.hr_goals enable row level security;
alter table public.hr_audit enable row level security;

do $$
declare t text;
begin
  foreach t in array array['hr_employees','hr_leave_requests','hr_vacancies','hr_candidates','hr_review_cycles','hr_reviews','hr_goals'] loop
    execute format('drop policy if exists "staff read" on public.%I', t);
    execute format('create policy "staff read" on public.%I for select to authenticated using (public.is_staff())', t);
  end loop;
  -- Owner-only tables
  foreach t in array array['hr_employees','hr_vacancies','hr_review_cycles','hr_reviews','hr_goals'] loop
    execute format('drop policy if exists "owner add" on public.%I', t);
    execute format('create policy "owner add" on public.%I for insert to authenticated with check (public.is_owner())', t);
    execute format('drop policy if exists "owner edit" on public.%I', t);
    execute format('create policy "owner edit" on public.%I for update to authenticated using (public.is_owner()) with check (public.is_owner())', t);
  end loop;
end $$;

drop policy if exists "staff add leave" on public.hr_leave_requests;
create policy "staff add leave" on public.hr_leave_requests for insert to authenticated with check (public.is_staff());
drop policy if exists "staff decide leave" on public.hr_leave_requests;
create policy "staff decide leave" on public.hr_leave_requests for update to authenticated using (public.is_staff()) with check (public.is_staff());
drop policy if exists "staff add candidates" on public.hr_candidates;
create policy "staff add candidates" on public.hr_candidates for insert to authenticated with check (public.is_staff());
drop policy if exists "staff move candidates" on public.hr_candidates;
create policy "staff move candidates" on public.hr_candidates for update to authenticated using (public.is_staff()) with check (public.is_staff());
drop policy if exists "owner reads audit" on public.hr_audit;
create policy "owner reads audit" on public.hr_audit for select to authenticated using (public.is_owner());

grant select, insert, update on public.hr_employees, public.hr_vacancies, public.hr_review_cycles, public.hr_reviews, public.hr_goals,
  public.hr_leave_requests, public.hr_candidates to authenticated;
grant select on public.hr_audit to authenticated;
-- No delete grants: HR records are kept. Audit rows can never be changed from the app.

-- Optional: live refresh in the browser.
do $$ begin
  begin alter publication supabase_realtime add table public.hr_employees, public.hr_leave_requests, public.hr_vacancies, public.hr_candidates;
  exception when others then null; end;
end $$;
