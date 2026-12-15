import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import type { Session } from '@supabase/supabase-js'
import { supabase } from '../lib/supabase'
import { demoEnabled } from '../lib/demo'

type AuthState = {
  session: Session | null
  loading: boolean
  previewMode: boolean
  signIn: (email: string, password: string) => Promise<string | null>
  signOut: () => Promise<void>
  enterPreview: () => void
}

const AuthContext = createContext<AuthState | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null)
  const [loading, setLoading] = useState(Boolean(supabase))
  const [previewMode, setPreviewMode] = useState(false)

  useEffect(() => {
    if (!supabase) return
    let active = true
    supabase.auth.getSession().then(({ data }) => {
      if (active) { setSession(data.session); setLoading(false) }
    })
    const { data: sub } = supabase.auth.onAuthStateChange((_event, next) => setSession(next))
    return () => { active = false; sub.subscription.unsubscribe() }
  }, [])

  const signIn = useCallback(async (email: string, password: string) => {
    if (!supabase) return 'Supabase is not configured.'
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    return error ? error.message : null
  }, [])

  const signOut = useCallback(async () => {
    setPreviewMode(false)
    if (supabase) await supabase.auth.signOut()
  }, [])

  // Preview mode lets people explore the UI without a backend (local dev, or a demo build with VITE_DEMO_MODE=true).
  const enterPreview = useCallback(() => { if (demoEnabled) setPreviewMode(true) }, [])

  const value = useMemo(
    () => ({ session, loading, previewMode, signIn, signOut, enterPreview }),
    [session, loading, previewMode, signIn, signOut, enterPreview],
  )
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}
