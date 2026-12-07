export const dynamic = "force-dynamic";
import { NextRequest, NextResponse } from 'next/server'
import { SESSION_COOKIE, verifySessionToken, createSessionToken } from '@/lib/session'

export const runtime = 'edge'

export async function GET(req: NextRequest) {
  const token = req.cookies.get(SESSION_COOKIE)?.value
  const payload = await verifySessionToken(token)
  const testToken = await createSessionToken({ id: '1', name: 'T', email: 't@t.com', role: 'ADMIN' })
  const testVerify = await verifySessionToken(testToken)
  return NextResponse.json({
    hasToken: !!token,
    tokenLen: token?.length || 0,
    verified: !!payload,
    email: payload?.user?.email || null,
    testVerified: !!testVerify,
  })
}
