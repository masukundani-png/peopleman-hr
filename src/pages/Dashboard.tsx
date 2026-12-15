import { ChartNoAxesCombined, ShieldCheck } from 'lucide-react'
import { isSupabaseConfigured } from '../lib/supabase'

export default function Dashboard() {
  const metrics = [
    ['Employees', '—', 'Active employee records'],
    ['On leave today', '—', 'Based on approved leave'],
    ['Pending approvals', '—', 'Requests awaiting action'],
    ['Departments', '—', 'Organisation structure'],
  ]
  return <>
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div><p className="eyebrow mb-2">People operations</p><h1 className="headline">Dashboard</h1><p className="mt-2 text-sm text-slate-400">A clear view of your organisation's workforce.</p></div>
      <button className="btn-primary">+ Add employee</button>
    </div>
    {!isSupabaseConfigured && <div className="mb-6 rounded-xl border border-amber-400/30 bg-amber-400/10 p-4 text-sm text-amber-200"><strong>Supabase is not connected.</strong> Add your project URL and anon key to .env.local. Metrics are intentionally blank until connected to live data.</div>}
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {metrics.map(([label, value, note]) => <div key={label} className="glass glass-hover p-5"><p className="eyebrow">{label}</p><p className="mt-4 bg-gradient-to-r from-neon to-ion bg-clip-text font-mono text-4xl font-semibold text-transparent">{value}</p><p className="mt-1 text-xs text-slate-500">{note}</p></div>)}
    </div>
    <div className="mt-6 grid gap-6 xl:grid-cols-[1.4fr_1fr]">
      <div className="glass p-5"><h2 className="font-semibold text-white">Workforce activity</h2><div className="mt-5 grid min-h-48 place-items-center rounded-lg border border-dashed border-neon/30 bg-neon/[0.03] p-6 text-center"><div><ChartNoAxesCombined className="mx-auto mb-3 text-neon" size={30} /><p className="font-medium text-slate-200">No live activity yet</p><p className="mt-1 text-sm text-slate-400">Connect the database and implement reporting queries to display activity.</p></div></div></div>
      <div className="glass p-5"><h2 className="font-semibold text-white">Platform foundations</h2><div className="mt-4 space-y-3 text-sm text-slate-300">{['Tenant-aware database model', 'South African locale defaults', 'Module implementation plan', 'Security review checklist'].map(t => <div key={t} className="flex items-center gap-2"><ShieldCheck className="text-neon" size={17} /> {t}</div>)}</div></div>
    </div>
  </>
}
