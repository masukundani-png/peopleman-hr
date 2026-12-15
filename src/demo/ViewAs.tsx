import { createContext, useContext, useMemo, useState, type ReactNode } from 'react'
import { employeeById } from './data'
import { useDemo } from './useDemo'

type Scope = { viewAs: string; setViewAs: (id: string) => void; department: string | null; viewerName: string; viewerTitle: string; isManager: boolean }
const ADMIN = 'admin'
const Ctx = createContext<Scope | null>(null)

export function ViewAsProvider({ children }: { children: ReactNode }) {
  const [viewAs, setViewAs] = useState(ADMIN)
  const value = useMemo<Scope>(() => {
    const e = viewAs === ADMIN ? undefined : employeeById(viewAs)
    return e
      ? { viewAs, setViewAs, department: e.department, viewerName: e.name, viewerTitle: e.title, isManager: true }
      : { viewAs: ADMIN, setViewAs, department: null, viewerName: 'HR Administrator', viewerTitle: 'All departments', isManager: false }
  }, [viewAs])
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

/** Demo-only data scope. Outside demo mode it always returns the unrestricted default. */
export function useScope(): Scope {
  const ctx = useContext(Ctx)
  const demo = useDemo()
  if (!ctx) throw new Error('useScope must be used inside ViewAsProvider')
  return demo ? ctx : { ...ctx, viewAs: ADMIN, department: null, viewerName: 'You', viewerTitle: '', isManager: false }
}
