import { describe, expect, it } from 'vitest'
import { addEmployee, advanceCandidate, dateFromOffset, decideLeave, fetchAll, logExport, offsetFromToday, type Client, type Query } from './remote'

type Call = { table: string; op: string; arg?: unknown; filters: Record<string, string> }

/** A fake Supabase client: returns canned rows per table and records writes. `fail` makes a table's write return an error. */
function fake(tables: Record<string, object[]>, fail: Record<string, string> = {}) {
  const calls: Call[] = []
  const client: Client = {
    from(table) {
      const call: Call = { table, op: 'select', filters: {} }
      const q: Query = {
        select: () => q, order: () => q, limit: () => q, single: () => q,
        eq: (c, v) => { call.filters[c] = v; return q },
        insert: rows => { call.op = 'insert'; call.arg = rows; return q },
        update: row => { call.op = 'update'; call.arg = row; return q },
        then: (res, rej) => {
          calls.push(call)
          const error = call.op !== 'select' && fail[table] ? { message: fail[table] } : null
          return Promise.resolve({ data: call.op === 'select' ? tables[table] ?? [] : null, error }).then(res, rej)
        },
      }
      return q
    },
    rpc: fn => { calls.push({ table: fn, op: 'rpc', filters: {} }); return Promise.resolve({ data: null, error: fail[fn] ? { message: fail[fn] } : null }) },
  }
  return { client, calls }
}

const NOW = new Date(2026, 11, 17, 15, 0)

describe('dates', () => {
  it('turns dates into offsets from today and back', () => {
    expect(offsetFromToday('2026-12-17', NOW)).toBe(0)
    expect(offsetFromToday('2026-12-20', NOW)).toBe(3)
    expect(offsetFromToday('2026-12-10', NOW)).toBe(-7)
    expect(dateFromOffset(3, NOW)).toBe('2026-12-20')
  })
})

describe('fetchAll', () => {
  const tables = {
    hr_employees: [{ id: 'e1', name: 'Thandi M', title: 'Head', department: 'Operations', location: 'Durban', start_date: '2024-01-01', status: 'Active', email: 't@x.co' }],
    hr_leave_requests: [{ id: 'l1', employee_id: 'e1', type: 'Annual', start_date: '2026-12-20', days: 5, status: 'Pending', note: '' }],
    hr_vacancies: [{ id: 'v1', title: 'Dev', department: 'Engineering', location: 'Cape Town', opened_on: '2026-12-10', status: 'Open' }],
    hr_candidates: [{ id: 'c1', vacancy_id: 'v1', name: 'Mpho', stage: 'Applied', source: 'LinkedIn', rating: 4, applied_on: '2026-12-15' }],
    hr_review_cycles: [{ id: 'old', name: 'H1', due_on: '2026-06-30' }, { id: 'cy', name: 'H2', due_on: '2026-12-31' }],
    hr_reviews: [{ cycle_id: 'cy', employee_id: 'e1', stage: 'Completed', rating: 4 }, { cycle_id: 'old', employee_id: 'e1', stage: 'Completed', rating: 2 }],
    hr_goals: [{ id: 'g1', employee_id: 'e1', title: 'Ship', progress: 40, due_on: '2026-12-27', status: 'At risk' }],
    hr_audit: [{ id: 7, at: '2026-12-16T10:00:00Z', actor: 'Olivia', action: 'employee_created', entity_type: 'employee', entity_id: 'e1', detail: 'Added Thandi M' }],
  }
  it('maps rows to the shapes the pages use, with dates as offsets and the latest review cycle only', async () => {
    const d = await fetchAll(fake(tables).client, true, NOW)
    expect(d.employees[0]).toMatchObject({ id: 'e1', startDate: '2024-01-01', status: 'Active' })
    expect(d.leaveRequests[0]).toMatchObject({ employeeId: 'e1', startOffset: 3, days: 5 })
    expect(d.vacancies[0].openedOffset).toBe(-7)
    expect(d.candidates[0]).toMatchObject({ vacancyId: 'v1', appliedOffset: -2, rating: 4 })
    expect(d.reviewCycle).toEqual({ name: 'H2', dueOffset: 14 })
    expect(d.reviews).toEqual([{ employeeId: 'e1', stage: 'Completed', rating: 4 }])
    expect(d.goals[0].dueOffset).toBe(10)
    expect(d.audit[0]).toMatchObject({ id: '7', entityType: 'employee', actor: 'Olivia' })
  })
  it('does not ask for the audit log unless the person is the Owner', async () => {
    const f = fake(tables)
    const d = await fetchAll(f.client, false, NOW)
    expect(d.audit).toEqual([])
    expect(f.calls.some(c => c.table === 'hr_audit')).toBe(false)
  })
  it('throws the database message when a read is refused', async () => {
    const bad: Client = { ...fake(tables).client, from: () => { const q = { select: () => q, order: () => q, limit: () => q, then: (r: (v: unknown) => unknown) => Promise.resolve({ data: null, error: { message: 'permission denied' } }).then(r) }; return q as unknown as Query } }
    await expect(fetchAll(bad, true, NOW)).rejects.toThrow('permission denied')
  })
})

describe('writes', () => {
  it('builds a unique work email and sends only the fields the person typed', async () => {
    const f = fake({})
    const email = await addEmployee(f.client, { first: 'Thandi', last: 'Mokoena', title: ' Head ', department: 'Operations', location: 'Durban', startDate: '2026-12-17' }, 'kme.example', ['thandim@kme.example'])
    expect(email).toBe('tmokoena@kme.example')
    expect(f.calls[0]).toMatchObject({ table: 'hr_employees', op: 'insert', arg: { name: 'Thandi Mokoena', title: 'Head', email: 'tmokoena@kme.example', start_date: '2026-12-17' } })
    expect(Object.keys(f.calls[0].arg as object)).not.toContain('status') // the database sets it
  })
  it('sends only the decision for leave and only the stage for a candidate', async () => {
    const f = fake({})
    await decideLeave(f.client, 'l1', 'Approved')
    await advanceCandidate(f.client, 'c1', 'Screening')
    expect(f.calls[0]).toMatchObject({ table: 'hr_leave_requests', op: 'update', arg: { status: 'Approved' }, filters: { id: 'l1' } })
    expect(f.calls[1]).toMatchObject({ table: 'hr_candidates', op: 'update', arg: { stage: 'Screening' }, filters: { id: 'c1' } })
  })
  it('throws the database message when a write is refused', async () => {
    const f = fake({}, { hr_leave_requests: 'You cannot decide your own leave request.', hr_log_export: 'Only the Owner can export reports.' })
    await expect(decideLeave(f.client, 'l1', 'Approved')).rejects.toThrow('your own leave')
    await expect(logExport(f.client)).rejects.toThrow('Only the Owner')
  })
})
