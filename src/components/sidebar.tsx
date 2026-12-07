'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { IconFlame } from './icons'

const NAV_ITEMS = [
  { href: '/', label: 'Hoy y Progreso', icon: '⚡' },
  { href: '/ejercicios', label: 'Ejercicios por Músculo', icon: '💪' },
  { href: '/rutinas', label: 'Planes y Series', icon: '📋' },
  { href: '/nutricion', label: 'Peso y Nutrición', icon: '🥗' },
]

export function Sidebar() {
  const pathname = usePathname()

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' }).catch(() => {})
    window.location.assign('/login')
  }

  return (
    <aside className="w-full lg:w-[260px] lg:fixed lg:inset-y-0 bg-[#0b0d10] border-b lg:border-b-0 lg:border-r border-[#1f252e] flex flex-col justify-between z-30">
      <div>
        <div className="p-6 flex items-center gap-3 border-b border-[#1f252e]">
          <div className="w-10 h-10 rounded-xl bg-[#c6f135] flex items-center justify-center text-[#0b0d10] shadow-[0_0_25px_rgba(198,241,53,0.25)]">
            <IconFlame size={20} />
          </div>
          <div>
            <div className="font-mono text-sm tracking-[0.18em] text-[#c6f135] font-semibold">
              IRONPULSE
            </div>
            <div className="text-[10px] tracking-[0.25em] text-[#9ca3af] uppercase">
              Fuerza & Nutrición
            </div>
          </div>
        </div>

        <nav className="p-4 space-y-1.5">
          <div className="px-3 py-2 text-[10px] font-mono tracking-[0.25em] text-[#6b7280] uppercase">
            Tu Entrenamiento
          </div>
          {NAV_ITEMS.map((item) => {
            const active = pathname === item.href
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm transition-all ${
                  active
                    ? 'bg-[#c6f135]/10 text-[#c6f135] border border-[#c6f135]/30 font-medium'
                    : 'text-[#9ca3af] hover:text-[#f3f4f6] hover:bg-[#141820]'
                }`}
              >
                <span className="flex items-center gap-3">
                  <span>{item.icon}</span>
                  <span>{item.label}</span>
                </span>
                {active && <span className="w-1.5 h-1.5 rounded-full bg-[#c6f135]" />}
              </Link>
            )
          })}
        </nav>
      </div>

      <div className="p-4 border-t border-[#1f252e]">
        <button
          onClick={handleLogout}
          className="w-full px-3.5 py-2.5 rounded-xl text-xs font-medium text-[#9ca3af] hover:text-[#f3f4f6] hover:bg-[#141820] border border-[#1f252e] transition-colors text-left"
        >
          Cerrar sesión
        </button>
      </div>
    </aside>
  )
}
