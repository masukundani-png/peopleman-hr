import { brand } from '../brand'
import { useEffect, useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import Sidebar from './Sidebar'
import Header from './Header'

export default function AppLayout() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const { pathname } = useLocation()
  useEffect(() => { setMobileOpen(false) }, [pathname])
  return <div className="min-h-screen md:flex">
    <Sidebar open={mobileOpen} onClose={() => setMobileOpen(false)} />
    <main className="min-w-0 flex-1">
      <Header onMenu={() => setMobileOpen(o => !o)} />
      <div className="mx-auto max-w-7xl p-5 md:p-8">
        <Outlet />
        <p className="mt-10 text-center font-mono text-[11px] tracking-widest text-slate-600">{brand.product} · Development build · Not production-certified</p>
      </div>
    </main>
  </div>
}
