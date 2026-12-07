export const dynamic = "force-dynamic";
import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
  const trainers = await prisma.trainer.findMany({
    include: { _count: { select: { members: true, sessions: true } } },
    orderBy: { createdAt: 'desc' },
  })
  return NextResponse.json(trainers)
}

export async function POST(req: NextRequest) {
  const body = await req.json()
  const { name, email, phone, specialty, bio, active } = body
  if (!name || !email || !specialty) return NextResponse.json({ error: 'Nombre, email y especialidad son requeridos' }, { status: 400 })
  try {
    const trainer = await prisma.trainer.create({
      data: { name, email, phone: phone || null, specialty, bio: bio || null, active: active ?? true },
      include: { _count: { select: { members: true, sessions: true } } },
    })
    return NextResponse.json(trainer, { status: 201 })
  } catch (e: unknown) {
    const err = e as { code?: string }
    if (err?.code === 'P2002') return NextResponse.json({ error: 'El email ya está registrado' }, { status: 400 })
    return NextResponse.json({ error: 'Error al crear entrenador' }, { status: 500 })
  }
}
