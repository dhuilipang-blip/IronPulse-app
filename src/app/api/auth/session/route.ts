export const dynamic = "force-dynamic";
import { NextRequest, NextResponse } from 'next/server'
import { SESSION_COOKIE, verifySessionToken } from '@/lib/session'

export async function GET(req: NextRequest) {
  const token = req.cookies.get(SESSION_COOKIE)?.value
  const payload = await verifySessionToken(token)
  if (!payload) return NextResponse.json({ user: null })
  return NextResponse.json({ user: payload.user })
}
