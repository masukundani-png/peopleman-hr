import { useMemo, useState } from 'react'
import { Lock } from 'lucide-react'
import { actionLabel, entityTypes, filterAuditEvents } from '../lib/audit'
import { useHr } from '../live/useHr'
import { useScope } from '../demo/ViewAs'
import EmptyState from '../components/EmptyState'

const when = (iso: string) => new Intl.DateTimeFormat('en-ZA', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Africa/Johannesburg' }).format(new Date(iso))

export default function AuditLog() {
  const hr = useHr()
  const demo = hr.mode === 'demo'
  const { isManager } = useScope()
  const [q, setQ] = useState('')
  const [type, setType] = useState('')
  const all = hr.audit
  const rows = useMemo(() => filterAuditEvents(all, { q, entityType: type }), [all, q, type])

  return <>
    <div className="mb-7"><p className="eyebrow mb-2">KME workspace</p><h1 className="headline">Audit log</h1>
      <p className="mt-2 text-sm text-slate-400">Approvals, record changes and balance adjustments, newest first. Entries cannot be edited or deleted.{demo && ' Demo data: new events appear as you act in other modules.'}</p></div>
    {hr.mode === 'none' ? <EmptyState title={hr.error ? 'No access' : 'No audit events to show'} text={hr.error ?? undefined} /> :
     isManager ? <EmptyState title="Restricted" text="The audit log is visible to the Owner only." /> :
     !hr.loaded ? <p className="text-sm text-slate-400" role="status">Loading audit log…</p> :
     hr.error ? <p className="glass border-rose-400/30 p-4 text-sm text-rose-300" role="alert">Could not load the audit log. {hr.error}</p> :
     all.length === 0 ? <EmptyState title="No audit events to show" /> : <>
      <div className="mb-4 flex flex-wrap gap-3">
        <input className="input-field min-w-56 flex-1" type="search" placeholder="Search person, action or detail" aria-label="Search audit log" value={q} onChange={e => setQ(e.target.value)} />
        <select className="input-field" aria-label="Filter by record type" value={type} onChange={e => setType(e.target.value)}>
          <option value="">All record types</option>{entityTypes(all).map(t => <option key={t} value={t}>{t.replace(/_/g, ' ')}</option>)}</select>
      </div>
      <div className="glass overflow-x-auto">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead><tr className="border-b border-white/10">{['When', 'Who', 'Action', 'Record', 'Detail'].map(h => <th key={h} className="eyebrow px-5 py-3 font-normal">{h}</th>)}</tr></thead>
          <tbody>{rows.map(e => <tr key={e.id} className="border-b border-white/5 last:border-0 hover:bg-white/[0.03]">
            <td className="whitespace-nowrap px-5 py-3 font-mono text-xs text-slate-400">{when(e.at)}</td>
            <td className="px-5 py-3 text-white">{e.actor}</td>
            <td className="px-5 py-3 text-neon">{actionLabel(e.action)}</td>
            <td className="px-5 py-3 text-slate-300">{e.entityType.replace(/_/g, ' ')}{e.entityId && <span className="ml-1 font-mono text-xs text-slate-500">{e.entityId.length > 12 ? e.entityId.slice(0, 8) : e.entityId}</span>}</td>
            <td className="px-5 py-3 text-slate-400">{e.detail || '—'}</td></tr>)}
            {rows.length === 0 && <tr><td colSpan={5} className="px-5 py-6 text-center text-slate-500">No events match. Clear the search or choose another record type.</td></tr>}</tbody>
        </table>
      </div>
      <p className="mt-3 flex items-center gap-2 text-xs text-slate-500"><Lock size={12} /> Showing the latest {rows.length} of {all.length} events. Visible to the Owner only.</p></>}
  </>
}
