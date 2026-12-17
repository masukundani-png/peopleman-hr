import { brand } from '../brand'
import { useState, type FormEvent } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import { isSupabaseConfigured } from '../lib/supabase'
import { demoEnabled } from '../lib/demo'
import { DEMO_ACCOUNTS, SUITE_APPS } from '../lib/kmeSuite'

export default function Login() {
  const { session, previewMode, signIn, enterPreview } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const from = (location.state as { from?: string } | null)?.from ?? '/'
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  if (session || previewMode) return <Navigate to={from} replace />

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    setBusy(true); setError(null)
    const err = await signIn(email.trim(), password)
    setBusy(false)
    if (err) setError(err); else navigate(from, { replace: true })
  }

  const field = 'h-11 w-full rounded-md border border-slate-800 bg-[#0A0E17] px-3 text-sm text-slate-100 placeholder:text-slate-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400'
  const label = 'mb-1.5 block font-mono text-[11px] uppercase tracking-[0.18em] text-slate-400'
  const corner = 'absolute h-3 w-3 border-sky-500'
  const disabled = busy || (!isSupabaseConfigured && !demoEnabled)
  return <div className="kme-grid flex min-h-screen flex-col bg-[#05070C] text-slate-100">
    <header className="sticky top-0 z-20 border-b border-slate-800/80 bg-[#080B12]/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-8 px-6 py-4">
        <span className="whitespace-nowrap text-lg font-semibold tracking-tight" style={{ fontFamily: 'Outfit, system-ui, sans-serif' }}>{brand.product}</span>
        <a href="#signin" className="shrink-0 whitespace-nowrap rounded-md bg-sky-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-sky-400">Sign in</a>
      </div>
    </header>
    <main className="mx-auto grid w-full max-w-6xl flex-1 items-center gap-12 px-6 py-14 lg:grid-cols-12 lg:py-20">
      <section className="lg:col-span-7">
        <p className="mb-5 font-mono text-xs tracking-wide text-sky-400">People · Leave · Recruitment</p>
        <h1 className="text-4xl font-bold leading-[1.08] tracking-tight text-white sm:text-5xl" style={{ fontFamily: 'Outfit, system-ui, sans-serif' }}>Your people, leave and hiring in one place.</h1>
        <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-400">Staff records, leave requests and approvals, recruitment and an audit trail, with each role seeing only what it needs.</p>
        {!isSupabaseConfigured && !demoEnabled && <div className="mt-6 max-w-sm rounded-lg border border-amber-400/30 bg-amber-400/10 p-3 text-xs text-amber-200">Supabase is not connected. Add your URL and anon key to .env.local to enable sign-in.</div>}
        <form id="signin" onSubmit={onSubmit} className="mt-8 max-w-sm">
          <label htmlFor="hr-email" className={label}>Email</label>
          <input id="hr-email" type="email" required autoComplete="email" value={email} onChange={e => setEmail(e.target.value)} className={`${field} mb-4`} />
          <label htmlFor="hr-password" className={label}>Password</label>
          <input id="hr-password" type="password" required autoComplete="current-password" value={password} onChange={e => setPassword(e.target.value)} className={`${field} mb-4`} />
          {error && <p role="alert" className="mb-3 text-sm text-rose-300">{error}</p>}
          <button disabled={disabled} className="inline-flex h-11 w-full items-center justify-center rounded-md bg-sky-500 text-sm font-semibold text-slate-950 transition-colors hover:bg-sky-400 disabled:cursor-not-allowed disabled:opacity-50">{busy ? 'Signing in…' : 'Sign in →'}</button>
        </form>
        {demoEnabled && <button type="button" onClick={() => { enterPreview(); navigate(from, { replace: true }) }} className="mt-4 text-sm text-sky-400 underline underline-offset-4 hover:text-sky-300">Try the demo (no sign-in required)</button>}
        {demoEnabled && <>
          <p className="mt-8 font-mono text-[11px] uppercase tracking-[0.18em] text-slate-500">Demo accounts</p>
          <div className="mt-2 space-y-1 text-xs text-slate-400">{DEMO_ACCOUNTS.map(a => <p key={a.email}><button type="button" onClick={() => { setEmail(a.email); setPassword(a.password) }} className="text-sky-300 hover:underline">{a.email}</button> / {a.password} · {a.role}</p>)}</div>
        </>}
      </section>
      <aside className="relative rounded-lg border border-slate-800 bg-[#0A0E17]/95 p-6 backdrop-blur-md lg:col-span-5">
        <span aria-hidden className={`${corner} -left-px -top-px border-l border-t`} /><span aria-hidden className={`${corner} -right-px -top-px border-r border-t`} />
        <span aria-hidden className={`${corner} -bottom-px -left-px border-b border-l`} /><span aria-hidden className={`${corner} -bottom-px -right-px border-b border-r`} />
        <p className="font-mono text-xs text-slate-400">KME business suite</p>
        <p className="mt-1 text-sm font-semibold text-white" style={{ fontFamily: 'Outfit, system-ui, sans-serif' }}>One sign-in, every app</p>
        <div className="mt-4 border-t border-slate-800">{SUITE_APPS.map(a => <a key={a.key} href={a.href} className="flex items-baseline justify-between gap-3 border-b border-slate-800 py-2.5 text-sm text-slate-200 hover:text-white"><span>{a.name}</span><span className="truncate font-mono text-[11px] text-slate-500">{a.short}</span></a>)}</div>
        <p className="mt-4 font-mono text-[11px] text-sky-400">Shared sign-in · fictional demo data kept in this browser</p>
      </aside>
    </main>
  </div>
}
