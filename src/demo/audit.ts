import { useSyncExternalStore } from 'react'
import type { AuditEvent } from '../lib/audit'
import { shareHr } from './share'

// Demo-only audit store (fictional events, resets on refresh). Real audit rows are written by the database/Edge Functions, never the browser.
const ago = (mins: number) => new Date(Date.now() - mins * 60_000).toISOString()
let events: AuditEvent[] = [
  { id: 'A5', at: ago(35), actor: 'HR Administrator', action: 'employee_created', entityType: 'employee', entityId: 'E024', detail: 'Added Wandile Gumede (Customer Success)' },
  { id: 'A4', at: ago(180), actor: 'Dineo Radebe', action: 'leave_request_approved', entityType: 'leave_request', entityId: 'L003', detail: 'Family responsibility · 2 days' },
  { id: 'A3', at: ago(26 * 60), actor: 'Lerato Molefe', action: 'leave_request_rejected', entityType: 'leave_request', entityId: 'L008', detail: 'Annual · 5 days · clashed with quarter-end close' },
  { id: 'A2', at: ago(49 * 60), actor: 'HR Administrator', action: 'candidate_stage_changed', entityType: 'candidate', entityId: 'C004', detail: 'Ruan Steyn moved to Offer' },
  { id: 'A1', at: ago(72 * 60), actor: 'HR Administrator', action: 'employee_created', entityType: 'employee', entityId: 'E023', detail: 'Added Nandi Hlatshwayo (Customer Success)' },
]
let seq = events.length
const listeners = new Set<() => void>()

/** Append-only: there is deliberately no update or delete. */
export function recordAudit(e: Omit<AuditEvent, 'id' | 'at'>) {
  events = [{ ...e, id: `A${++seq}`, at: new Date().toISOString() }, ...events]
  listeners.forEach(l => l())
  shareHr() // keep the other KME apps (KME BI) in step with HR changes
}
const subscribe = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l) } }
export const useDemoAudit = () => useSyncExternalStore(subscribe, () => events)
