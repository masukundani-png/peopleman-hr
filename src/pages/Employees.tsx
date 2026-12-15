import { useMemo, useState } from 'react'
import { Search } from 'lucide-react'
import { departments, employees, fmtDate, type Employee } from '../demo/data'
import { useDemo } from '../demo/useDemo'
import { useScope } from '../demo/ViewAs'
import EmptyState from '../components/EmptyState'

const badge: Record<Employee['status'], string> = {
  Active: 'border-emerald-400/30 bg-emerald-400/10 text-emerald-300',
  'On leave': 'border-amber-400/30 bg-amber-400/10 text-amber-300',
  Probation: 'border-violet-400/30 bg-violet-400/10 text-violet-300',
}

export default function Employees() {
  const demo = useDemo()
  const { department: sd } = useScope()
  const total = employees.filter(e => !sd || e.department === sd).length
  const [q, setQ] = useState('')
  const [dept, setDept] = useState('All')
  const rows = useMemo(() => employees.filter(e =>
    (!sd || e.department === sd) && (dept === 'All' || e.department === dept) &&
    (`${e.name} ${e.title} ${e.location}`.toLowerCase().includes(q.toLowerCase()))), [q, dept, sd])

  return <>
    <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
      <div><p className="eyebrow mb-2">KME workspace</p><h1 className="headline">Employees</h1>
        {demo && <p className="mt-2 text-sm text-slate-400">{rows.length} of {total} people{sd ? ` in ${sd}` : ''} · demo data</p>}</div>
      <button className="btn-primary">+ Add employee</button>
    </div>
    {!demo ? <EmptyState title="No employees yet" /> : <>
      <div className="mb-4 flex flex-wrap gap-3">
        <label className="relative min-w-60 flex-1"><Search size={16} className="absolute left-3 top-3.5 text-slate-500" />
          <input aria-label="Search employees" value={q} onChange={e => setQ(e.target.value)} placeholder="Search name, title or location" className="input-field !mt-0 pl-9" /></label>
        {!sd && <select aria-label="Department" value={dept} onChange={e => setDept(e.target.value)} className="input-field !mt-0 !w-auto">
          <option>All</option>{departments.map(d => <option key={d}>{d}</option>)}</select>}
      </div>
      <div className="glass overflow-x-auto">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead><tr className="border-b border-white/10">{['Employee', 'Department', 'Location', 'Started', 'Status'].map(h => <th key={h} className="eyebrow px-5 py-3 font-normal">{h}</th>)}</tr></thead>
          <tbody>{rows.map(e => <tr key={e.id} className="border-b border-white/5 transition last:border-0 hover:bg-white/[0.03]">
            <td className="px-5 py-3"><div className="flex items-center gap-3">
              <div className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-gradient-to-br from-neon/80 to-ion/80 text-xs font-semibold text-slate-950">{e.name.split(' ').map(p => p[0]).slice(0, 2).join('')}</div>
              <div><div className="font-medium text-white">{e.name}</div><div className="text-xs text-slate-500">{e.title}</div></div></div></td>
            <td className="px-5 py-3 text-slate-300">{e.department}</td>
            <td className="px-5 py-3 text-slate-300">{e.location}</td>
            <td className="px-5 py-3 font-mono text-xs text-slate-400">{fmtDate(e.startDate)}</td>
            <td className="px-5 py-3"><span className={`rounded-full border px-2.5 py-1 text-xs ${badge[e.status]}`}>{e.status}</span></td>
          </tr>)}
          {rows.length === 0 && <tr><td colSpan={5} className="px-5 py-10 text-center text-slate-500">No employees match your filters.</td></tr>}</tbody>
        </table>
      </div></>}
  </>
}
