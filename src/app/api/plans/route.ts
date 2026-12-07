export const dynamic = "force-dynamic";
import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
  const plans = await prisma.membershipPlan.findMany({
    include: { _count: { select: { members: true } } },
    orderBy: { price: 'asc' },
  })
  return NextResponse.json(plans)
}

export async function POST(req: NextRequest) {
  const body = await req.json()
  const { name, description, durationDays, price, features, active } = body
  if (!name || !durationDays || price === undefined) return NextResponse.json({ error: 'Nombre, duración y precio son requeridos' }, { status: 400 })
  const plan = await prisma.membershipPlan.create({
    data: {
      name,
      description: description || null,
      durationDays: Number(durationDays),
      price: Number(price),
      features: JSON.stringify(Array.isArray(features) ? features : String(features || '').split('\n').map((s: string) => s.trim()).filter(Boolean)),
      active: active ?? true,
    },
    include: { _count: { select: { members: true } } },
  })
  return NextResponse.json(plan, { status: 201 })
}
