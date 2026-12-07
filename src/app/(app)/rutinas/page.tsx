'use client'

import { useEffect, useState } from 'react'
import { DEFAULT_WEEKLY_SPLIT, DayPlan, EXERCISES_CATALOG } from '@/lib/fitness-data'

export default function RutinasPage() {
  const [split, setSplit] = useState<DayPlan[]>(DEFAULT_WEEKLY_SPLIT)
  const [activeDayIdx, setActiveDayIdx] = useState(0)
  const [exerciseToAdd, setExerciseToAdd] = useState(EXERCISES_CATALOG[0].id)

  useEffect(() => {
    const saved = localStorage.getItem('ip_weekly_split')
    if (saved) {
      try {
        setSplit(JSON.parse(saved))
      } catch {}
    }
  }, [])

  const saveSplit = (updated: DayPlan[]) => {
    setSplit(updated)
    localStorage.setItem('ip_weekly_split', JSON.stringify(updated))
  }

  const currentDay = split[activeDayIdx]

  const toggleSet = (exIdx: number, setIdx: number) => {
    const copy = structuredClone(split)
    const st = copy[activeDayIdx].exercises[exIdx].sets[setIdx]
    st.completed = !st.completed
    saveSplit(copy)
  }

  const updateSetField = (
    exIdx: number,
    setIdx: number,
    field: 'reps' | 'weightKg',
    val: number
  ) => {
    const copy = structuredClone(split)
    copy[activeDayIdx].exercises[exIdx].sets[setIdx][field] = Math.max(0, val)
    saveSplit(copy)
  }

  const addSet = (exIdx: number) => {
    const copy = structuredClone(split)
    const sets = copy[activeDayIdx].exercises[exIdx].sets
    const last = sets[sets.length - 1] || { reps: 10, weightKg: 20 }
    sets.push({
      setNumber: sets.length + 1,
      reps: last.reps,
      weightKg: last.weightKg,
      completed: false,
    })
    saveSplit(copy)
  }

  const addExerciseToDay = () => {
    const found = EXERCISES_CATALOG.find((e) => e.id === exerciseToAdd)
    if (!found) return
    const copy = structuredClone(split)
    copy[activeDayIdx].exercises.push({
      exerciseId: found.id,
      name: found.name,
      muscle: found.muscle,
      targetReps: found.defaultReps,
      sets: Array.from({ length: found.defaultSets }, (_, i) => ({
        setNumber: i + 1,
        reps: 10,
        weightKg: 20,
        completed: false,
      })),
    })
    saveSplit(copy)
  }

  const removeExercise = (exIdx: number) => {
    const copy = structuredClone(split)
    copy[activeDayIdx].exercises.splice(exIdx, 1)
    saveSplit(copy)
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="font-mono text-[11px] tracking-[0.25em] text-[#c6f135] uppercase mb-2">
          Registro de Fuerza
        </p>
        <h1 className="text-3xl font-semibold text-[#f3f4f6] tracking-tight">
          Planes de Entrenamiento y Series
        </h1>
        <p className="text-sm text-[#9ca3af] mt-1">
          Elige tu día de rutina (ej. Lunes: Pecho y Tríceps), anota tus repeticiones y peso en kg, y marca cada serie completada.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {split.map((d, idx) => {
          const active = idx === activeDayIdx
          return (
            <button
              key={d.day}
              onClick={() => setActiveDayIdx(idx)}
              className={`px-4 py-2.5 rounded-xl text-left transition-all ${
                active
                  ? 'bg-[#c6f135] text-[#0b0d10]'
                  : 'bg-[#11141b] text-[#f3f4f6] border border-[#1f252e] hover:border-[#c6f135]/40'
              }`}
            >
              <div className="text-xs font-mono uppercase font-semibold">{d.day}</div>
              <div className={`text-xs ${active ? 'text-[#0b0d10]/80' : 'text-[#9ca3af]'}`}>
                {d.focus}
              </div>
            </button>
          )
        })}
      </div>

      <div className="p-5 rounded-2xl bg-[#11141b] border border-[#1f252e] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-mono text-[#c6f135] uppercase">{currentDay.day}</span>
          <h2 className="text-xl font-semibold text-[#f3f4f6]">{currentDay.focus}</h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={exerciseToAdd}
            onChange={(e) => setExerciseToAdd(e.target.value)}
            className="bg-[#0b0d10] border border-[#2a313c] rounded-xl px-3 py-2 text-xs text-[#f3f4f6]"
          >
            {EXERCISES_CATALOG.map((ex) => (
              <option key={ex.id} value={ex.id}>
                {ex.muscle} — {ex.name}
              </option>
            ))}
          </select>
          <button
            onClick={addExerciseToDay}
            className="px-3.5 py-2 rounded-xl bg-[#c6f135] text-[#0b0d10] text-xs font-medium hover:bg-[#d7fb5a]"
          >
            + Agregar ejercicio
          </button>
        </div>
      </div>

      <div className="space-y-4">
        {currentDay.exercises.map((ex, exIdx) => (
          <div
            key={`${ex.exerciseId}-${exIdx}`}
            className="p-5 rounded-2xl bg-[#11141b] border border-[#1f252e] space-y-4"
          >
            <div className="flex items-center justify-between gap-4">
              <div>
                <span className="text-[11px] font-mono text-[#c6f135] uppercase">
                  {ex.muscle} · Objetivo {ex.targetReps} reps
                </span>
                <h3 className="text-lg font-semibold text-[#f3f4f6]">{ex.name}</h3>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => addSet(exIdx)}
                  className="px-3 py-1.5 rounded-lg bg-[#0b0d10] border border-[#2a313c] text-xs text-[#f3f4f6] hover:border-[#c6f135]"
                >
                  + Serie
                </button>
                <button
                  onClick={() => removeExercise(exIdx)}
                  className="px-2.5 py-1.5 rounded-lg text-xs text-[#9ca3af] hover:text-red-400"
                >
                  Quitar
                </button>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="text-[#6b7280] font-mono border-b border-[#1f252e]">
                    <th className="py-2 pr-4">SERIE</th>
                    <th className="py-2 pr-4">PESO (KG)</th>
                    <th className="py-2 pr-4">REPETICIONES</th>
                    <th className="py-2 text-right">ESTADO</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#1f252e]">
                  {ex.sets.map((st, sIdx) => (
                    <tr key={st.setNumber} className={st.completed ? 'bg-[#c6f135]/5' : ''}>
                      <td className="py-2.5 pr-4 font-mono text-[#9ca3af]">#{st.setNumber}</td>
                      <td className="py-2.5 pr-4">
                        <input
                          type="number"
                          value={st.weightKg}
                          onChange={(e) =>
                            updateSetField(exIdx, sIdx, 'weightKg', Number(e.target.value))
                          }
                          className="w-20 bg-[#0b0d10] border border-[#2a313c] rounded-lg px-2.5 py-1 text-[#f3f4f6]"
                        />
                      </td>
                      <td className="py-2.5 pr-4">
                        <input
                          type="number"
                          value={st.reps}
                          onChange={(e) =>
                            updateSetField(exIdx, sIdx, 'reps', Number(e.target.value))
                          }
                          className="w-20 bg-[#0b0d10] border border-[#2a313c] rounded-lg px-2.5 py-1 text-[#f3f4f6]"
                        />
                      </td>
                      <td className="py-2.5 text-right">
                        <button
                          onClick={() => toggleSet(exIdx, sIdx)}
                          className={`px-3 py-1 rounded-lg font-medium transition-colors ${
                            st.completed
                              ? 'bg-[#c6f135] text-[#0b0d10]'
                              : 'bg-[#0b0d10] border border-[#2a313c] text-[#9ca3af] hover:text-[#f3f4f6]'
                          }`}
                        >
                          {st.completed ? '✓ Completada' : 'Marcar hecha'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
