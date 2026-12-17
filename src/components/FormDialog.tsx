import { useEffect, useState, type FormEvent } from 'react'
import { X } from 'lucide-react'

export type Field = { key: string; label: string; type?: 'text' | 'date' | 'number' | 'select'; options?: readonly { value: string; label: string }[]; value?: string; placeholder?: string }

/** A small modal form: fields in, a record of strings out. The caller decides what to do with it and returns an error message or null. */
export default function FormDialog({ title, fields, submitLabel, onSubmit, onClose }: {
  title: string; fields: Field[]; submitLabel: string; onSubmit: (v: Record<string, string>) => Promise<string | null> | string | null; onClose: () => void
}) {
  const [v, setV] = useState<Record<string, string>>(() => Object.fromEntries(fields.map(f => [f.key, f.value ?? (f.type === 'select' ? f.options?.[0]?.value ?? '' : '')])))
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  useEffect(() => { const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose(); window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k) }, [onClose])
  async function submit(e: FormEvent) {
    e.preventDefault(); setBusy(true); setError(null)
    const err = await onSubmit(v)
    setBusy(false)
    if (err) setError(err); else onClose()
  }
  return <div className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-black/70 p-4 backdrop-blur-sm" onMouseDown={e => e.target === e.currentTarget && onClose()}>
    <form onSubmit={submit} role="dialog" aria-modal="true" aria-label={title} className="glass !bg-navy/95 w-full max-w-md p-6">
      <div className="mb-5 flex items-center justify-between"><h2 className="headline !text-xl">{title}</h2><button type="button" aria-label="Close" onClick={onClose} className="text-slate-400 hover:text-white"><X size={18} /></button></div>
      <div className="grid gap-4">{fields.map(f => <label key={f.key} className="block text-sm"><span className="eyebrow !text-slate-400">{f.label}</span>
        {f.type === 'select'
          ? <select className="input-field" value={v[f.key]} onChange={e => setV(s => ({ ...s, [f.key]: e.target.value }))}>{f.options?.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}</select>
          : <input className="input-field" type={f.type ?? 'text'} value={v[f.key]} placeholder={f.placeholder} onChange={e => setV(s => ({ ...s, [f.key]: e.target.value }))} />}</label>)}</div>
      {error && <p role="alert" className="mt-3 text-sm text-rose-400">{error}</p>}
      <div className="mt-6 flex justify-end gap-3"><button type="button" onClick={onClose} className="rounded-lg border border-white/10 px-4 py-2.5 text-sm text-slate-300 hover:bg-white/5">Cancel</button><button disabled={busy} className="btn-primary">{busy ? 'Saving…' : submitLabel}</button></div>
    </form>
  </div>
}
