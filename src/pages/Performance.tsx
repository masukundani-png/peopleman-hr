import { useState } from 'react'
import { Star } from 'lucide-react'
import { addDays, fmtDate, type ReviewStage } from '../demo/data'
import { useHr } from '../live/useHr'
import SyncBanner from '../components/SyncBanner'
import { useScope } from '../demo/ViewAs'
import EmptyState from '../components/EmptyState'

const stageBadge: Record<ReviewStage, string> = {
  'Self-assessment': 'border-slate-400/30 bg-slate-400/10 text-slate-300',
  'Manager review': 'border-amber-400/30 bg-amber-400/10 text-amber-300',
  Completed: 'border-emerald-400/30 bg-emerald-400/10 text-emerald-300',
}
const goalBadge = {
  'On track': 'border-emerald-400/30 bg-emerald-400/10 text-emerald-300',
  'At risk': 'border-rose-400/30 bg-rose-400/10 text-rose-300',
  Complete: 'border-violet-400/30 bg-violet-400/10 text-violet-300',
}

export default function Performance() {
  const hr = useHr()
  const demo = hr.mode === 'demo'
  const { department: sd } = useScope()
  const employeeById = (id: string) => hr.employees.find(e => e.id === id)
  const reviewCycle = hr.reviewCycle
  const allReviews = hr.reviews
  const allGoals = hr.goals
  const inScope = (id: string) => !sd || employeeById(id)?.department === sd
  const reviews = allReviews.filter(r => inScope(r.employeeId))
  const goals = allGoals.filter(g => inScope(g.employeeId))
  const [tab, setTab] = useState<'reviews' | 'goals'>('reviews')
  const done = reviews.filter(r => r.stage === 'Completed')
  const avg = done.length ? done.reduce((s, r) => s + (r.rating ?? 0), 0) / done.length : 0
  const dist = [5, 4, 3, 2, 1].map(n => [n, done.filter(r => r.rating === n).length] as const)
  const maxDist = Math.max(1, ...dist.map(([, c]) => c))

  return <>
    <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
      <div><p className="eyebrow mb-2">KME workspace</p><h1 className="headline">Performance</h1>
        {hr.mode !== 'none' && reviewCycle && <p className="mt-2 text-sm text-slate-400">{reviewCycle.name} · closes {fmtDate(addDays(reviewCycle.dueOffset))}{demo ? ' · demo data' : ''}</p>}</div>
      {demo && <button className="btn-primary">+ New review cycle</button>}
    </div>
    <SyncBanner syncError={hr.syncError} error={hr.error} />
    {hr.mode === 'none' ? <EmptyState title={hr.error ? 'No access' : 'No review cycles yet'} text={hr.error ?? undefined} /> : !hr.loaded ? <p className="text-sm text-slate-400" role="status">Loading performance…</p> : !reviewCycle && !demo ? <EmptyState title="No review cycles yet" text="Review cycles, reviews and goals are added by the Owner in the database for now." /> : <>
      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[['Reviews completed', `${reviews.length ? Math.round(done.length / reviews.length * 100) : 0}%`], ['Awaiting manager', reviews.filter(r => r.stage === 'Manager review').length],
          ['Self-assessments open', reviews.filter(r => r.stage === 'Self-assessment').length], ['Average rating', avg.toFixed(1)]].map(([l, v]) =>
          <div key={l} className="glass glass-hover p-5"><p className="eyebrow">{l}</p><p className="mt-3 bg-gradient-to-r from-neon to-ion bg-clip-text font-mono text-4xl font-semibold text-transparent">{v}</p></div>)}
      </div>

      <div className="mb-6 grid gap-6 xl:grid-cols-[1fr_1.6fr]">
        <div className="glass p-5"><h2 className="font-semibold text-white">Rating distribution</h2>
          <div className="mt-4 space-y-3">{dist.map(([n, c]) => <div key={n} className="flex items-center gap-3 text-sm">
            <span className="flex w-16 items-center gap-1 font-mono text-slate-300">{n}<Star size={12} className="fill-neon text-neon" /></span>
            <div className="h-2 flex-1 overflow-hidden rounded-full bg-white/5"><div className="h-full rounded-full bg-gradient-to-r from-neon to-ion" style={{ width: `${(c / maxDist) * 100}%` }} /></div>
            <span className="w-5 text-right font-mono text-neon">{c}</span></div>)}</div>
          <p className="mt-4 text-xs text-slate-500">Based on {done.length} completed reviews.</p></div>
        <div className="glass p-5"><h2 className="font-semibold text-white">Goals at risk</h2>
          <div className="mt-4 space-y-3">{goals.filter(g => g.status === 'At risk').map(g => <div key={g.id} className="rounded-xl border border-rose-400/20 bg-rose-400/[0.04] p-3">
            <div className="text-sm font-medium text-white">{g.title}</div><div className="mt-1 text-xs text-slate-400">{employeeById(g.employeeId)?.name} · due {fmtDate(addDays(g.dueOffset))} · {g.progress}% complete</div></div>)}</div></div>
      </div>

      <div className="mb-4 flex gap-2" role="tablist">{(['reviews', 'goals'] as const).map(t =>
        <button key={t} role="tab" aria-selected={tab === t} onClick={() => setTab(t)} className={`rounded-lg border px-4 py-2 text-sm capitalize transition ${tab === t ? 'border-neon/40 bg-neon/10 text-neon' : 'border-white/10 text-slate-400 hover:text-white'}`}>{t}</button>)}</div>

      {tab === 'reviews' ? <div className="glass overflow-x-auto"><table className="w-full min-w-[620px] text-left text-sm">
        <thead><tr className="border-b border-white/10">{['Employee', 'Department', 'Stage', 'Rating'].map(h => <th key={h} className="eyebrow px-5 py-3 font-normal">{h}</th>)}</tr></thead>
        <tbody>{reviews.map(r => { const e = employeeById(r.employeeId); if (!e) return null; return <tr key={r.employeeId} className="border-b border-white/5 last:border-0 hover:bg-white/[0.03]">
          <td className="px-5 py-3"><div className="font-medium text-white">{e.name}</div><div className="text-xs text-slate-500">{e.title}</div></td>
          <td className="px-5 py-3 text-slate-300">{e.department}</td>
          <td className="px-5 py-3"><span className={`rounded-full border px-2.5 py-1 text-xs ${stageBadge[r.stage]}`}>{r.stage}</span></td>
          <td className="px-5 py-3">{r.rating ? <span className="flex" aria-label={`${r.rating} of 5`}>{Array.from({ length: 5 }, (_, i) => <Star key={i} size={14} className={i < r.rating! ? 'fill-neon text-neon' : 'text-slate-700'} />)}</span> : <span className="text-slate-600">—</span>}</td></tr> })}</tbody>
      </table></div>
      : <div className="glass divide-y divide-white/5">{goals.map(g => <div key={g.id} className="p-5">
        <div className="flex flex-wrap items-start justify-between gap-3"><div><div className="font-medium text-white">{g.title}</div>
          <div className="mt-1 text-xs text-slate-400">{employeeById(g.employeeId)?.name} · due {fmtDate(addDays(g.dueOffset))}</div></div>
          <span className={`rounded-full border px-2.5 py-1 text-xs ${goalBadge[g.status]}`}>{g.status}</span></div>
        <div className="mt-3 flex items-center gap-3"><div className="h-2 flex-1 overflow-hidden rounded-full bg-white/5"><div className="h-full rounded-full bg-gradient-to-r from-neon to-ion shadow-[0_0_12px_rgba(34,211,238,0.5)]" style={{ width: `${g.progress}%` }} /></div>
          <span className="w-10 text-right font-mono text-xs text-neon">{g.progress}%</span></div></div>)}</div>}
    </>}
  </>
}
