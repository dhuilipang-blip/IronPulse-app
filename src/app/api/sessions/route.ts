export const dynamic = "force-dynamic";
import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
  const sessions = await prisma.workoutSession.findMany({
    include: { member: true, trainer: true },
    orderBy: { date: 'desc' },
  })
  return NextResponse.json(sessions)
}

export async function POST(req: NextRequest) {
  const body = await req.json()
  const { title, type, date, durationMin, status, notes, memberId, trainerId } = body
  if (!title || !type || !date || !durationMin || !memberId) {
    return NextResponse.json({ error: 'Título, tipo, fecha, duración y miembro son requeridos' }, { status: 400 })
  }
  const session = await prisma.workoutSession.create({
    data: {
      title, type,
      date: new Date(date),
      durationMin: Number(durationMin),
      status: status || 'SCHEDULED',
      notes: notes || null,
      memberId,
      trainerId: trainerId || null,
    },
    include: { member: true, trainer: true },
  })
  return NextResponse.json(session, { status: 201 })
}
