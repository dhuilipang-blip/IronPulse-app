'use client'

import { useState, Suspense } from 'react'
import { useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { IconFlame } from '@/components/icons'

function LoginForm() {
  const searchParams = useSearchParams()
  const registered = searchParams.get('registered')
  const callbackUrl = searchParams.get('callbackUrl') || '/'
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        setError(data.error || 'Credenciales inválidas. Verifica tu email y contraseña.')
        return
      }
      window.location.assign(callbackUrl)
    } catch {
      setError('No se pudo iniciar sesión. Intenta de nuevo.')
    } finally {
      setLoading(false)
    }
  }

  return (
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

      <p className="text-[11px] font-semibold tracking-[0.25em] text-[#c6f135] uppercase mb-3 font-[family-name:var(--font-geist-mono)]">Acceso</p>
      <h1 className="text-3xl font-semibold tracking-tight text-[#f5f5f5] mb-2">Bienvenido de vuelta</h1>
      <p className="text-sm text-[#9ca3af] mb-8">Ingresa tu correo y contraseña (mín. 4 caracteres) para abrir tu bitácora.</p>

      {registered && (
        <div className="mb-5 px-4 py-3 rounded-lg bg-[#c6f135]/10 border border-[#c6f135]/25 text-[#c6f135] text-sm">
          Cuenta creada. Ya puedes iniciar sesión.
        </div>
      )}
      {error && (
        <div className="mb-5 px-4 py-3 rounded-lg bg-red-400/10 border border-red-400/25 text-red-300 text-sm">
          {error}
        </div>
      )}

      <form onSubmit={onSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-medium text-[#b6beca] mb-1.5 tracking-wide">Email</label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full bg-[#0f1216] border border-[#2a313c] rounded-lg px-3.5 py-3 text-sm text-[#f3f4f6] placeholder:text-[#6b7280] focus:outline-none focus:border-[#c6f135]/60 focus:ring-1 focus:ring-[#c6f135]/30 transition-colors"
            placeholder="admin@gym.com"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-[#b6beca] mb-1.5 tracking-wide">Contraseña</label>
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full bg-[#0f1216] border border-[#2a313c] rounded-lg px-3.5 py-3 text-sm text-[#f3f4f6] placeholder:text-[#6b7280] focus:outline-none focus:border-[#c6f135]/60 focus:ring-1 focus:ring-[#c6f135]/30 transition-colors"
            placeholder="••••••••"
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="w-full mt-2 inline-flex items-center justify-center gap-2 font-medium transition-all duration-200 disabled:opacity-50 rounded-lg px-4 py-3 text-sm bg-[#c6f135] text-[#0b0d10] hover:bg-[#d7fb5a] shadow-[0_0_0_1px_rgba(198,241,53,0.4),0_8px_24px_rgba(198,241,53,0.15)]"
        >
          {loading ? 'Iniciando sesión...' : 'Iniciar sesión'}
        </button>
      </form>

      <p className="mt-6 text-sm text-[#9ca3af]">
        ¿No tienes cuenta?{' '}
        <Link href="/register" className="text-[#c6f135] hover:underline">Crear cuenta</Link>
      </p>
    </div>
  )
}

export default function LoginPage() {
  return (
    <div className="min-h-screen bg-[#0b0d10] flex">
      <div className="flex-1 flex items-center justify-center px-6 py-12">
        <Suspense fallback={<div className="text-[#9ca3af] text-sm">Cargando...</div>}>
          <LoginForm />
        </Suspense>
      </div>
      <div className="hidden lg:flex flex-1 relative border-l border-[#1f252e] bg-[#0f1216] items-end p-10 overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_rgba(198,241,53,0.18),_transparent_55%),radial-gradient(ellipse_at_bottom_left,_rgba(198,241,53,0.08),_transparent_50%)]" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[420px] h-[420px] rounded-full border border-[#c6f135]/10" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[280px] h-[280px] rounded-full border border-[#c6f135]/15" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[140px] h-[140px] rounded-full bg-[#c6f135]/5 border border-[#c6f135]/25 flex items-center justify-center">
          <span className="font-[family-name:var(--font-geist-mono)] text-[#c6f135] text-4xl font-bold tracking-tight">IP</span>
        </div>
        <div className="relative">
          <p className="font-[family-name:var(--font-geist-mono)] text-[11px] tracking-[0.3em] text-[#c6f135] uppercase mb-3">IronPulse Pro</p>
          <h2 className="text-3xl font-semibold text-[#f5f5f5] tracking-tight leading-tight max-w-md">El control total de tu gimnasio, en un solo lugar.</h2>
          <p className="mt-3 text-sm text-[#9ca3af] max-w-sm">Miembros, entrenadores, planes y sesiones. Rendimiento real, sin ruido.</p>
        </div>
      </div>
    </div>
  )
}
