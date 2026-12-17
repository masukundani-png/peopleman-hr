import { useSyncExternalStore } from 'react'
import { brand } from '../brand'
import { addCandidate, addEmployee, addLeave, addVacancy, advanceCandidate, decideLeave, emptyData, fetchAll, logExport, type Client, type LiveData, type NewEmployee } from './remote'
import type { Stage } from '../demo/data'

/** Live data for the signed-in person. Every change goes to Supabase first, then the lists are read again, so the screen always shows what the database holds. */
export type LiveState = { data: LiveData; loaded: boolean; loadError: string | null; syncError: string | null; busy: boolean }

let client: Client | null = null
let owner = false
let timer: ReturnType<typeof setInterval> | undefined
let state: LiveState = { data: emptyData, loaded: false, loadError: null, syncError: null, busy: false }
const listeners = new Set<() => void>()
const set = (patch: Partial<LiveState>) => { state = { ...state, ...patch }; listeners.forEach(l => l()) }

export async function refresh(): Promise<void> {
  if (!client) return
  try { set({ data: await fetchAll(client, owner), loaded: true, loadError: null }) }
  catch (e) { set({ loaded: true, loadError: (e as Error).message }) }
}

/** Start reading for a signed-in person (call again with the same client to re-read). */
export function startLive(c: Client, isOwner: boolean): void {
  stopLive()
  client = c; owner = isOwner
  void refresh()
  timer = setInterval(() => void refresh(), 30_000)
}
export function stopLive(): void {
  if (timer) clearInterval(timer)
  timer = undefined; client = null; owner = false
  state = { data: emptyData, loaded: false, loadError: null, syncError: null, busy: false }
  listeners.forEach(l => l())
}

/** Runs a change. Returns true when the database accepted it; otherwise shows "Not saved: …" and changes nothing on screen. */
async function act<T>(fn: (c: Client) => Promise<T>): Promise<{ ok: true; value: T } | { ok: false }> {
  if (!client) return { ok: false }
  set({ busy: true, syncError: null })
  try { const value = await fn(client); await refresh(); set({ busy: false }); return { ok: true, value } }
  catch (e) { set({ busy: false, syncError: `Not saved: ${(e as Error).message}` }); return { ok: false } }
}
const done = async (p: Promise<{ ok: boolean }>) => (await p).ok

export const liveActions = {
  /** Returns the new work email, or null when the database refused (the reason is in `syncError`). */
  async addEmployee(input: NewEmployee): Promise<string | null> {
    const emails = () => state.data.employees.map(e => e.email)
    let r = await act(c => addEmployee(c, input, brand.emailDomain, emails()))
    // Two people can pick the same email at once; the database refuses the second. Read again and retry once.
    if (!r.ok && /duplicate key/i.test(state.syncError ?? '')) { await refresh(); r = await act(c => addEmployee(c, input, brand.emailDomain, emails())) }
    return r.ok ? r.value : null
  },
  decideLeave: (id: string, status: 'Approved' | 'Declined') => done(act(c => decideLeave(c, id, status))),
  addLeave: (r: Parameters<typeof addLeave>[1]) => done(act(c => addLeave(c, r))),
  advanceCandidate: (id: string, next: Stage) => done(act(c => advanceCandidate(c, id, next))),
  addVacancy: (v: Parameters<typeof addVacancy>[1]) => done(act(c => addVacancy(c, v))),
  addCandidate: (v: Parameters<typeof addCandidate>[1]) => done(act(c => addCandidate(c, v))),
  logExport: () => done(act(c => logExport(c))),
  clearError: () => set({ syncError: null }),
}

const subscribe = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l) } }
export const useLiveState = () => useSyncExternalStore(subscribe, () => state)
