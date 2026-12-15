import { brand } from '../brand'
import { useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { Menu, Bell, Search, LogOut } from 'lucide-react'
import { navigation } from '../navigation'
import { useAuth } from '../auth/AuthContext'

export default function Header({ onMenu }: { onMenu: () => void }) {
  const location = useLocation()
  const navigate = useNavigate()
  const { session, signOut } = useAuth()
  const [menuOpen, setMenuOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const current = navigation.find(n => n.path === location.pathname)?.label ?? brand.name
  const email = session?.user.email ?? 'Preview mode'
  const initials = (session?.user.email ?? 'HR').slice(0, 2).toUpperCase()

  useEffect(() => {
    const close = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setMenuOpen(false) }
    document.addEventListener('mousedown', close)
    return () => document.removeEventListener('mousedown', close)
  }, [])

  return <header className="flex h-16 items-center justify-between sticky top-0 z-10 border-b border-white/10 bg-void/60 px-5 backdrop-blur-xl md:px-8">
    <div className="flex items-center gap-3"><button className="md:hidden" onClick={onMenu} aria-label="Toggle navigation"><Menu /></button><span className="font-mono text-xs tracking-wide text-slate-500">workspace / <strong className="text-neon">{current}</strong></span></div>
    <div className="flex items-center gap-4">
      <button aria-label="Search" className="text-slate-400 transition hover:text-neon"><Search size={19} /></button>
      <button aria-label="Notifications" className="text-slate-400 transition hover:text-neon"><Bell size={19} /></button>
      <div className="relative" ref={ref}>
        <button aria-label="Account menu" onClick={() => setMenuOpen(o => !o)} className="grid h-9 w-9 place-items-center rounded-full bg-gradient-to-br from-neon to-ion text-sm font-semibold text-slate-950 shadow-[0_0_16px_rgba(34,211,238,0.45)]">{initials}</button>
        {menuOpen && <div className="absolute right-0 z-40 mt-2 w-56 glass !bg-navy/95 p-2">
          <p className="truncate px-3 py-2 font-mono text-xs text-slate-500">{email}</p>
          <button onClick={async () => { await signOut(); navigate('/login') }} className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-slate-300 hover:bg-white/5 hover:text-white"><LogOut size={16} />Sign out</button>
        </div>}
      </div>
    </div>
  </header>
}
