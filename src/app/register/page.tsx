'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { IconFlame } from '@/components/icons'

export default function RegisterPage() {
  const router = useRouter()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    if (password !== confirm) { setError('Las contraseñas no coinciden.'); return }
    if (password.length < 6) { setError('La contraseña debe tener al menos 6 caracteres.'); return }
    setLoading(true)
    const res = await fetch('/api/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, password }),
    })
    const data = await res.json()
    setLoading(false)
    if (!res.ok) { setError(data.error || 'Error al registrar.'); return }
    router.push('/login?registered=1')
  }

  return (
    <div className="min-h-screen bg-[#0b0d10] flex">
      <div className="flex-1 flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-md">
          <div className="flex items-center gap-3 mb-10">
            <div className="w-12 h-12 rounded-xl bg-[#c6f135] flex items-center justify-center text-[#0b0d10] shadow-[0_0_30px_rgba(198,241,53,0.25)]">
              <IconFlame size={22} />
            </div>
            <div>
              <div className="font-[family-name:var(--font-geist-mono)] text-base tracking-[0.18em] text-[#c6f135] font-semibold">IRONPULSE</div>
              <div className="text-[11px] tracking-[0.25em] text-[#9ca3af] uppercase -mt-0.5">Pro</div>
            </div>
          </div>

          <p className="text-[11px] font-semibold tracking-[0.25em] text-[#c6f135] uppercase mb-3 font-[family-name:var(--font-geist-mono)]">Registro</p>
          <h1 className="text-3xl font-semibold tracking-tight text-[#f5f5f5] mb-2">Crea tu cuenta</h1>
          <p className="text-sm text-[#9ca3af] mb-8">Configura el acceso de administrador para tu gimnasio.</p>

          {error && (
            <div className="mb-5 px-4 py-3 rounded-lg bg-red-400/10 border border-red-400/25 text-red-300 text-sm">{error}</div>
          )}

          <form onSubmit={onSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-[#b6beca] mb-1.5 tracking-wide">Nombre completo</label>
              <input type="text" required value={name} onChange={(e) => setName(e.target.value)}
                className="w-full bg-[#0f1216] border border-[#2a313c] rounded-lg px-3.5 py-3 text-sm text-[#f3f4f6] placeholder:text-[#6b7280] focus:outline-none focus:border-[#c6f135]/60 focus:ring-1 focus:ring-[#c6f135]/30 transition-colors"
                placeholder="Nombre del administrador" />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#b6beca] mb-1.5 tracking-wide">Email</label>
              <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-[#0f1216] border border-[#2a313c] rounded-lg px-3.5 py-3 text-sm text-[#f3f4f6] placeholder:text-[#6b7280] focus:outline-none focus:border-[#c6f135]/60 focus:ring-1 focus:ring-[#c6f135]/30 transition-colors"
                placeholder="admin@gym.com" />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#b6beca] mb-1.5 tracking-wide">Contraseña</label>
              <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-[#0f1216] border border-[#2a313c] rounded-lg px-3.5 py-3 text-sm text-[#f3f4f6] placeholder:text-[#6b7280] focus:outline-none focus:border-[#c6f135]/60 focus:ring-1 focus:ring-[#c6f135]/30 transition-colors"
                placeholder="Mínimo 6 caracteres" />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#b6beca] mb-1.5 tracking-wide">Confirmar contraseña</label>
              <input type="password" required value={confirm} onChange={(e) => setConfirm(e.target.value)}
                className="w-full bg-[#0f1216] border border-[#2a313c] rounded-lg px-3.5 py-3 text-sm text-[#f3f4f6] placeholder:text-[#6b7280] focus:outline-none focus:border-[#c6f135]/60 focus:ring-1 focus:ring-[#c6f135]/30 transition-colors"
                placeholder="Repite la contraseña" />
            </div>
            <button type="submit" disabled={loading}
              className="w-full mt-2 inline-flex items-center justify-center gap-2 font-medium transition-all duration-200 disabled:opacity-50 rounded-lg px-4 py-3 text-sm bg-[#c6f135] text-[#0b0d10] hover:bg-[#d7fb5a] shadow-[0_0_0_1px_rgba(198,241,53,0.4),0_8px_24px_rgba(198,241,53,0.15)]">
              {loading ? 'Creando cuenta...' : 'Crear cuenta'}
            </button>
          </form>

          <p className="mt-6 text-sm text-[#9ca3af]">
            ¿Ya tienes cuenta? <Link href="/login" className="text-[#c6f135] hover:underline">Inicia sesión</Link>
          </p>
        </div>
      </div>
      <div className="hidden lg:flex flex-1 relative border-l border-[#1f252e] bg-[#0f1216] items-end p-10 overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_right,_rgba(198,241,53,0.16),_transparent_55%)]" />
        <div className="absolute top-16 right-16 font-[family-name:var(--font-geist-mono)] text-[120px] leading-none font-bold text-white/[0.03] select-none">01</div>
        <div className="relative">
          <p className="font-[family-name:var(--font-geist-mono)] text-[11px] tracking-[0.3em] text-[#c6f135] uppercase mb-3">Empieza hoy</p>
          <h2 className="text-3xl font-semibold text-[#f5f5f5] tracking-tight leading-tight max-w-md">Tu gimnasio merece un sistema a su altura.</h2>
          <p className="mt-3 text-sm text-[#9ca3af] max-w-sm">Configura tu cuenta en segundos y toma el control de la operación.</p>
        </div>
      </div>
    </div>
  )
}
