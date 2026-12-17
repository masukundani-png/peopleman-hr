import { describe, expect, it } from 'vitest'
import { actionLabel, entityTypes, filterAuditEvents, rowToEvent, type AuditEvent } from './audit'

const ev = (o: Partial<AuditEvent>): AuditEvent => ({ id: '1', at: '2026-12-01T08:00:00Z', actor: 'Naledi', action: 'employee_created', entityType: 'employee', entityId: 'E001', detail: 'Added Ada Lovelace', ...o })

describe('actionLabel', () => {
  it('uses known labels and humanises unknown codes', () => {
    expect(actionLabel('leave_request_approved')).toBe('Leave approved')
    expect(actionLabel('balance_adjusted')).toBe('Balance adjusted')
    expect(actionLabel('')).toBe('Unknown action')
  })
})

describe('filterAuditEvents', () => {
  const events = [ev({}), ev({ id: '2', actor: 'Sipho', action: 'leave_request_rejected', entityType: 'leave_request', detail: 'Annual, 3 days' })]
  it('returns everything for an empty filter', () => expect(filterAuditEvents(events, { q: '', entityType: '' })).toHaveLength(2))
  it('searches actor, label and detail case-insensitively', () => {
    expect(filterAuditEvents(events, { q: 'SIPHO', entityType: '' }).map(e => e.id)).toEqual(['2'])
    expect(filterAuditEvents(events, { q: 'lovelace', entityType: '' }).map(e => e.id)).toEqual(['1'])
    expect(filterAuditEvents(events, { q: 'leave rejected', entityType: '' }).map(e => e.id)).toEqual(['2'])
  })
  it('filters by entity type and combines with search', () => {
    expect(filterAuditEvents(events, { q: '', entityType: 'employee' }).map(e => e.id)).toEqual(['1'])
    expect(filterAuditEvents(events, { q: 'sipho', entityType: 'employee' })).toHaveLength(0)
  })
  it('lists distinct entity types sorted', () => expect(entityTypes(events)).toEqual(['employee', 'leave_request']))
})

describe('rowToEvent', () => {
  it('keeps scalar metadata only and masks the actor id', () => {
    const e = rowToEvent({ id: 'a', created_at: '2026-12-01T08:00:00Z', actor_user_id: '12345678-aaaa-bbbb-cccc-1234567890ab', action: 'leave_request_approved', entity_type: 'leave_request', entity_id: null, metadata: { days_requested: 3, comment: 'ok', nested: { x: 1 }, none: null } })
    expect(e.detail).toBe('days requested: 3 · comment: ok')
    expect(e.actor).toBe('User 12345678')
  })
  it('labels rows without an actor as System', () => expect(rowToEvent({ id: 'a', created_at: 'x', actor_user_id: null, action: 'a', entity_type: 'b', entity_id: null, metadata: null }).actor).toBe('System'))
})
