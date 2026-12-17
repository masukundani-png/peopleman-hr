import { useEffect } from 'react'
import { useAuth } from '../auth/AuthContext'
import { supabase } from '../lib/supabase'
import { employees as demoEmployees, leaveRequests as demoLeave, vacancies as demoVacancies, candidates as demoCandidates, reviews as demoReviews, goals as demoGoals, reviewCycle as demoCycle, activity as demoActivity} from '../demo/data'
import { useDemoAudit } from '../demo/audit'
import { useDemo } from '../demo/useDemo'
import { liveActions, startLive, stopLive, useLiveState } from './store'
import type { Client } from './remote'

/**
 * One place for the pages to ask for HR data.
 * demo: the fictional sample data (resets on refresh). live: Supabase, for a signed-in person. none: nothing to show.
 */
export function useHr() {
  const demo = useDemo()
  const { session, profile, profileError } = useAuth()
  const live = useLiveState()
  const demoAudit = useDemoAudit()
  const liveOn = !demo && Boolean(supabase) && Boolean(session) && Boolean(profile)
  const isOwner = profile?.role === 'Owner'

  useEffect(() => {
    if (!liveOn || !supabase) return
    startLive(supabase as unknown as Client, isOwner)
    return () => stopLive()
  }, [liveOn, isOwner, session?.user.id])

  if (demo) {
    return {
      mode: 'demo' as const, loaded: true, error: null as string | null, syncError: null as string | null, busy: false, role: null as 'Owner' | 'Manager' | null, viewer: null as string | null,
      employees: demoEmployees, leaveRequests: demoLeave, vacancies: demoVacancies, candidates: demoCandidates, reviews: demoReviews, goals: demoGoals,
      reviewCycle: demoCycle as { name: string; dueOffset: number } | null, audit: demoAudit, activity: demoActivity, actions: liveActions,
    }
  }
  const d = live.data
  return {
    mode: liveOn ? ('live' as const) : ('none' as const), loaded: liveOn ? live.loaded : true,
    error: profileError ?? live.loadError, syncError: live.syncError, busy: live.busy, role: profile?.role ?? null, viewer: profile?.name ?? null,
    employees: d.employees, leaveRequests: d.leaveRequests, vacancies: d.vacancies, candidates: d.candidates, reviews: d.reviews, goals: d.goals,
    reviewCycle: d.reviewCycle, audit: d.audit, activity: d.audit.slice(0, 5).map(e => e.detail).filter(Boolean), actions: liveActions,
  }
}
