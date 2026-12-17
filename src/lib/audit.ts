// Audit log helpers. Pure functions so they are easy to test; no UI or network code here.
export type AuditEvent = {
  id: string
  at: string // ISO timestamp
  actor: string
  action: string
  entityType: string
  entityId: string | null
  detail: string
}

const LABELS: Record<string, string> = {
  employee_created: 'Employee created',
  leave_request_approved: 'Leave approved',
  leave_request_rejected: 'Leave rejected',
  candidate_stage_changed: 'Candidate moved',
  report_exported: 'Report exported',
}

/** Human label for a stored action code, e.g. `leave_request_approved` -> "Leave approved". */
export function actionLabel(action: string): string {
  if (LABELS[action]) return LABELS[action]
  const words = action.replace(/_/g, ' ').trim()
  return words ? words[0].toUpperCase() + words.slice(1) : 'Unknown action'
}

export type AuditFilter = { q: string; entityType: string }

/** Case-insensitive text search over actor, action, entity and detail, plus an exact entity-type filter ('' = all). */
export function filterAuditEvents(events: AuditEvent[], { q, entityType }: AuditFilter): AuditEvent[] {
  const needle = q.trim().toLowerCase()
  return events.filter(e =>
    (!entityType || e.entityType === entityType) &&
    (!needle || [e.actor, actionLabel(e.action), e.entityType, e.entityId ?? '', e.detail].join(' ').toLowerCase().includes(needle)))
}

export function entityTypes(events: AuditEvent[]): string[] {
  return [...new Set(events.map(e => e.entityType))].sort()
}

type AuditRow = {
  id: string; created_at: string; actor_user_id: string | null; action: string
  entity_type: string; entity_id: string | null; metadata: Record<string, unknown> | null
}

/** Maps a public.audit_logs row to a display event. Only scalar metadata values are shown. */
export function rowToEvent(row: AuditRow): AuditEvent {
  const detail = Object.entries(row.metadata ?? {})
    .filter(([, v]) => v !== null && ['string', 'number', 'boolean'].includes(typeof v))
    .map(([k, v]) => `${k.replace(/_/g, ' ')}: ${v}`).join(' · ')
  return {
    id: row.id, at: row.created_at,
    actor: row.actor_user_id ? `User ${row.actor_user_id.slice(0, 8)}` : 'System',
    action: row.action, entityType: row.entity_type, entityId: row.entity_id, detail,
  }
}
