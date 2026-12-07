export const dynamic = "force-dynamic";
import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
  const checkins = await prisma.checkIn.findMany({
    include: { member: true },
    orderBy: { date: 'desc' },
    take: 50,
  })
  return NextResponse.json(checkins)
}

export async function POST(req: NextRequest) {
  const body = await req.json()
  if (!body.memberId) return NextResponse.json({ error: 'memberId requerido' }, { status: 400 })
  const checkIn = await prisma.checkIn.create({
    data: { memberId: body.memberId, note: body.note || null },
    include: { member: true },
  })
  return NextResponse.json(checkIn, { status: 201 })
}
