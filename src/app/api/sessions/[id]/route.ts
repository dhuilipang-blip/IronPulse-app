export const dynamic = "force-dynamic";
import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const body = await req.json()
  const data: Record<string, unknown> = {}
  if (body.title !== undefined) data.title = body.title
  if (body.type !== undefined) data.type = body.type
  if (body.date !== undefined) data.date = new Date(body.date)
  if (body.durationMin !== undefined) data.durationMin = Number(body.durationMin)
  if (body.status !== undefined) data.status = body.status
  if (body.notes !== undefined) data.notes = body.notes || null
  if (body.memberId !== undefined) data.memberId = body.memberId
  if (body.trainerId !== undefined) data.trainerId = body.trainerId || null
  try {
    const session = await prisma.workoutSession.update({
      where: { id: params.id },
      data,
      include: { member: true, trainer: true },
    })
    return NextResponse.json(session)
  } catch {
    return NextResponse.json({ error: 'Error al actualizar sesión' }, { status: 500 })
  }
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  try {
    await prisma.workoutSession.delete({ where: { id: params.id } })
    return NextResponse.json({ ok: true })
  } catch {
    return NextResponse.json({ error: 'Error al eliminar sesión' }, { status: 500 })
  }
}
