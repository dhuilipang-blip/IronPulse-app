import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  await prisma.payment.deleteMany()
  await prisma.checkIn.deleteMany()
  await prisma.workoutSession.deleteMany()
  await prisma.member.deleteMany()
  await prisma.trainer.deleteMany()
  await prisma.membershipPlan.deleteMany()

  const basic = await prisma.membershipPlan.create({
    data: { name: 'Básico', description: 'Acceso al gimnasio en horario regular', durationDays: 30, price: 29.99, features: JSON.stringify(['Acceso a sala de pesas', 'Vestidores', 'Horario 6am-10pm']) }
  })
  const pro = await prisma.membershipPlan.create({
    data: { name: 'Pro', description: 'Para quienes entrenan en serio', durationDays: 30, price: 59.99, features: JSON.stringify(['Todo lo del Básico', 'Clases grupales', '1 sesión PT/mes', 'Acceso 24/7']) }
  })
  const elite = await prisma.membershipPlan.create({
    data: { name: 'Elite', description: 'Experiencia completa IronPulse', durationDays: 30, price: 99.99, features: JSON.stringify(['Todo lo del Pro', 'PT semanal', 'Plan nutricional', 'Sauna y spa', 'Invitados']) }
  })

  const t1 = await prisma.trainer.create({ data: { name: 'Valentina Ríos', email: 'valentina@ironpulse.com', phone: '+34 600 111 222', specialty: 'Fuerza & Powerlifting', bio: 'Campeona nacional de powerlifting. 8 años de experiencia.' } })
  const t2 = await prisma.trainer.create({ data: { name: 'Marco Díaz', email: 'marco@ironpulse.com', phone: '+34 600 333 444', specialty: 'HIIT & Acondicionamiento', bio: 'Especialista en transformación física y rendimiento.' } })
  const t3 = await prisma.trainer.create({ data: { name: 'Sofía Navarro', email: 'sofia@ironpulse.com', phone: '+34 600 555 666', specialty: 'Movilidad & Yoga', bio: 'Enfoque integral: cuerpo y mente en equilibrio.' } })

  const members = await Promise.all([
    prisma.member.create({ data: { firstName: 'Carlos', lastName: 'Mendoza', email: 'carlos@example.com', phone: '+34 611 000 001', goal: 'Ganar masa muscular', status: 'ACTIVE', membershipPlanId: pro.id, trainerId: t1.id, joinDate: new Date('2026-09-15') } }),
    prisma.member.create({ data: { firstName: 'Laura', lastName: 'García', email: 'laura@example.com', phone: '+34 611 000 002', goal: 'Perder grasa', status: 'ACTIVE', membershipPlanId: basic.id, trainerId: t2.id, joinDate: new Date('2026-10-01') } }),
    prisma.member.create({ data: { firstName: 'Diego', lastName: 'Torres', email: 'diego@example.com', phone: '+34 611 000 003', goal: 'Preparación maratón', status: 'ACTIVE', membershipPlanId: elite.id, trainerId: t2.id, joinDate: new Date('2026-07-20') } }),
    prisma.member.create({ data: { firstName: 'Ana', lastName: 'Ruiz', email: 'ana@example.com', phone: '+34 611 000 004', goal: 'Flexibilidad y bienestar', status: 'PAUSED', membershipPlanId: pro.id, trainerId: t3.id, joinDate: new Date('2026-08-10') } }),
    prisma.member.create({ data: { firstName: 'Javier', lastName: 'López', email: 'javier@example.com', phone: '+34 611 000 005', goal: 'Fuerza general', status: 'ACTIVE', membershipPlanId: basic.id, trainerId: t1.id, joinDate: new Date('2026-11-05') } }),
    prisma.member.create({ data: { firstName: 'María', lastName: 'Santos', email: 'maria@example.com', phone: '+34 611 000 006', goal: 'Tonificación', status: 'EXPIRED', membershipPlanId: basic.id, joinDate: new Date('2026-05-01') } }),
  ])

  const now = new Date()
  const day = 24 * 60 * 60 * 1000
  await prisma.workoutSession.createMany({
    data: [
      { title: 'Fuerza tren superior', type: 'Fuerza', date: new Date(now.getTime() + day), durationMin: 60, status: 'SCHEDULED', memberId: members[0].id, trainerId: t1.id },
      { title: 'HIIT quema grasa', type: 'HIIT', date: new Date(now.getTime() + day * 2), durationMin: 45, status: 'SCHEDULED', memberId: members[1].id, trainerId: t2.id },
      { title: 'Carrera tempo', type: 'Cardio', date: new Date(now.getTime() - day), durationMin: 50, status: 'COMPLETED', memberId: members[2].id, trainerId: t2.id },
      { title: 'Movilidad y core', type: 'Movilidad', date: new Date(now.getTime() + day * 3), durationMin: 45, status: 'SCHEDULED', memberId: members[3].id, trainerId: t3.id },
      { title: 'Pierna completa', type: 'Fuerza', date: new Date(now.getTime() - day * 2), durationMin: 75, status: 'COMPLETED', memberId: members[4].id, trainerId: t1.id },
      { title: 'Full body', type: 'Fuerza', date: new Date(now.getTime() + day * 4), durationMin: 60, status: 'SCHEDULED', memberId: members[0].id, trainerId: t1.id },
    ]
  })

  for (const m of members.slice(0, 4)) {
    await prisma.checkIn.createMany({
      data: [
        { memberId: m.id, date: new Date(now.getTime() - day * 1) },
        { memberId: m.id, date: new Date(now.getTime() - day * 3) },
        { memberId: m.id, date: new Date(now.getTime() - day * 5) },
      ]
    })
  }
  await prisma.checkIn.create({ data: { memberId: members[4].id, date: new Date(now.getTime() - day * 2) } })

  await prisma.payment.createMany({
    data: [
      { memberId: members[0].id, amount: 59.99, method: 'Tarjeta', status: 'PAID', date: new Date(now.getTime() - day * 5) },
      { memberId: members[1].id, amount: 29.99, method: 'Efectivo', status: 'PAID', date: new Date(now.getTime() - day * 10) },
      { memberId: members[2].id, amount: 99.99, method: 'Tarjeta', status: 'PAID', date: new Date(now.getTime() - day * 2) },
      { memberId: members[3].id, amount: 59.99, method: 'Transferencia', status: 'PENDING', date: new Date(now.getTime() - day * 1) },
      { memberId: members[5].id, amount: 29.99, method: 'Tarjeta', status: 'OVERDUE', date: new Date(now.getTime() - day * 20) },
    ]
  })

  console.log('Seed completado')
}

main().catch(e => { console.error(e); process.exit(1) }).finally(() => prisma.$disconnect())
