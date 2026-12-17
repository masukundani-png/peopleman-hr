import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import type { Session } from '@supabase/supabase-js'
import { supabase } from '../lib/supabase'
import { demoEnabled } from '../lib/demo'
import { DEMO_ACCOUNTS, getUser, onSessionChange, signIn as suiteSignIn, signInDemo, signOut as suiteSignOut } from '../lib/kmeSuite'
import { shareHr } from '../demo/share'

export type Profile = { name: string; role: 'Owner' | 'Manager' }

type AuthState = {
  session: Session | null
  profile: Profile | null
  profileError: string | null
  loading: boolean
  previewMode: boolean
  signIn: (email: string, password: string) => Promise<string | null>
  signOut: () => Promise<void>
  enterPreview: () => void
}

const AuthContext = createContext<AuthState | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null)
  const [authLoading, setLoading] = useState(Boolean(supabase))
  const [profile, setProfile] = useState<Profile | null>(null)
  const [profileError, setProfileError] = useState<string | null>(null)
  const [profileLoading, setProfileLoading] = useState(false)
  // Demo mode follows the shared KME sign-in, so signing in or out in any KME app applies here too.
  const [previewMode, setPreviewMode] = useState(() => demoEnabled && getUser() !== null)

  useEffect(() => {
    const sync = () => setPreviewMode(demoEnabled && getUser() !== null)
    sync()
    return onSessionChange(sync)
  }, [])

  useEffect(() => { if (previewMode) shareHr() }, [previewMode])

  useEffect(() => {
    if (!supabase) return
    let active = true
    supabase.auth.getSession().then(({ data }) => {
      if (active) { setSession(data.session); setLoading(false) }
    })
    const { data: sub } = supabase.auth.onAuthStateChange((_event, next) => setSession(next))
    return () => { active = false; sub.subscription.unsubscribe() }
  }, [])

  // Live mode: the person's name and role (Owner or Manager) come from the shared `profiles` table. No profile row means no access.
  const userId = session?.user.id ?? null
  useEffect(() => {
    if (!supabase || !userId) { setProfile(null); setProfileError(null); setProfileLoading(false); return }
    let active = true
    setProfileLoading(true)
    void supabase.from('profiles').select('name,role').eq('id', userId).maybeSingle().then(({ data, error }) => {
      if (!active) return
      if (error || !data) { setProfile(null); setProfileError('Your account has no access to KME HR yet. Ask the Owner to set you up.') }
      else { setProfile({ name: String(data.name), role: data.role === 'Owner' ? 'Owner' : 'Manager' }); setProfileError(null) }
      setProfileLoading(false)
    })
    return () => { active = false }
  }, [userId])
  const loading = authLoading || profileLoading

  const signIn = useCallback(async (email: string, password: string) => {
    // KME demo accounts sign in to every KME app; they never reach Supabase.
    if (demoEnabled && DEMO_ACCOUNTS.some(a => a.email === email.toLowerCase())) {
      return suiteSignIn(email, password) ? null : 'That email and password do not match a demo account.'
    }
    if (!supabase) return 'Supabase is not configured.'
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    return error ? error.message : null
  }, [])

  const signOut = useCallback(async () => {
    setPreviewMode(false)
    suiteSignOut()
    if (supabase) await supabase.auth.signOut()
  }, [])

  // Preview mode lets people explore the UI without a backend (local dev, or a demo build with VITE_DEMO_MODE=true).
  const enterPreview = useCallback(() => { if (demoEnabled) { signInDemo(); setPreviewMode(true) } }, [])

  const value = useMemo(
    () => ({ session, profile, profileError, loading, previewMode, signIn, signOut, enterPreview }),
    [session, profile, profileError, loading, previewMode, signIn, signOut, enterPreview],
  )
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}
