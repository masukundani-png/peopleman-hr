import { useState } from 'react'
import { ArrowRight, Star } from 'lucide-react'
import { addDays, departments, fmtDate, locations, stages, type Stage } from '../demo/data'
import { useHr } from '../live/useHr'
import SyncBanner from '../components/SyncBanner'
import FormDialog from '../components/FormDialog'
import { useScope } from '../demo/ViewAs'
import { recordAudit } from '../demo/audit'
import EmptyState from '../components/EmptyState'

const statusBadge = {
  Open: 'border-emerald-400/30 bg-emerald-400/10 text-emerald-300',
  'On hold': 'border-amber-400/30 bg-amber-400/10 text-amber-300',
  Filled: 'border-violet-400/30 bg-violet-400/10 text-violet-300',
}

export default function Recruitment() {
  const hr = useHr()
  const demo = hr.mode === 'demo'
  const live = hr.mode === 'live'
  const { department: sd, viewerName } = useScope()
  const [local, setPeople] = useState(hr.candidates)
  const [form, setForm] = useState<'vacancy' | 'candidate' | null>(null)
  const all = live ? hr.candidates : local
  const vacancies = hr.vacancies
  const canOpenVacancy = live && hr.role === 'Owner'
  const vacs = vacancies.filter(v => !sd || v.department === sd)
  const people = all.filter(c => vacs.some(v => v.id === c.vacancyId))
  const advance = (id: string) => {
    const c = all.find(x => x.id === id); const i = c ? stages.indexOf(c.stage) : -1
    if (!c || i < 0 || i >= stages.length - 1) return
    const next = stages[i + 1] as Stage
    if (live) { void hr.actions.advanceCandidate(id, next); return }
    setPeople(list => list.map(x => x.id === id ? { ...x, stage: next } : x))
    recordAudit({ actor: viewerName, action: 'candidate_stage_changed', entityType: 'candidate', entityId: id, detail: `${c.name} moved to ${next}` })
  }
  const title = (id: string) => vacancies.find(v => v.id === id)?.title ?? ''
  const openRoles = vacs.filter(v => v.status === 'Open').length

  return <>
    <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
      <div><p className="eyebrow mb-2">KME workspace</p><h1 className="headline">Recruitment</h1>
        {demo && <p className="mt-2 text-sm text-slate-400">Move candidates through the pipeline · demo data, changes reset on refresh</p>}</div>
      <div className="flex gap-3">
        {live && <button className="rounded-lg border border-white/10 px-4 py-2.5 text-sm text-slate-300 hover:bg-white/5 disabled:opacity-40" disabled={vacs.length === 0} onClick={() => setForm('candidate')}>+ Add candidate</button>}
        <button className="btn-primary disabled:cursor-not-allowed disabled:opacity-40" disabled={!demo && !canOpenVacancy} title={demo || canOpenVacancy ? undefined : 'Only the Owner can open vacancies'} onClick={() => demo ? undefined : setForm('vacancy')}>+ New vacancy</button>
      </div>
    </div>
    <SyncBanner syncError={hr.syncError} error={hr.error} />
    {form === 'vacancy' && <FormDialog title="New vacancy" submitLabel="Open vacancy" onClose={() => setForm(null)}
      fields={[{ key: 'title', label: 'Role' }, { key: 'department', label: 'Department', type: 'select', options: departments.map(d => ({ value: d, label: d })) }, { key: 'location', label: 'Location', type: 'select', options: locations.map(l => ({ value: l, label: l })) }]}
      onSubmit={async v => !v.title.trim() ? 'Enter the role title.' : (await hr.actions.addVacancy({ title: v.title, department: v.department, location: v.location })) ? null : 'Not saved. See the message at the top of the page.'} />}
    {form === 'candidate' && <FormDialog title="Add candidate" submitLabel="Add candidate" onClose={() => setForm(null)}
      fields={[{ key: 'name', label: 'Name' }, { key: 'vacancy', label: 'Vacancy', type: 'select', options: vacs.filter(v => v.status !== 'Filled').map(v => ({ value: v.id, label: v.title })) }, { key: 'source', label: 'Source', placeholder: 'LinkedIn, Referral…' }, { key: 'rating', label: 'Rating (1 to 5)', type: 'number', value: '3' }]}
      onSubmit={async v => {
        const rating = Number(v.rating)
        if (!v.name.trim()) return 'Enter the candidate\'s name.'
        if (!v.vacancy) return 'Choose a vacancy.'
        if (!Number.isInteger(rating) || rating < 1 || rating > 5) return 'Rating must be a whole number from 1 to 5.'
        return (await hr.actions.addCandidate({ vacancyId: v.vacancy, name: v.name, source: v.source, rating })) ? null : 'Not saved. See the message at the top of the page.'
      }} />}
    {hr.mode === 'none' ? <EmptyState title={hr.error ? 'No access' : 'No vacancies yet'} text={hr.error ?? undefined} /> : !hr.loaded ? <p className="text-sm text-slate-400" role="status">Loading recruitment…</p> : <>
      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[['Open vacancies', openRoles], ['Active candidates', people.length], ['In interview', people.filter(c => c.stage === 'Interview').length], ['Offers out', people.filter(c => c.stage === 'Offer').length]].map(([l, v]) =>
          <div key={l} className="glass glass-hover p-5"><p className="eyebrow">{l}</p><p className="mt-3 bg-gradient-to-r from-neon to-ion bg-clip-text font-mono text-4xl font-semibold text-transparent">{v}</p></div>)}
      </div>

      <h2 className="mb-3 font-semibold text-white">Vacancies</h2>
      <div className="glass mb-8 overflow-x-auto">
        <table className="w-full min-w-[680px] text-left text-sm">
          <thead><tr className="border-b border-white/10">{['Role', 'Department', 'Location', 'Opened', 'Candidates', 'Status'].map(h => <th key={h} className="eyebrow px-5 py-3 font-normal">{h}</th>)}</tr></thead>
          <tbody>{vacs.map(v => <tr key={v.id} className="border-b border-white/5 last:border-0 hover:bg-white/[0.03]">
            <td className="px-5 py-3 font-medium text-white">{v.title}</td><td className="px-5 py-3 text-slate-300">{v.department}</td>
            <td className="px-5 py-3 text-slate-300">{v.location}</td><td className="px-5 py-3 font-mono text-xs text-slate-400">{fmtDate(addDays(v.openedOffset))}</td>
            <td className="px-5 py-3 font-mono text-neon">{people.filter(c => c.vacancyId === v.id).length}</td>
            <td className="px-5 py-3"><span className={`rounded-full border px-2.5 py-1 text-xs ${statusBadge[v.status]}`}>{v.status}</span></td></tr>)}</tbody>
        </table>
      </div>

      <h2 className="mb-3 font-semibold text-white">Candidate pipeline</h2>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {stages.map(s => { const col = people.filter(c => c.stage === s); return <div key={s} className="glass p-4">
          <div className="mb-3 flex items-center justify-between"><span className="eyebrow">{s}</span><span className="font-mono text-xs text-slate-500">{col.length}</span></div>
          <div className="space-y-3">{col.map(c => <div key={c.id} className="rounded-xl border border-white/10 bg-black/30 p-3 transition hover:border-neon/40">
            <div className="flex items-start justify-between gap-2"><div className="font-medium text-white">{c.name}</div>
              {s !== 'Offer' && <button aria-label={`Advance ${c.name}`} onClick={() => advance(c.id)} className="grid h-7 w-7 shrink-0 place-items-center rounded-lg border border-neon/30 text-neon transition hover:bg-neon/10"><ArrowRight size={14} /></button>}</div>
            <div className="mt-1 text-xs text-slate-400">{title(c.vacancyId)}</div>
            <div className="mt-2 flex items-center justify-between text-xs text-slate-500"><span>{c.source} · {fmtDate(addDays(c.appliedOffset))}</span>
              <span className="flex" aria-label={`${c.rating} of 5`}>{Array.from({ length: 5 }, (_, i) => <Star key={i} size={12} className={i < c.rating ? 'fill-neon text-neon' : 'text-slate-700'} />)}</span></div>
          </div>)}{col.length === 0 && <p className="py-4 text-center text-xs text-slate-600">No candidates</p>}</div></div> })}
      </div></>}
  </>
}
