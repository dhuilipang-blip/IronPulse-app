export const dynamic = "force-dynamic";
import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const body = await req.json()
  const data: Record<string, unknown> = {}
  if (body.name !== undefined) data.name = body.name
  if (body.description !== undefined) data.description = body.description || null
  if (body.durationDays !== undefined) data.durationDays = Number(body.durationDays)
  if (body.price !== undefined) data.price = Number(body.price)
  if (body.features !== undefined) {
    data.features = JSON.stringify(Array.isArray(body.features) ? body.features : String(body.features || '').split('\n').map((s: string) => s.trim()).filter(Boolean))
  }
  if (body.active !== undefined) data.active = body.active
  try {
    const plan = await prisma.membershipPlan.update({
      where: { id: params.id },
      data,
      include: { _count: { select: { members: true } } },
    })
    return NextResponse.json(plan)
  } catch {
    return NextResponse.json({ error: 'Error al actualizar plan' }, { status: 500 })
  }
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  try {
    await prisma.membershipPlan.delete({ where: { id: params.id } })
    return NextResponse.json({ ok: true })
  } catch {
    return NextResponse.json({ error: 'Error al eliminar plan' }, { status: 500 })
  }
}
