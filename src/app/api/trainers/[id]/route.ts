export const dynamic = "force-dynamic";
import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const body = await req.json()
  try {
    const trainer = await prisma.trainer.update({
      where: { id: params.id },
      data: {
        ...(body.name !== undefined && { name: body.name }),
        ...(body.email !== undefined && { email: body.email }),
        ...(body.phone !== undefined && { phone: body.phone || null }),
        ...(body.specialty !== undefined && { specialty: body.specialty }),
        ...(body.bio !== undefined && { bio: body.bio || null }),
        ...(body.active !== undefined && { active: body.active }),
      },
      include: { _count: { select: { members: true, sessions: true } } },
    })
    return NextResponse.json(trainer)
  } catch (e: unknown) {
    const err = e as { code?: string }
    if (err?.code === 'P2002') return NextResponse.json({ error: 'El email ya está registrado' }, { status: 400 })
    return NextResponse.json({ error: 'Error al actualizar entrenador' }, { status: 500 })
  }
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  try {
    await prisma.trainer.delete({ where: { id: params.id } })
    return NextResponse.json({ ok: true })
  } catch {
    return NextResponse.json({ error: 'Error al eliminar entrenador' }, { status: 500 })
  }
}
