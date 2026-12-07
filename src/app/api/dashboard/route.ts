export const dynamic = "force-dynamic";
import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

function monthKey(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
}

function monthLabel(d: Date) {
  return d.toLocaleDateString('es-ES', { month: 'short' }).replace('.', '')
}

export async function GET() {
  const now = new Date()
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1)
  const startOfNext = new Date(now.getFullYear(), now.getMonth() + 1, 1)
  const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)
  const inSevenDays = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000)
  const sixMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 5, 1)

  const [totalMembers, activeMembers, trainers, sessionsThisMonth, revenueAgg, recentCheckIns, upcomingSessions, recentMembers, planDistribution, payments, checkInsRange, sessionsRange, statusGroups] = await Promise.all([
    prisma.member.count(),
    prisma.member.count({ where: { status: 'ACTIVE' } }),
    prisma.trainer.count({ where: { active: true } }),
    prisma.workoutSession.count({ where: { date: { gte: startOfMonth, lt: startOfNext } } }),
    prisma.payment.aggregate({ _sum: { amount: true }, where: { status: 'PAID', date: { gte: startOfMonth, lt: startOfNext } } }),
    prisma.checkIn.findMany({ where: { date: { gte: sevenDaysAgo } }, include: { member: true }, orderBy: { date: 'desc' }, take: 6 }),
    prisma.workoutSession.findMany({ where: { date: { gte: now, lte: inSevenDays }, status: 'SCHEDULED' }, include: { member: true, trainer: true }, orderBy: { date: 'asc' }, take: 5 }),
    prisma.member.findMany({ orderBy: { createdAt: 'desc' }, take: 5, include: { membershipPlan: true } }),
    prisma.membershipPlan.findMany({ include: { _count: { select: { members: true } } }, orderBy: { price: 'asc' } }),
    prisma.payment.findMany({ where: { status: 'PAID', date: { gte: sixMonthsAgo } }, select: { amount: true, date: true } }),
    prisma.checkIn.findMany({ where: { date: { gte: sixMonthsAgo } }, select: { date: true } }),
    prisma.workoutSession.findMany({ where: { date: { gte: sixMonthsAgo } }, select: { date: true, status: true } }),
    prisma.member.groupBy({ by: ['status'], _count: { status: true } }),
  ])

  // Build last 6 months series
  const months: { key: string; label: string; year: number; month: number }[] = []
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1)
    months.push({ key: monthKey(d), label: monthLabel(d), year: d.getFullYear(), month: d.getMonth() })
  }

  const monthlySeries = months.map((m) => {
    const inMonth = (date: Date) => {
      const d = new Date(date)
      return d.getFullYear() === m.year && d.getMonth() === m.month
    }
    const revenue = payments.filter(p => inMonth(p.date)).reduce((a, b) => a + b.amount, 0)
    const checkIns = checkInsRange.filter(c => inMonth(c.date)).length
    const sessions = sessionsRange.filter(s => inMonth(s.date)).length
    return { month: m.label.charAt(0).toUpperCase() + m.label.slice(1), revenue, checkIns, sessions }
  })

  const statusDistribution = ['ACTIVE', 'PAUSED', 'EXPIRED', 'CANCELLED'].map((s) => ({
    status: s,
    count: statusGroups.find(g => g.status === s)?._count.status ?? 0,
  }))

  return NextResponse.json({
    stats: {
      totalMembers,
      activeMembers,
      trainers,
      sessionsThisMonth,
      monthlyRevenue: revenueAgg._sum.amount ?? 0,
    },
    recentCheckIns,
    upcomingSessions,
    recentMembers,
    planDistribution,
    monthlySeries,
    statusDistribution,
  })
}
