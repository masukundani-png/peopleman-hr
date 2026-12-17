import { Download, Lock } from 'lucide-react'
import { departments, stages } from '../demo/data'
import { approvedLeaveDaysByType, averageTenureYears, countBy, joinersByYear, percent, toCsv, type Count } from '../lib/reports'
import { recordAudit } from '../demo/audit'
import { useHr } from '../live/useHr'
import SyncBanner from '../components/SyncBanner'
import { useScope } from '../demo/ViewAs'
import EmptyState from '../components/EmptyState'

function Bars({ title, rows, note }: { title: string; rows: Count[]; note?: string }) {
  const max = Math.max(1, ...rows.map(([, n]) => n))
  return <section className="glass p-5"><h2 className="font-semibold text-white">{title}</h2>
    {note && <p className="mt-1 text-xs text-slate-500">{note}</p>}
    <div className="mt-4 space-y-3">{rows.length === 0 ? <p className="text-sm text-slate-500">Nothing to show for this view.</p> : rows.map(([l, n]) => <div key={l}>
      <div className="mb-1 flex justify-between text-sm"><span className="text-slate-300">{l}</span><span className="font-mono text-neon">{n}</span></div>
      <div className="h-2 overflow-hidden rounded-full bg-white/5"><div className="h-full rounded-full bg-gradient-to-r from-neon to-ion shadow-[0_0_12px_rgba(34,211,238,0.6)]" style={{ width: `${(n / max) * 100}%` }} /></div></div>)}</div>
  </section>
}

export default function Reports() {
  const hr = useHr()
  const demo = hr.mode === 'demo'
  const { department: sd, isManager, viewerName } = useScope()
  const { employees: allEmployees, leaveRequests: allLeave, candidates, vacancies, reviews } = hr
  const employeeById = (id: string) => hr.employees.find(e => e.id === id)
  const header = <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
    <div><p className="eyebrow mb-2">KME workspace</p><h1 className="headline">Reports</h1>
      {demo && <p className="mt-2 text-sm text-slate-400">{sd ? `${sd} department only` : 'Whole organisation'} · fictional demo data</p>}</div></div>
  if (hr.mode === 'none') return <>{header}<EmptyState title={hr.error ? 'No access' : 'No report data yet'} text={hr.error ?? 'Sign in to see reports.'} /></>
  if (!hr.loaded) return <>{header}<p className="text-sm text-slate-400" role="status">Loading reports…</p></>

  const emps = allEmployees.filter(e => !sd || e.department === sd)
  const ids = new Set(emps.map(e => e.id))
  const leave = allLeave.filter(r => ids.has(r.employeeId) || !employeeById(r.employeeId))
  const vacs = vacancies.filter(v => !sd || v.department === sd)
  const cands = candidates.filter(c => vacs.some(v => v.id === c.vacancyId))
  const revs = reviews.filter(r => ids.has(r.employeeId))
  const done = revs.filter(r => r.stage === 'Completed').length
  const now = new Date()
  const joiners = joinersByYear(emps.map(e => e.startDate), now)
  const leaveDays = approvedLeaveDaysByType(leave)
  const headcount = sd ? countBy(emps, e => e.location) : countBy(emps, e => e.department, departments)
  const status = countBy(emps, e => e.status, ['Active', 'On leave', 'Probation'])
  const pipeline = countBy(cands, c => c.stage, stages)
  const reviewRows = countBy(revs, r => r.stage, ['Self-assessment', 'Manager review', 'Completed'])
  const sum = (rows: Count[]) => rows.reduce((s, [, n]) => s + n, 0)
  const canExport = !isManager

  const exportCsv = () => {
    const csv = toCsv([['Report', 'Group', 'Count'],
      ...headcount.map(([l, n]) => ['Headcount', l, n] as const), ...status.map(([l, n]) => ['Employment status', l, n] as const),
      ...joiners.map(([l, n]) => ['Joiners per year', l, n] as const), ...leaveDays.map(([l, n]) => ['Approved leave days', l, n] as const),
      ...pipeline.map(([l, n]) => ['Recruitment pipeline', l, n] as const), ...reviewRows.map(([l, n]) => ['Review completion', l, n] as const)])
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }))
    const a = document.createElement('a'); a.href = url; a.download = 'kme-hr-summary.csv'; a.click(); URL.revokeObjectURL(url)
    if (demo) recordAudit({ actor: viewerName, action: 'report_exported', entityType: 'report', entityId: null, detail: 'HR summary (CSV), aggregate counts only' })
    else void hr.actions.logExport()
  }

  return <>
    <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
      <div><p className="eyebrow mb-2">KME workspace</p><h1 className="headline">Reports</h1>
        <p className="mt-2 text-sm text-slate-400">{sd ? `${sd} department only` : 'Whole organisation'} · {demo ? 'fictional demo data · figures reflect the starting data, not changes made in this session' : 'live data'}</p></div>
      <button className="btn-primary inline-flex items-center gap-2 disabled:cursor-not-allowed disabled:opacity-40" disabled={!canExport} onClick={exportCsv}
        title={canExport ? 'Download aggregate counts as CSV. The export is recorded in the audit log.' : 'Exports are limited to HR administrators'}>
        {canExport ? <Download size={16} /> : <Lock size={16} />} Export summary (CSV)</button>
    </div>
    <SyncBanner syncError={hr.syncError} error={hr.error} />
    <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {[['Headcount', emps.length], ['Average tenure (years)', averageTenureYears(emps.map(e => e.startDate), now)], ['Approved leave days', sum(leaveDays)], ['Reviews completed', `${percent(done, revs.length)}%`]].map(([l, v]) =>
        <div key={l} className="glass glass-hover p-5"><p className="eyebrow">{l}</p><p className="mt-3 bg-gradient-to-r from-neon to-ion bg-clip-text font-mono text-4xl font-semibold text-transparent">{v}</p></div>)}
    </div>
    <div className="grid gap-6 lg:grid-cols-2">
      <Bars title={sd ? 'Headcount by location' : 'Headcount by department'} rows={headcount} />
      <Bars title="Employment status" rows={status} />
      <Bars title="Joiners per year" rows={joiners} note="By start date. Leavers are not tracked yet." />
      <Bars title="Approved leave days by type" rows={leaveDays} />
      <Bars title="Recruitment pipeline" rows={pipeline} note={`${vacs.filter(v => v.status === 'Open').length} open vacancies`} />
      <Bars title="Review completion" rows={reviewRows} note={hr.reviewCycle?.name ?? 'No review cycle yet'} />
    </div>
    <p className="mt-6 text-xs text-slate-500">Attendance reporting will appear once attendance data exists. Exports are limited to the Owner and every export is logged.</p>
  </>
}
