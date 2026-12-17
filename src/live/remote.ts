import type { Candidate, Employee, Goal, LeaveRequest, Review, Stage, Vacancy } from '../demo/data'
import type { AuditEvent } from '../lib/audit'
import { generateOrgEmail } from '../lib/email'

// Reads and writes Supabase for live mode. The database enforces every rule again (see supabase/suite/0002_hr_suite.sql).

export type Err = { message: string } | null
export interface Query extends PromiseLike<{ data: unknown; error: Err }> {
  select(cols?: string): Query
  order(col: string, o?: { ascending: boolean }): Query
  limit(n: number): Query
  eq(col: string, v: string): Query
  insert(rows: object | object[]): Query
  update(row: object): Query
  single(): Query
}
export interface Client {
  from(table: string): Query
  rpc(fn: string): PromiseLike<{ data: unknown; error: Err }>
}

export type LiveData = {
  employees: Employee[]
  leaveRequests: LeaveRequest[]
  vacancies: Vacancy[]
  candidates: Candidate[]
  reviews: Review[]
  goals: Goal[]
  reviewCycle: { name: string; dueOffset: number } | null
  audit: AuditEvent[]
}
export const emptyData: LiveData = { employees: [], leaveRequests: [], vacancies: [], candidates: [], reviews: [], goals: [], reviewCycle: null, audit: [] }

/** Whole days from today (local midnight) to a YYYY-MM-DD date. The pages show dates as offsets from today. */
export function offsetFromToday(date: string, now = new Date()): number {
  const [y, m, d] = date.slice(0, 10).split('-').map(Number)
  const today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())
  return Math.round((Date.UTC(y, m - 1, d) - today) / 86_400_000)
}
export const dateFromOffset = (offset: number, now = new Date()): string => {
  const d = new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate() + offset))
  return d.toISOString().slice(0, 10)
}

type R = Record<string, unknown>
const s = (v: unknown) => String(v ?? '')

async function get(q: Query): Promise<R[]> {
  const { data, error } = await q
  if (error) throw new Error(error.message)
  return (data ?? []) as R[]
}
async function send(q: Query): Promise<void> {
  const { error } = await q
  if (error) throw new Error(error.message)
}

export function shape(rows: { employees: R[]; leave: R[]; vacancies: R[]; candidates: R[]; cycles: R[]; reviews: R[]; goals: R[]; audit: R[] }, now = new Date()): LiveData {
  const employees = rows.employees.map((r): Employee => ({
    id: s(r.id), name: s(r.name), title: s(r.title), department: s(r.department), location: s(r.location),
    startDate: s(r.start_date).slice(0, 10), status: s(r.status) as Employee['status'], email: s(r.email),
  }))
  const cycle = [...rows.cycles].sort((a, b) => s(b.due_on).localeCompare(s(a.due_on)))[0]
  return {
    employees,
    leaveRequests: rows.leave.map((r): LeaveRequest => ({
      id: s(r.id), employeeId: s(r.employee_id), type: s(r.type) as LeaveRequest['type'], startOffset: offsetFromToday(s(r.start_date), now),
      days: Number(r.days), status: s(r.status) as LeaveRequest['status'], note: s(r.note),
    })),
    vacancies: rows.vacancies.map((r): Vacancy => ({
      id: s(r.id), title: s(r.title), department: s(r.department), location: s(r.location), openedOffset: offsetFromToday(s(r.opened_on), now), status: s(r.status) as Vacancy['status'],
    })),
    candidates: rows.candidates.map((r): Candidate => ({
      id: s(r.id), name: s(r.name), vacancyId: s(r.vacancy_id), stage: s(r.stage) as Stage, source: s(r.source), rating: Number(r.rating), appliedOffset: offsetFromToday(s(r.applied_on), now),
    })),
    reviews: cycle ? rows.reviews.filter(r => r.cycle_id === cycle.id).map((r): Review => ({
      employeeId: s(r.employee_id), stage: s(r.stage) as Review['stage'], rating: r.rating == null ? null : Number(r.rating),
    })) : [],
    goals: rows.goals.map((r): Goal => ({
      id: s(r.id), employeeId: s(r.employee_id), title: s(r.title), progress: Number(r.progress), dueOffset: offsetFromToday(s(r.due_on), now), status: s(r.status) as Goal['status'],
    })),
    reviewCycle: cycle ? { name: s(cycle.name), dueOffset: offsetFromToday(s(cycle.due_on), now) } : null,
    audit: rows.audit.map((r): AuditEvent => ({
      id: s(r.id), at: s(r.at), actor: s(r.actor), action: s(r.action), entityType: s(r.entity_type), entityId: r.entity_id == null ? null : s(r.entity_id), detail: s(r.detail),
    })),
  }
}

/** Loads everything the person is allowed to see. Only the Owner can read the audit log; for others it is skipped. */
export async function fetchAll(c: Client, isOwner: boolean, now = new Date()): Promise<LiveData> {
  const t = (name: string, order: string, asc = true) => get(c.from(name).select('*').order(order, { ascending: asc }))
  const [employees, leave, vacancies, candidates, cycles, reviews, goals, audit] = await Promise.all([
    t('hr_employees', 'name'), t('hr_leave_requests', 'created_at', false), t('hr_vacancies', 'opened_on', false), t('hr_candidates', 'applied_on'),
    t('hr_review_cycles', 'due_on', false), t('hr_reviews', 'employee_id'), t('hr_goals', 'due_on'),
    isOwner ? get(c.from('hr_audit').select('*').order('id', { ascending: false }).limit(200)) : Promise.resolve([] as R[]),
  ])
  return shape({ employees, leave, vacancies, candidates, cycles, reviews, goals, audit }, now)
}

export type NewEmployee = { first: string; last: string; title: string; department: string; location: string; startDate: string }

/** The work email is built here from the existing ones; the database refuses a duplicate if two people add at once. */
export async function addEmployee(c: Client, input: NewEmployee, domain: string, existing: string[]): Promise<string> {
  const email = generateOrgEmail(input.first, input.last, domain, existing)
  await send(c.from('hr_employees').insert({
    name: `${input.first.trim()} ${input.last.trim()}`, title: input.title.trim(), department: input.department, location: input.location, start_date: input.startDate, email,
  }))
  return email
}
export const decideLeave = (c: Client, id: string, status: 'Approved' | 'Declined') => send(c.from('hr_leave_requests').update({ status }).eq('id', id))
export const addLeave = (c: Client, r: { employeeId: string; type: string; startDate: string; days: number; note: string }) =>
  send(c.from('hr_leave_requests').insert({ employee_id: r.employeeId, type: r.type, start_date: r.startDate, days: r.days, note: r.note.trim() }))
export const advanceCandidate = (c: Client, id: string, next: Stage) => send(c.from('hr_candidates').update({ stage: next }).eq('id', id))
export const addVacancy = (c: Client, v: { title: string; department: string; location: string }) =>
  send(c.from('hr_vacancies').insert({ title: v.title.trim(), department: v.department, location: v.location }))
export const addCandidate = (c: Client, v: { vacancyId: string; name: string; source: string; rating: number }) =>
  send(c.from('hr_candidates').insert({ vacancy_id: v.vacancyId, name: v.name.trim(), source: v.source.trim(), rating: v.rating }))
export async function logExport(c: Client): Promise<void> {
  const { error } = await c.rpc('hr_log_export')
  if (error) throw new Error(error.message)
}
