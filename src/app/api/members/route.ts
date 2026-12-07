export const dynamic = "force-dynamic";
import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
  const members = await prisma.member.findMany({
    include: { membershipPlan: true, trainer: true, _count: { select: { checkIns: true } } },
    orderBy: { createdAt: 'desc' },
  })
  return NextResponse.json(members)
}

export async function POST(req: NextRequest) {
  const body = await req.json()
  const { firstName, lastName, email, phone, goal, notes, status, membershipPlanId, trainerId } = body
  if (!firstName || !lastName || !email) {
    return NextResponse.json({ error: 'Nombre, apellido y email son requeridos' }, { status: 400 })
  }
  try {
    const member = await prisma.member.create({
      data: {
        firstName, lastName, email,
        phone: phone || null,
        goal: goal || null,
        notes: notes || null,
        status: status || 'ACTIVE',
        membershipPlanId: membershipPlanId || null,
        trainerId: trainerId || null,
      },
      include: { membershipPlan: true, trainer: true, _count: { select: { checkIns: true } } },
    })
    return NextResponse.json(member, { status: 201 })
  } catch (e: unknown) {
    const err = e as { code?: string }
    if (err?.code === 'P2002') return NextResponse.json({ error: 'El email ya está registrado' }, { status: 400 })
    return NextResponse.json({ error: 'Error al crear miembro' }, { status: 500 })
  }
}
