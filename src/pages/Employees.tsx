import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { Mail, Search, X, CheckCircle2 } from 'lucide-react'
import { departments, fmtDate, locations, type Employee } from '../demo/data'
import { useHr } from '../live/useHr'
import SyncBanner from '../components/SyncBanner'
import { useScope } from '../demo/ViewAs'
import { generateOrgEmail, slugPart } from '../lib/email'
import { brand } from '../brand'
import EmptyState from '../components/EmptyState'

const badge: Record<Employee['status'], string> = {
  Active: 'border-emerald-400/30 bg-emerald-400/10 text-emerald-300',
  'On leave': 'border-amber-400/30 bg-amber-400/10 text-amber-300',
  Probation: 'border-violet-400/30 bg-violet-400/10 text-violet-300',
}
const today = () => new Date().toISOString().slice(0, 10)

export default function Employees() {
  const hr = useHr()
  const { employees } = hr
  const demo = hr.mode === 'demo'
  const show = hr.mode !== 'none'
  const canAdd = demo || (hr.mode === 'live' && hr.role === 'Owner')
  const { department: sd, version, addEmployee } = useScope()
  const location = useLocation()
  const navigate = useNavigate()
  const [q, setQ] = useState('')
  const [dept, setDept] = useState('All')
  const [open, setOpen] = useState(false)
  const [created, setCreated] = useState<{ id?: string; name: string; email: string } | null>(null)

  useEffect(() => {
    if ((location.state as { add?: boolean } | null)?.add) { setOpen(true); navigate(location.pathname, { replace: true, state: null }) }
  }, [location, navigate])

  const total = employees.filter(e => !sd || e.department === sd).length
  const rows = useMemo(() => employees.filter(e =>
    (!sd || e.department === sd) && (dept === 'All' || e.department === dept) &&
    (`${e.name} ${e.title} ${e.location} ${e.email}`.toLowerCase().includes(q.toLowerCase()))),
  // eslint-disable-next-line react-hooks/exhaustive-deps
  [q, dept, sd, version, employees])

  return <>
    <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
      <div><p className="eyebrow mb-2">KME workspace</p><h1 className="headline">Employees</h1>
        {show && <p className="mt-2 text-sm text-slate-400">{rows.length} of {total} people{sd ? ` in ${sd}` : ''}{demo ? ' · demo data' : ''}</p>}</div>
      <button className="btn-primary disabled:cursor-not-allowed disabled:opacity-40" disabled={!canAdd} title={canAdd ? undefined : 'Only the Owner can add employees'} onClick={() => setOpen(true)}>+ Add employee</button>
    </div>
    <SyncBanner syncError={hr.syncError} error={hr.error} />
    {created && <div role="status" className="mb-5 flex items-start justify-between gap-3 rounded-xl border border-emerald-400/30 bg-emerald-400/10 p-4 text-sm text-emerald-200">
      <div className="flex gap-2"><CheckCircle2 size={18} className="mt-0.5 shrink-0" /><span><strong>{created.name}</strong> was added. Work email created: <span className="font-mono">{created.email}</span></span></div>
      <button aria-label="Dismiss" onClick={() => setCreated(null)}><X size={16} /></button></div>}
    {!show ? <EmptyState title={hr.error ? 'No access' : 'No employees yet'} text={hr.error ?? undefined} /> : !hr.loaded ? <p className="text-sm text-slate-400" role="status">Loading employees…</p> : <>
      <div className="mb-4 flex flex-wrap gap-3">
        <label className="relative min-w-60 flex-1"><Search size={16} className="absolute left-3 top-3.5 text-slate-500" />
          <input aria-label="Search employees" value={q} onChange={e => setQ(e.target.value)} placeholder="Search name, title, location or email" className="input-field !mt-0 pl-9" /></label>
        {!sd && <select aria-label="Department" value={dept} onChange={e => setDept(e.target.value)} className="input-field !mt-0 !w-auto">
          <option>All</option>{departments.map(d => <option key={d}>{d}</option>)}</select>}
      </div>
      <div className="glass overflow-x-auto">
        <table className="w-full min-w-[1000px] text-left text-sm">
          <thead><tr className="border-b border-white/10">{['Employee', 'Work email', 'Department', 'Location', 'Started', 'Status'].map(h => <th key={h} className="eyebrow px-5 py-3 font-normal">{h}</th>)}</tr></thead>
          <tbody>{rows.map(e => <tr key={e.id} className={`border-b border-white/5 transition last:border-0 hover:bg-white/[0.03] ${created?.id === e.id ? 'bg-neon/[0.06]' : ''}`}>
            <td className="min-w-56 px-5 py-3"><div className="flex items-center gap-3">
              <div className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-gradient-to-br from-neon/80 to-ion/80 text-xs font-semibold text-slate-950">{e.name.split(' ').map(p => p[0]).slice(0, 2).join('')}</div>
              <div><div className="font-medium text-white">{e.name}</div><div className="text-xs text-slate-500">{e.title}</div></div></div></td>
            <td className="px-5 py-3"><a href={`mailto:${e.email}`} className="inline-flex items-center gap-1.5 font-mono text-xs text-neon/90 hover:underline"><Mail size={12} />{e.email}</a></td>
            <td className="px-5 py-3 text-slate-300">{e.department}</td>
            <td className="px-5 py-3 text-slate-300">{e.location}</td>
            <td className="px-5 py-3 font-mono text-xs text-slate-400">{fmtDate(e.startDate)}</td>
            <td className="px-5 py-3"><span className={`rounded-full border px-2.5 py-1 text-xs ${badge[e.status]}`}>{e.status}</span></td>
          </tr>)}
          {rows.length === 0 && <tr><td colSpan={6} className="px-5 py-10 text-center text-slate-500">No employees match your filters.</td></tr>}</tbody>
        </table>
      </div></>}
    {open && <AddEmployeeDialog lockedDepartment={sd} existing={employees.map(e => e.email)} onClose={() => setOpen(false)} onCreate={async input => {
      if (demo) { const emp = addEmployee(input); setCreated(emp) }
      else { const email = await hr.actions.addEmployee(input); if (!email) return; setCreated({ name: `${input.first.trim()} ${input.last.trim()}`, email }) }
      setQ(''); setDept('All'); setOpen(false)
    }} />}
  </>
}

function AddEmployeeDialog({ lockedDepartment, existing, onClose, onCreate }: { lockedDepartment: string | null; existing: string[]; onClose: () => void; onCreate: (i: Parameters<ReturnType<typeof useScope>['addEmployee']>[0]) => Promise<void> | void }) {
  const [f, setF] = useState({ first: '', last: '', title: '', department: lockedDepartment ?? departments[0], location: locations[0] as string, startDate: today() })
  const [error, setError] = useState<string | null>(null)
  useEffect(() => { const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose(); window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k) }, [onClose])
  const set = (k: keyof typeof f) => (e: { target: { value: string } }) => setF(s => ({ ...s, [k]: e.target.value }))
  const ready = slugPart(f.first) && slugPart(f.last)
  const preview = ready ? generateOrgEmail(f.first, f.last, brand.emailDomain, existing) : null

  function submit(e: FormEvent) {
    e.preventDefault()
    if (!ready) return setError('Enter a first name and a last name.')
    if (!f.title.trim()) return setError('Enter a job title.')
    onCreate(f)
  }

  return <div className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-black/70 p-4 backdrop-blur-sm" onMouseDown={e => e.target === e.currentTarget && onClose()}>
    <form onSubmit={submit} role="dialog" aria-modal="true" aria-label="Add employee" className="glass !bg-navy/95 w-full max-w-lg p-6">
      <div className="mb-5 flex items-center justify-between"><h2 className="headline !text-xl">Add employee</h2><button type="button" aria-label="Close" onClick={onClose} className="text-slate-400 hover:text-white"><X size={18} /></button></div>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-sm"><span className="eyebrow !text-slate-400">First name</span><input autoFocus className="input-field" value={f.first} onChange={set('first')} /></label>
        <label className="block text-sm"><span className="eyebrow !text-slate-400">Last name</span><input className="input-field" value={f.last} onChange={set('last')} /></label>
        <label className="block text-sm sm:col-span-2"><span className="eyebrow !text-slate-400">Job title</span><input className="input-field" value={f.title} onChange={set('title')} /></label>
        <label className="block text-sm"><span className="eyebrow !text-slate-400">Department</span>
          <select className="input-field" value={f.department} onChange={set('department')} disabled={Boolean(lockedDepartment)}>{departments.map(d => <option key={d}>{d}</option>)}</select></label>
        <label className="block text-sm"><span className="eyebrow !text-slate-400">Location</span>
          <select className="input-field" value={f.location} onChange={set('location')}>{locations.map(l => <option key={l}>{l}</option>)}</select></label>
        <label className="block text-sm"><span className="eyebrow !text-slate-400">Start date</span><input type="date" className="input-field" value={f.startDate} onChange={set('startDate')} /></label>
      </div>
      <div className="mt-5 rounded-xl border border-neon/30 bg-neon/10 p-3 text-sm"><span className="eyebrow">Work email (auto-created)</span>
        <div className="mt-1 font-mono text-neon">{preview ?? `firstnamel@${brand.emailDomain}`}</div></div>
      {error && <p role="alert" className="mt-3 text-sm text-rose-400">{error}</p>}
      <div className="mt-6 flex justify-end gap-3"><button type="button" onClick={onClose} className="rounded-lg border border-white/10 px-4 py-2.5 text-sm text-slate-300 hover:bg-white/5">Cancel</button><button className="btn-primary">Add employee</button></div>
    </form>
  </div>
}
