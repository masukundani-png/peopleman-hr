import { brand } from '../brand'
import { Building2, Lock } from 'lucide-react'
import { useScope } from '../demo/ViewAs'

export default function ModulePage({ label, description }: { label: string; description: string }) {
  const { isManager, viewerName } = useScope()
  if (isManager && label === 'Settings') return <div className="glass grid min-h-48 place-items-center p-8 text-center"><div><Lock className="mx-auto mb-3 text-neon" size={28} /><p className="font-medium text-slate-200">Restricted</p><p className="mt-1 text-sm text-slate-400">{viewerName} is a department manager. Settings is limited to HR administrators.</p></div></div>
  return <>
    <div className="mb-7"><p className="eyebrow mb-2">{brand.name} workspace</p><h1 className="headline">{label}</h1></div>
    <div className="glass p-8">
      <div className="mb-3 inline-flex rounded-xl border border-neon/30 bg-neon/10 p-3 text-neon shadow-[0_0_20px_rgba(34,211,238,0.25)]"><Building2 size={24} /></div>
      <h2 className="text-xl font-semibold text-white">{label} module</h2>
      <p className="mt-2 max-w-xl text-sm leading-6 text-slate-400">{description}</p>
      <p className="mt-5 rounded-lg border border-white/10 bg-black/30 p-3 font-mono text-xs text-slate-500">Module foundation is present. Follow docs/CLAUDE_CODE_MASTER_BRIEF.md to implement the complete database-backed workflow.</p>
    </div>
  </>
}
