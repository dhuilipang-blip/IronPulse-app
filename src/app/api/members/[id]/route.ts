export const dynamic = "force-dynamic";
import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const body = await req.json()
  const { firstName, lastName, email, phone, goal, notes, status, membershipPlanId, trainerId } = body
  try {
    const member = await prisma.member.update({
      where: { id: params.id },
      data: {
        ...(firstName !== undefined && { firstName }),
        ...(lastName !== undefined && { lastName }),
        ...(email !== undefined && { email }),
        ...(phone !== undefined && { phone: phone || null }),
        ...(goal !== undefined && { goal: goal || null }),
        ...(notes !== undefined && { notes: notes || null }),
        ...(status !== undefined && { status }),
        ...(membershipPlanId !== undefined && { membershipPlanId: membershipPlanId || null }),
        ...(trainerId !== undefined && { trainerId: trainerId || null }),
      },
      include: { membershipPlan: true, trainer: true, _count: { select: { checkIns: true } } },
    })
    return NextResponse.json(member)
  } catch (e: unknown) {
    const err = e as { code?: string }
    if (err?.code === 'P2002') return NextResponse.json({ error: 'El email ya está registrado' }, { status: 400 })
    return NextResponse.json({ error: 'Error al actualizar miembro' }, { status: 500 })
  }
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  try {
    await prisma.member.delete({ where: { id: params.id } })
    return NextResponse.json({ ok: true })
  } catch {
    return NextResponse.json({ error: 'Error al eliminar miembro' }, { status: 500 })
  }
}
