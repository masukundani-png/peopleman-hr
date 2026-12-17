import { brand } from '../brand'
import { NavLink } from 'react-router-dom'
import { navigation } from '../navigation'
import { useScope } from '../demo/ViewAs'

export default function Sidebar({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { isManager } = useScope()
  return <>
    {open && <div className="fixed inset-0 z-20 bg-black/70 backdrop-blur-sm md:hidden" onClick={onClose} aria-hidden="true" />}
    <aside className={`${open ? 'block' : 'hidden'} fixed inset-y-0 left-0 z-30 w-64 border-r border-white/10 bg-navy/90 p-5 text-white backdrop-blur-xl md:static md:block`}>
      <div className="mb-10 flex items-center gap-3"><div className="logo-tile">{brand.initial}</div><div><div className="font-semibold tracking-[0.3em]">{brand.name}</div><div className="font-mono text-[10px] uppercase tracking-widest text-neon/70">HR platform</div></div></div>
      <p className="eyebrow mb-3 px-3 !text-slate-500">Workspace</p>
      <nav className="space-y-1">{navigation.filter(n => !(isManager && (n.path === '/settings' || n.path === '/audit'))).map(({ label, path, icon: Icon }) =>
        <NavLink key={path} to={path} end={path === '/'} onClick={onClose} className={({ isActive }) => `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition ${isActive ? 'bg-gradient-to-r from-neon/20 to-ion/10 text-neon shadow-[inset_2px_0_0_#22d3ee,0_0_20px_rgba(34,211,238,0.12)]' : 'text-slate-400 hover:bg-white/5 hover:text-white'}`}><Icon size={18} />{label}</NavLink>)}
      </nav>
      <div className="absolute bottom-5 left-5 right-5 glass p-3 font-mono text-[11px] text-slate-500"><div className="mb-1 font-medium text-neon">South Africa</div>ZA · ZAR · Africa/Johannesburg</div>
    </aside>
  </>
}
