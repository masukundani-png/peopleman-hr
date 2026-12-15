import { Database } from 'lucide-react'

export default function EmptyState({ title = 'No data yet', text = 'Connect the database and implement this workflow to see live records.' }: { title?: string; text?: string }) {
  return <div className="glass grid min-h-48 place-items-center p-8 text-center"><div>
    <Database className="mx-auto mb-3 text-neon" size={28} />
    <p className="font-medium text-slate-200">{title}</p><p className="mt-1 text-sm text-slate-400">{text}</p>
  </div></div>
}
