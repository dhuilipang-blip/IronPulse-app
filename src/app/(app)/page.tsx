'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { DEFAULT_WEEKLY_SPLIT, DayPlan } from '@/lib/fitness-data'

export default function HomePage() {
  const [split, setSplit] = useState<DayPlan[]>(DEFAULT_WEEKLY_SPLIT)
  const [nutritionSummary, setNutritionSummary] = useState<{
    targetCalories: number
    consumedCalories: number
    goalLabel: string
    weightKg: number
  }>({
    targetCalories: 2650,
    consumedCalories: 0,
    goalLabel: 'Subir masa muscular',
    weightKg: 74,
  })

  useEffect(() => {
    const savedSplit = localStorage.getItem('ip_weekly_split')
    if (savedSplit) {
      try {
        setSplit(JSON.parse(savedSplit))
      } catch {}
    }
    const savedNutri = localStorage.getItem('ip_nutrition_state')
    if (savedNutri) {
      try {
        const parsed = JSON.parse(savedNutri)
        const consumed = (parsed.meals || []).reduce(
          (acc: number, m: { calories: number }) => acc + (Number(m.calories) || 0),
          0
        )
        setNutritionSummary({
          targetCalories: parsed.targetCalories || 2650,
          consumedCalories: consumed,
          goalLabel: parsed.goalLabel || 'Subir masa muscular',
          weightKg: parsed.weightKg || 74,
        })
      } catch {}
    }
  }, [])

  const totalSets = split.reduce(
    (sum, d) => sum + d.exercises.reduce((s, e) => s + e.sets.length, 0),
    0
  )
  const completedSets = split.reduce(
    (sum, d) =>
      sum +
      d.exercises.reduce(
        (s, e) => s + e.sets.filter((st) => st.completed).length,
        0
      ),
    0
  )

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="font-mono text-[11px] tracking-[0.25em] text-[#c6f135] uppercase mb-2">
            Bitácora Personal
          </p>
          <h1 className="text-3xl font-semibold text-[#f3f4f6] tracking-tight">
            Tu Entrenamiento y Nutrición
          </h1>
          <p className="text-sm text-[#9ca3af] mt-1">
            Controla tus series, repeticiones, peso corporal y plan de comidas según tu objetivo.
          </p>
        </div>
        <div className="flex gap-3">
          <Link
            href="/rutinas"
            className="px-4 py-2.5 rounded-xl bg-[#c6f135] text-[#0b0d10] text-sm font-medium hover:bg-[#d7fb5a] transition-colors"
          >
            Entrenar hoy →
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl bg-[#11141b] border border-[#1f252e]">
          <p className="text-[11px] font-mono tracking-wider text-[#9ca3af] uppercase">
            Series Completadas
          </p>
          <p className="text-3xl font-semibold text-[#f3f4f6] mt-2">
            {completedSets} <span className="text-base text-[#6b7280]">/ {totalSets}</span>
          </p>
          <p className="text-xs text-[#c6f135] mt-1">Progreso semanal del split</p>
        </div>

        <div className="p-5 rounded-2xl bg-[#11141b] border border-[#1f252e]">
          <p className="text-[11px] font-mono tracking-wider text-[#9ca3af] uppercase">
            Calorías de Hoy
          </p>
          <p className="text-3xl font-semibold text-[#f3f4f6] mt-2">
            {nutritionSummary.consumedCalories}{' '}
            <span className="text-base text-[#6b7280]">/ {nutritionSummary.targetCalories} kcal</span>
          </p>
          <p className="text-xs text-[#9ca3af] mt-1">{nutritionSummary.goalLabel}</p>
        </div>

        <div className="p-5 rounded-2xl bg-[#11141b] border border-[#1f252e]">
          <p className="text-[11px] font-mono tracking-wider text-[#9ca3af] uppercase">
            Peso Actual
          </p>
          <p className="text-3xl font-semibold text-[#f3f4f6] mt-2">
            {nutritionSummary.weightKg} kg
          </p>
          <Link href="/nutricion" className="text-xs text-[#c6f135] hover:underline mt-1 inline-block">
            Actualizar datos y dieta →
          </Link>
        </div>

        <div className="p-5 rounded-2xl bg-[#11141b] border border-[#1f252e]">
          <p className="text-[11px] font-mono tracking-wider text-[#9ca3af] uppercase">
            Días de Fuerza
          </p>
          <p className="text-3xl font-semibold text-[#f3f4f6] mt-2">{split.length} días</p>
          <p className="text-xs text-[#9ca3af] mt-1">Lunes · Martes · Jueves · Viernes</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="p-6 rounded-2xl bg-[#11141b] border border-[#1f252e] space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-[#f3f4f6]">Plan Semanal de Fuerza</h2>
            <Link href="/rutinas" className="text-xs text-[#c6f135] hover:underline">
              Editar series y pesos →
            </Link>
          </div>
          <div className="space-y-3">
            {split.map((day) => (
              <div
                key={day.day}
                className="p-4 rounded-xl bg-[#0b0d10] border border-[#1f252e] flex items-center justify-between"
              >
                <div>
                  <span className="text-xs font-mono text-[#c6f135] uppercase">{day.day}</span>
                  <h3 className="text-sm font-medium text-[#f3f4f6]">{day.focus}</h3>
                  <p className="text-xs text-[#9ca3af] mt-0.5">
                    {day.exercises.map((e) => e.name).join(' · ')}
                  </p>
                </div>
                <span className="text-xs font-mono text-[#9ca3af]">
                  {day.exercises.reduce((a, e) => a + e.sets.length, 0)} series
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="p-6 rounded-2xl bg-[#11141b] border border-[#1f252e] flex flex-col justify-between space-y-4">
          <div className="space-y-3">
            <p className="font-mono text-[11px] tracking-[0.25em] text-[#c6f135] uppercase">
              Accesos Rápidos
            </p>
            <h2 className="text-xl font-semibold text-[#f3f4f6]">
              ¿Qué quieres hacer ahora?
            </h2>
            <p className="text-sm text-[#9ca3af]">
              Explora ejercicios de fuerza organizados por grupo muscular o calcula qué comer exactamente según tu estatura, edad y peso.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            <Link
              href="/ejercicios"
              className="p-4 rounded-xl bg-[#0b0d10] border border-[#1f252e] hover:border-[#c6f135]/50 transition-colors"
            >
              <div className="text-lg mb-1">💪</div>
              <div className="text-sm font-medium text-[#f3f4f6]">Ejercicios por Músculo</div>
              <div className="text-xs text-[#9ca3af] mt-1">
                Pecho, Espalda, Piernas, Hombros, Brazos y Core
              </div>
            </Link>
            <Link
              href="/nutricion"
              className="p-4 rounded-xl bg-[#0b0d10] border border-[#1f252e] hover:border-[#c6f135]/50 transition-colors"
            >
              <div className="text-lg mb-1">🥗</div>
              <div className="text-sm font-medium text-[#f3f4f6]">Peso y Nutrición</div>
              <div className="text-xs text-[#9ca3af] mt-1">
                Dieta para subir o bajar peso + contador calórico
              </div>
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
