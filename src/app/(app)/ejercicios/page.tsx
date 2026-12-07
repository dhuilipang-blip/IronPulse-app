'use client'

import { useState } from 'react'
import { EXERCISES_CATALOG, ExerciseItem, MuscleGroup } from '@/lib/fitness-data'
import { Exercise3DViewer } from '@/components/exercise-3d-viewer'

const GROUPS: ('Todos' | MuscleGroup)[] = [
  'Todos',
  'Pecho',
  'Espalda',
  'Piernas',
  'Hombros',
  'Bíceps',
  'Tríceps',
  'Core',
]

export default function EjerciciosPage() {
  const [selected, setSelected] = useState<'Todos' | MuscleGroup>('Todos')
  const [query, setQuery] = useState('')
  const [activeModal, setActiveModal] = useState<ExerciseItem | null>(null)
  const [viewMode, setViewMode] = useState<'video' | '3d'>('video')

  const filtered = EXERCISES_CATALOG.filter((ex) => {
    const matchesGroup = selected === 'Todos' || ex.muscle === selected
    const matchesQuery =
      !query.trim() ||
      ex.name.toLowerCase().includes(query.toLowerCase()) ||
      ex.equipment.toLowerCase().includes(query.toLowerCase())
    return matchesGroup && matchesQuery
  })

  const openExercise = (ex: ExerciseItem, mode: 'video' | '3d' = 'video') => {
    setViewMode(mode)
    setActiveModal(ex)
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="font-mono text-[11px] tracking-[0.25em] text-[#c6f135] uppercase mb-2">
            Biblioteca de Fuerza ({EXERCISES_CATALOG.length} Ejercicios)
          </p>
          <h1 className="text-3xl font-semibold text-[#f3f4f6] tracking-tight">
            Ejercicios por Grupo Muscular
          </h1>
          <p className="text-sm text-[#9ca3af] mt-1">
            Haz clic en cualquier ejercicio para ver su video demostrativo real en gimnasio y su anatomía 3D.
          </p>
        </div>

        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Buscar ejercicio o equipo (ej. barra, polea)..."
          className="w-full md:w-72 bg-[#11141b] border border-[#2a313c] rounded-xl px-3.5 py-2.5 text-xs text-[#f3f4f6] placeholder:text-[#6b7280] focus:outline-none focus:border-[#c6f135]"
        />
      </div>

      <div className="flex flex-wrap gap-2">
        {GROUPS.map((group) => {
          const active = selected === group
          const count =
            group === 'Todos'
              ? EXERCISES_CATALOG.length
              : EXERCISES_CATALOG.filter((e) => e.muscle === group).length
          return (
            <button
              key={group}
              onClick={() => setSelected(group)}
              className={`px-4 py-2 rounded-xl text-xs font-medium transition-all ${
                active
                  ? 'bg-[#c6f135] text-[#0b0d10]'
                  : 'bg-[#11141b] text-[#9ca3af] border border-[#1f252e] hover:text-[#f3f4f6]'
              }`}
            >
              {group} ({count})
            </button>
          )
        })}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filtered.map((ex) => (
          <div
            key={ex.id}
            className="rounded-2xl bg-[#11141b] border border-[#1f252e] hover:border-[#c6f135]/40 transition-colors overflow-hidden flex flex-col justify-between"
          >
            <div>
              <div
                onClick={() => openExercise(ex, 'video')}
                className="h-44 bg-[#0b0d10] border-b border-[#1f252e] relative cursor-pointer group"
              >
                <Exercise3DViewer motion={ex.motion} muscle={ex.muscle} compact />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0b0d10]/85 via-transparent to-transparent flex items-end justify-between p-3">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#c6f135] text-[#0b0d10] text-[11px] font-semibold shadow">
                    <span>▶</span>
                    <span>Ver video en gym</span>
                  </span>
                  <span className="px-2 py-1 rounded-lg bg-[#11141b]/90 border border-[#2a313c] text-[10px] font-mono text-[#d1d5db]">
                    3D
                  </span>
                </div>
              </div>

              <div className="p-5">
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="px-2.5 py-0.5 rounded-md text-[11px] font-mono bg-[#c6f135]/10 text-[#c6f135] border border-[#c6f135]/20">
                    {ex.muscle}
                  </span>
                  <span className="text-[11px] text-[#6b7280]">{ex.level}</span>
                </div>
                <h2 className="text-base font-semibold text-[#f3f4f6]">{ex.name}</h2>
                <p className="text-xs text-[#6b7280] mt-1">Equipo: {ex.equipment}</p>
                <p className="text-xs text-[#9ca3af] mt-3 leading-relaxed">{ex.tips}</p>
              </div>
            </div>

            <div className="px-5 py-3.5 bg-[#0b0d10]/50 border-t border-[#1f252e] flex items-center justify-between text-xs font-mono text-[#d1d5db]">
              <span>{ex.defaultSets} series</span>
              <span>{ex.defaultReps} reps</span>
              <button
                onClick={() => openExercise(ex, 'video')}
                className="text-[#c6f135] hover:underline font-sans font-medium"
              >
                Ver técnica →
              </button>
            </div>
          </div>
        ))}
      </div>

      {activeModal && (
        <div
          onClick={() => setActiveModal(null)}
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-3xl rounded-2xl bg-[#11141b] border border-[#2a313c] overflow-hidden shadow-2xl"
          >
            <div className="p-5 border-b border-[#1f252e] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <span className="text-[11px] font-mono text-[#c6f135] uppercase">
                  {activeModal.muscle} · {activeModal.equipment}
                </span>
                <h3 className="text-lg font-semibold text-[#f3f4f6]">{activeModal.name}</h3>
              </div>

              <div className="flex items-center gap-2">
                <div className="p-1 rounded-xl bg-[#0b0d10] border border-[#2a313c] flex gap-1">
                  <button
                    type="button"
                    onClick={() => setViewMode('video')}
                    className={`px-3 py-1 rounded-lg text-xs font-medium transition-colors ${
                      viewMode === 'video'
                        ? 'bg-[#c6f135] text-[#0b0d10]'
                        : 'text-[#9ca3af] hover:text-[#f3f4f6]'
                    }`}
                  >
                    ▶ Video en Gym
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode('3d')}
                    className={`px-3 py-1 rounded-lg text-xs font-medium transition-colors ${
                      viewMode === '3d'
                        ? 'bg-[#c6f135] text-[#0b0d10]'
                        : 'text-[#9ca3af] hover:text-[#f3f4f6]'
                    }`}
                  >
                    Anatomía 3D
                  </button>
                </div>

                <button
                  onClick={() => setActiveModal(null)}
                  className="px-3 py-1.5 rounded-lg bg-[#0b0d10] border border-[#2a313c] text-xs text-[#9ca3af] hover:text-[#f3f4f6]"
                >
                  Cerrar ✕
                </button>
              </div>
            </div>

            {viewMode === 'video' ? (
              <div className="aspect-video w-full bg-black relative">
                <iframe
                  key={activeModal.id}
                  className="w-full h-full"
                  src={`https://www.youtube-nocookie.com/embed?listType=search&list=${encodeURIComponent(
                    activeModal.videoQuery
                  )}`}
                  title={`Demostración en gimnasio: ${activeModal.name}`}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>
            ) : (
              <div className="h-80 bg-[#0b0d10]">
                <Exercise3DViewer motion={activeModal.motion} muscle={activeModal.muscle} />
              </div>
            )}

            <div className="p-5 space-y-3">
              <p className="text-sm text-[#d1d5db] leading-relaxed">{activeModal.tips}</p>
              <div className="flex flex-wrap items-center justify-between gap-4 text-xs font-mono text-[#c6f135] pt-2 border-t border-[#1f252e]">
                <div className="flex flex-wrap gap-4">
                  <span>Series: {activeModal.defaultSets}</span>
                  <span>Reps: {activeModal.defaultReps}</span>
                  <span>Descanso: {activeModal.restSeconds}s</span>
                </div>
                <a
                  href={`https://www.youtube.com/results?search_query=${encodeURIComponent(
                    activeModal.videoQuery
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#9ca3af] hover:text-[#c6f135] underline font-sans"
                >
                  Abrir más videos en YouTube ↗
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
