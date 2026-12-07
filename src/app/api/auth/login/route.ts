export const dynamic = "force-dynamic";
import { NextRequest, NextResponse } from 'next/server'
import { authenticateUser } from '@/lib/auth'
import { createSessionToken, sessionCookieOptions } from '@/lib/session'

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}))
    const email = String(body.email || '')
    const password = String(body.password || '')
    if (!email || !password) {
      return NextResponse.json({ error: 'Email y contraseña son requeridos' }, { status: 400 })
    }

    const user = await authenticateUser(email, password)
    if (!user) {
      return NextResponse.json({ error: 'Credenciales inválidas' }, { status: 401 })
    }

    const token = await createSessionToken(user)
    const res = NextResponse.json({ ok: true, user })
    const opts = sessionCookieOptions()
    res.cookies.set(opts.name, token, opts)
    return res
  } catch (e) {
    console.error('LOGIN_ERROR', e)
    return NextResponse.json({ error: 'Error al iniciar sesión' }, { status: 500 })
  }
}
