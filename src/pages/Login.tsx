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

  return <div className="grid min-h-screen place-items-center p-6">
    <div className="glass w-full max-w-sm p-8">
      <div className="mb-6 flex items-center gap-3"><div className="logo-tile">{brand.initial}</div><div><div className="font-semibold tracking-[0.3em] text-white">{brand.name}</div><div className="font-mono text-[10px] uppercase tracking-widest text-neon/70">Sign in to your workspace</div></div></div>
      {!isSupabaseConfigured && !demoEnabled && <div className="mb-4 rounded-lg border border-amber-400/30 bg-amber-400/10 p-3 text-xs text-amber-200">Supabase is not connected. Add your URL and anon key to .env.local to enable sign-in.</div>}
      <form onSubmit={onSubmit} className="space-y-4">
        <label className="block text-sm"><span className="eyebrow !text-slate-400">Email</span>
          <input type="email" required autoComplete="email" value={email} onChange={e => setEmail(e.target.value)} className="input-field" /></label>
        <label className="block text-sm"><span className="eyebrow !text-slate-400">Password</span>
          <input type="password" required autoComplete="current-password" value={password} onChange={e => setPassword(e.target.value)} className="input-field" /></label>
        {error && <p role="alert" className="text-sm text-rose-400">{error}</p>}
        <button disabled={busy || (!isSupabaseConfigured && !demoEnabled)} className="btn-primary w-full">{busy ? 'Signing in…' : 'Sign in'}</button>
      </form>
      {demoEnabled && <p className="mt-4 text-center text-xs text-slate-400">One sign-in covers every KME app ({SUITE_APPS.map(a => a.name).join(', ')}). Demo accounts: {DEMO_ACCOUNTS.map((a, i) => <span key={a.email}>{i > 0 && ' or '}<button type="button" onClick={() => { setEmail(a.email); setPassword(a.password) }} className="font-mono text-neon underline">{a.email}</button></span>)} / <span className="font-mono">demo1234</span></p>}
      {demoEnabled && <button onClick={() => { enterPreview(); navigate(from, { replace: true }) }} className="mt-4 w-full text-center font-mono text-xs text-slate-500 underline transition hover:text-neon">Enter demo mode (no live data)</button>}
    </div>
  </div>
}
