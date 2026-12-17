import { X } from 'lucide-react'
import { liveActions } from '../live/store'

/** Shows why a live change was refused ("Not saved: …") or why live data could not be read. Nothing here appears in demo mode. */
export default function SyncBanner({ syncError, error }: { syncError: string | null; error: string | null }) {
  if (!syncError && !error) return null
  return <div role="alert" className="mb-5 flex items-start justify-between gap-3 rounded-xl border border-rose-400/30 bg-rose-400/10 p-4 text-sm text-rose-200">
    <span>{syncError ?? error}</span>
    {syncError && <button aria-label="Dismiss" onClick={liveActions.clearError}><X size={16} /></button>}
  </div>
}
