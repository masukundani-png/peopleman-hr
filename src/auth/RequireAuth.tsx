import type { ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from './AuthContext'

export default function RequireAuth({ children }: { children: ReactNode }) {
  const { session, loading, previewMode } = useAuth()
  const location = useLocation()
  if (loading) return <div className="grid min-h-screen place-items-center font-mono text-sm tracking-widest text-neon">LOADING…</div>
  if (!session && !previewMode) return <Navigate to="/login" replace state={{ from: location.pathname }} />
  return <>{children}</>
}
