import { useState } from 'react'
import { Check, X } from 'lucide-react'
import { addDays, employeeById, fmtDate, leaveRequests, type LeaveRequest } from '../demo/data'
import { useDemo } from '../demo/useDemo'
import { useScope } from '../demo/ViewAs'
import { recordAudit } from '../demo/audit'
import EmptyState from '../components/EmptyState'

const badge: Record<LeaveRequest['status'], string> = {
  Pending: 'border-amber-400/30 bg-amber-400/10 text-amber-300',
  Approved: 'border-emerald-400/30 bg-emerald-400/10 text-emerald-300',
  Declined: 'border-rose-400/30 bg-rose-400/10 text-rose-300',
}

export default function Leave() {
  const demo = useDemo()
  const { department: sd, viewerName } = useScope()
  const [all, setItems] = useState(leaveRequests)
  const items = all.filter(r => !sd || employeeById(r.employeeId)?.department === sd)
  const decide = (id: string, status: 'Approved' | 'Declined') => {
    const r = all.find(x => x.id === id); if (!r || r.status !== 'Pending') return
    setItems(list => list.map(x => x.id === id ? { ...x, status } : x))
    recordAudit({ actor: viewerName, action: status === 'Approved' ? 'leave_request_approved' : 'leave_request_rejected', entityType: 'leave_request', entityId: id, detail: `${employeeById(r.employeeId)?.name} · ${r.type} · ${r.days} day${r.days > 1 ? 's' : ''}` })
  }
  const count = (s: LeaveRequest['status']) => items.filter(r => r.status === s).length
  const today = addDays(0).getTime()
  const onLeaveToday = items.filter(r => r.status === 'Approved' && addDays(r.startOffset).getTime() <= today && today <= addDays(r.startOffset + r.days - 1).getTime()).length

  return <>
    <div className="mb-7"><p className="eyebrow mb-2">KME workspace</p><h1 className="headline">Leave management</h1>
      {demo && <p className="mt-2 text-sm text-slate-400">Approve or decline requests below · demo data, changes reset on refresh</p>}</div>
    {!demo ? <EmptyState title="No leave requests yet" /> : <>
      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        {[['Pending approval', count('Pending')], ['On leave today', onLeaveToday], ['Approved this period', count('Approved')]].map(([l, v]) =>
          <div key={l} className="glass glass-hover p-5"><p className="eyebrow">{l}</p><p className="mt-3 bg-gradient-to-r from-neon to-ion bg-clip-text font-mono text-4xl font-semibold text-transparent">{v}</p></div>)}
      </div>
      <div className="glass divide-y divide-white/5">
        {items.map(r => { const e = employeeById(r.employeeId)!; const start = addDays(r.startOffset); const end = addDays(r.startOffset + r.days - 1)
          return <div key={r.id} className="flex flex-wrap items-center justify-between gap-4 p-5">
            <div className="min-w-56"><div className="font-medium text-white">{e.name} <span className="font-normal text-slate-500">· {e.department}</span></div>
              <div className="mt-1 text-sm text-slate-400">{r.type} · {r.days} day{r.days > 1 ? 's' : ''}{r.note && ` · ${r.note}`}</div></div>
            <div className="font-mono text-xs text-slate-400">{fmtDate(start)} → {fmtDate(end)}</div>
            <div className="flex items-center gap-2">
              <span className={`rounded-full border px-2.5 py-1 text-xs ${badge[r.status]}`}>{r.status}</span>
              {r.status === 'Pending' && <>
                <button aria-label={`Approve ${e.name}`} onClick={() => decide(r.id, 'Approved')} className="grid h-8 w-8 place-items-center rounded-lg border border-emerald-400/30 text-emerald-300 transition hover:bg-emerald-400/10"><Check size={16} /></button>
                <button aria-label={`Decline ${e.name}`} onClick={() => decide(r.id, 'Declined')} className="grid h-8 w-8 place-items-center rounded-lg border border-rose-400/30 text-rose-300 transition hover:bg-rose-400/10"><X size={16} /></button></>}
            </div></div> })}
      </div></>}
  </>
}
