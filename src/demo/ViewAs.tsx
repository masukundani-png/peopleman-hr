import { createContext, useContext, useMemo, useState, type ReactNode } from 'react'
import { createEmployee, employeeById, type Employee, type NewEmployee } from './data'
import { useDemo } from './useDemo'
import { useAuth } from '../auth/AuthContext'
import { recordAudit } from './audit'

type Scope = { version: number; addEmployee: (input: NewEmployee) => Employee; viewAs: string; setViewAs: (id: string) => void; department: string | null; viewerName: string; viewerTitle: string; isManager: boolean }
const ADMIN = 'admin'
const Ctx = createContext<Scope | null>(null)

export function ViewAsProvider({ children }: { children: ReactNode }) {
  const [viewAs, setViewAs] = useState(ADMIN)
  const [version, setVersion] = useState(0)
  const value = useMemo<Scope>(() => {
    const addEmployee = (input: NewEmployee) => {
      const emp = createEmployee(input); setVersion(v => v + 1)
      recordAudit({ actor: viewAs === ADMIN ? 'HR Administrator' : employeeById(viewAs)?.name ?? 'Unknown', action: 'employee_created', entityType: 'employee', entityId: emp.id, detail: `Added ${emp.name} (${emp.department})` })
      return emp
    }
    const e = viewAs === ADMIN ? undefined : employeeById(viewAs)
    return e
      ? { version, addEmployee, viewAs, setViewAs, department: e.department, viewerName: e.name, viewerTitle: e.title, isManager: true }
      : { version, addEmployee, viewAs: ADMIN, setViewAs, department: null, viewerName: 'HR Administrator', viewerTitle: 'All departments', isManager: false }
  }, [viewAs, version])
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

/**
 * Demo-only data scope. Outside demo mode there is no department scoping. Live mode: the viewer's name and role come from their profile;
 * `isManager` is true for anyone who is not the Owner (they cannot export reports or read the audit log).
 */
export function useScope(): Scope {
  const ctx = useContext(Ctx)
  const demo = useDemo()
  const { profile } = useAuth()
  if (!ctx) throw new Error('useScope must be used inside ViewAsProvider')
  if (demo) return ctx
  return { ...ctx, viewAs: ADMIN, department: null, viewerName: profile?.name ?? 'You', viewerTitle: profile?.role ?? '', isManager: profile ? profile.role !== 'Owner' : false }
}
