import { ChartNoAxesCombined, ShieldCheck, Activity } from 'lucide-react'
import { isSupabaseConfigured } from '../lib/supabase'
import { activity, addDays, departments, employees, leaveRequests } from '../demo/data'
import { useDemo } from '../demo/useDemo'

export default function Dashboard() {
  const demo = useDemo()
  const today = addDays(0).getTime()
  const onLeave = leaveRequests.filter(r => r.status === 'Approved' && addDays(r.startOffset).getTime() <= today && today <= addDays(r.startOffset + r.days - 1).getTime()).length
  const metrics = demo ? [
    ['Employees', String(employees.length), 'Active employee records'],
    ['On leave today', String(onLeave), 'Based on approved leave'],
    ['Pending approvals', String(leaveRequests.filter(r => r.status === 'Pending').length), 'Requests awaiting action'],
    ['Departments', String(departments.length), 'Organisation structure'],
  ] : [
    ['Employees', '—', 'Active employee records'],
    ['On leave today', '—', 'Based on approved leave'],
    ['Pending approvals', '—', 'Requests awaiting action'],
    ['Departments', '—', 'Organisation structure'],
  ]
  const byDept = departments.map(d => [d, employees.filter(e => e.department === d).length] as const)
  const max = Math.max(...byDept.map(([, n]) => n))

  return <>
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div><p className="eyebrow mb-2">People operations</p><h1 className="headline">Dashboard</h1><p className="mt-2 text-sm text-slate-400">A clear view of your organisation's workforce.</p></div>
      <button className="btn-primary">+ Add employee</button>
    </div>
    {demo && <div className="mb-6 rounded-xl border border-neon/30 bg-neon/10 p-4 text-sm text-cyan-100"><strong>Demo mode.</strong> All people and leave records shown are fictional sample data.</div>}
    {!demo && !isSupabaseConfigured && <div className="mb-6 rounded-xl border border-amber-400/30 bg-amber-400/10 p-4 text-sm text-amber-200"><strong>Supabase is not connected.</strong> Add your project URL and anon key to .env.local. Metrics are intentionally blank until connected to live data.</div>}
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {metrics.map(([label, value, note]) => <div key={label} className="glass glass-hover p-5"><p className="eyebrow">{label}</p><p className="mt-4 bg-gradient-to-r from-neon to-ion bg-clip-text font-mono text-4xl font-semibold text-transparent">{value}</p><p className="mt-1 text-xs text-slate-500">{note}</p></div>)}
    </div>
    <div className="mt-6 grid gap-6 xl:grid-cols-[1.4fr_1fr]">
      <div className="glass p-5"><h2 className="font-semibold text-white">{demo ? 'Headcount by department' : 'Workforce activity'}</h2>
        {demo ? <div className="mt-5 space-y-4">{byDept.map(([d, n]) => <div key={d}>
          <div className="mb-1 flex justify-between text-sm"><span className="text-slate-300">{d}</span><span className="font-mono text-neon">{n}</span></div>
          <div className="h-2 overflow-hidden rounded-full bg-white/5"><div className="h-full rounded-full bg-gradient-to-r from-neon to-ion shadow-[0_0_12px_rgba(34,211,238,0.6)]" style={{ width: `${(n / max) * 100}%` }} /></div></div>)}</div>
        : <div className="mt-5 grid min-h-48 place-items-center rounded-lg border border-dashed border-neon/30 bg-neon/[0.03] p-6 text-center"><div><ChartNoAxesCombined className="mx-auto mb-3 text-neon" size={30} /><p className="font-medium text-slate-200">No live activity yet</p><p className="mt-1 text-sm text-slate-400">Connect the database and implement reporting queries to display activity.</p></div></div>}
      </div>
      <div className="glass p-5"><h2 className="font-semibold text-white">{demo ? 'Recent activity' : 'Platform foundations'}</h2>
        <div className="mt-4 space-y-3 text-sm text-slate-300">
          {(demo ? activity : ['Tenant-aware database model', 'South African locale defaults', 'Module implementation plan', 'Security review checklist']).map(t =>
            <div key={t} className="flex items-start gap-2">{demo ? <Activity className="mt-0.5 shrink-0 text-neon" size={16} /> : <ShieldCheck className="shrink-0 text-neon" size={17} />} {t}</div>)}
        </div></div>
    </div>
  </>
}
