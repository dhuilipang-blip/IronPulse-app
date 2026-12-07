'use client'

import { useEffect, useRef, useState } from 'react'

type GoalType = 'bulk' | 'cut' | 'maintain'

type MealEntry = {
  id: string
  name: string
  calories: number
  protein: number
  carbs?: number
  fat?: number
  photoPreview?: string
}

const MEAL_SUGGESTIONS: Record<
  GoalType,
  { title: string; meals: { time: string; food: string; kcal: number; protein: number }[] }
> = {
  bulk: {
    title: 'Plan recomendado para Subir Peso y Masa Muscular (Superávit +350 kcal)',
    meals: [
      {
        time: 'Desayuno',
        food: '4 huevos revueltos + 80g de avena con leche + 1 plátano y crema de cacahuate',
        kcal: 720,
        protein: 38,
      },
      {
        time: 'Almuerzo',
        food: '200g de pechuga de pollo o carne magra + 220g de arroz cocido + aguacate',
        kcal: 820,
        protein: 52,
      },
      {
        time: 'Merienda / Pre-entreno',
        food: 'Yogur griego natural + 50g de granola + 1 scoop de proteína o 2 tostadas con pavo',
        kcal: 480,
        protein: 34,
      },
      {
        time: 'Cena',
        food: '200g de salmón o atún + 250g de papa/camote al horno + verduras salteadas',
        kcal: 710,
        protein: 44,
      },
    ],
  },
  cut: {
    title: 'Plan recomendado para Bajar Grasa manteniendo Músculo (Déficit -450 kcal)',
    meals: [
      {
        time: 'Desayuno',
        food: '3 claras + 2 huevos enteros + 2 rebanadas de pan integral + frutos rojos',
        kcal: 420,
        protein: 32,
      },
      {
        time: 'Almuerzo',
        food: '220g de pechuga de pollo a la plancha + 130g de arroz o quinoa + brócoli',
        kcal: 540,
        protein: 54,
      },
      {
        time: 'Merienda',
        food: '1 yogur griego alto en proteína + 1 manzana mediana o 15 almendras',
        kcal: 260,
        protein: 22,
      },
      {
        time: 'Cena',
        food: '200g de pescado blanco o pechuga de pavo + ensalada grande con limón y oliva',
        kcal: 430,
        protein: 45,
      },
    ],
  },
  maintain: {
    title: 'Plan equilibrado para Mantener Peso y Rendimiento',
    meals: [
      {
        time: 'Desayuno',
        food: '3 huevos + 60g de avena + 1 fruta de temporada',
        kcal: 550,
        protein: 30,
      },
      {
        time: 'Almuerzo',
        food: '200g de pollo o res + 180g de arroz + vegetales variados',
        kcal: 680,
        protein: 48,
      },
      {
        time: 'Merienda',
        food: 'Batido de proteína o yogur griego + 1 plátano',
        kcal: 320,
        protein: 28,
      },
      {
        time: 'Cena',
        food: '180g de pescado o pollo + 200g de papa cocida + ensalada verde',
        kcal: 560,
        protein: 42,
      },
    ],
  },
}

async function compressImageToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => {
      const img = new Image()
      img.onload = () => {
        const maxSide = 900
        const scale = Math.min(1, maxSide / Math.max(img.width, img.height))
        const canvas = document.createElement('canvas')
        canvas.width = Math.round(img.width * scale)
        canvas.height = Math.round(img.height * scale)
        const ctx = canvas.getContext('2d')
        if (!ctx) return reject(new Error('Canvas no disponible'))
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
        resolve(canvas.toDataURL('image/jpeg', 0.82))
      }
      img.onerror = reject
      img.src = String(reader.result)
    }
    reader.onerror = reject
    reader.readAsDataURL(file)
  })
}

export default function NutricionPage() {
  const [sex, setSex] = useState<'male' | 'female'>('male')
  const [age, setAge] = useState(25)
  const [heightCm, setHeightCm] = useState(175)
  const [weightKg, setWeightKg] = useState(74)
  const [activity, setActivity] = useState(1.55)
  const [goal, setGoal] = useState<GoalType>('bulk')

  const [meals, setMeals] = useState<MealEntry[]>([])
  const [mealName, setMealName] = useState('')
  const [mealCalories, setMealCalories] = useState('')
  const [mealProtein, setMealProtein] = useState('')

  const [analyzingPhoto, setAnalyzingPhoto] = useState(false)
  const [photoError, setPhotoError] = useState('')
  const [lastScanned, setLastScanned] = useState<{
    name: string
    calories: number
    protein: number
    carbs: number
    fat: number
    preview: string
  } | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const bmr =
    sex === 'male'
      ? 10 * weightKg + 6.25 * heightCm - 5 * age + 5
      : 10 * weightKg + 6.25 * heightCm - 5 * age - 161

  const maintenance = Math.round(bmr * activity)
  const targetCalories =
    goal === 'bulk'
      ? maintenance + 350
      : goal === 'cut'
      ? Math.max(1400, maintenance - 450)
      : maintenance

  const proteinGrams = Math.round(weightKg * (goal === 'cut' ? 2.2 : 2.0))
  const fatGrams = Math.round(weightKg * 0.85)
  const carbGrams = Math.max(
    50,
    Math.round((targetCalories - proteinGrams * 4 - fatGrams * 9) / 4)
  )

  const goalLabel =
    goal === 'bulk'
      ? 'Subir masa muscular'
      : goal === 'cut'
      ? 'Bajar grasa corporal'
      : 'Mantener peso'

  useEffect(() => {
    const saved = localStorage.getItem('ip_nutrition_state')
    if (saved) {
      try {
        const p = JSON.parse(saved)
        if (p.sex) setSex(p.sex)
        if (p.age) setAge(p.age)
        if (p.heightCm) setHeightCm(p.heightCm)
        if (p.weightKg) setWeightKg(p.weightKg)
        if (p.activity) setActivity(p.activity)
        if (p.goal) setGoal(p.goal)
        if (Array.isArray(p.meals)) setMeals(p.meals)
      } catch {}
    }
  }, [])

  useEffect(() => {
    localStorage.setItem(
      'ip_nutrition_state',
      JSON.stringify({
        sex,
        age,
        heightCm,
        weightKg,
        activity,
        goal,
        goalLabel,
        targetCalories,
        meals,
      })
    )
  }, [sex, age, heightCm, weightKg, activity, goal, goalLabel, targetCalories, meals])

  const handlePhotoSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setAnalyzingPhoto(true)
    setPhotoError('')
    setLastScanned(null)

    try {
      const compressedDataUrl = await compressImageToDataUrl(file)
      const res = await fetch('/api/analyze-food', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageBase64: compressedDataUrl,
          mimeType: 'image/jpeg',
        }),
      })
      const data = await res.json()
      if (!res.ok) {
        setPhotoError(data.error || 'No se pudo analizar la foto')
        return
      }

      setLastScanned({
        name: data.name,
        calories: data.calories,
        protein: data.protein,
        carbs: data.carbs || 0,
        fat: data.fat || 0,
        preview: compressedDataUrl,
      })
    } catch {
      setPhotoError('Error al procesar la imagen. Intenta de nuevo.')
    } finally {
      setAnalyzingPhoto(false)
      if (fileInputRef.current) fileInputRef.current.value = ''
    }
  }

  const confirmScannedMeal = () => {
    if (!lastScanned) return
    setMeals((prev) => [
      ...prev,
      {
        id: String(Date.now()),
        name: `📷 ${lastScanned.name}`,
        calories: lastScanned.calories,
        protein: lastScanned.protein,
        carbs: lastScanned.carbs,
        fat: lastScanned.fat,
      },
    ])
    setLastScanned(null)
  }

  const addMeal = (e: React.FormEvent) => {
    e.preventDefault()
    if (!mealName.trim() || !mealCalories) return
    setMeals((prev) => [
      ...prev,
      {
        id: String(Date.now()),
        name: mealName.trim(),
        calories: Number(mealCalories) || 0,
        protein: Number(mealProtein) || 0,
      },
    ])
    setMealName('')
    setMealCalories('')
    setMealProtein('')
  }

  const addSuggestedMeal = (food: string, kcal: number, protein: number) => {
    setMeals((prev) => [
      ...prev,
      {
        id: String(Date.now() + Math.random()),
        name: food,
        calories: kcal,
        protein,
      },
    ])
  }

  const consumedCalories = meals.reduce((acc, m) => acc + m.calories, 0)
  const consumedProtein = meals.reduce((acc, m) => acc + m.protein, 0)
  const pct = Math.min(100, Math.round((consumedCalories / targetCalories) * 100))

  return (
    <div className="space-y-8">
      <div>
        <p className="font-mono text-[11px] tracking-[0.25em] text-[#c6f135] uppercase mb-2">
          Cálculo Personalizado + IA Visual
        </p>
        <h1 className="text-3xl font-semibold text-[#f3f4f6] tracking-tight">
          Peso, Nutrición y Escáner de Comida
        </h1>
        <p className="text-sm text-[#9ca3af] mt-1">
          Calcula tus calorías según edad, estatura y peso, o sácale una foto a tu plato para que la IA calcule sus calorías.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="p-6 rounded-2xl bg-[#11141b] border border-[#1f252e] space-y-4">
          <h2 className="text-base font-semibold text-[#f3f4f6]">1. Tus Datos Corporales</h2>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-[#9ca3af] mb-1">Sexo</label>
              <select
                value={sex}
                onChange={(e) => setSex(e.target.value as 'male' | 'female')}
                className="w-full bg-[#0b0d10] border border-[#2a313c] rounded-xl px-3 py-2 text-sm text-[#f3f4f6]"
              >
                <option value="male">Hombre</option>
                <option value="female">Mujer</option>
              </select>
            </div>
            <div>
              <label className="block text-xs text-[#9ca3af] mb-1">Edad (años)</label>
              <input
                type="number"
                value={age}
                onChange={(e) => setAge(Number(e.target.value))}
                className="w-full bg-[#0b0d10] border border-[#2a313c] rounded-xl px-3 py-2 text-sm text-[#f3f4f6]"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-[#9ca3af] mb-1">Estatura (cm)</label>
              <input
                type="number"
                value={heightCm}
                onChange={(e) => setHeightCm(Number(e.target.value))}
                className="w-full bg-[#0b0d10] border border-[#2a313c] rounded-xl px-3 py-2 text-sm text-[#f3f4f6]"
              />
            </div>
            <div>
              <label className="block text-xs text-[#9ca3af] mb-1">Peso actual (kg)</label>
              <input
                type="number"
                value={weightKg}
                onChange={(e) => setWeightKg(Number(e.target.value))}
                className="w-full bg-[#0b0d10] border border-[#2a313c] rounded-xl px-3 py-2 text-sm text-[#f3f4f6]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs text-[#9ca3af] mb-1">Actividad física semanal</label>
            <select
              value={activity}
              onChange={(e) => setActivity(Number(e.target.value))}
              className="w-full bg-[#0b0d10] border border-[#2a313c] rounded-xl px-3 py-2 text-sm text-[#f3f4f6]"
            >
              <option value={1.375}>Ligera (1-2 días/semana)</option>
              <option value={1.55}>Moderada (3-5 días fuerza/semana)</option>
              <option value={1.725}>Intensa (6-7 días/semana)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs text-[#9ca3af] mb-1.5">Tu Objetivo</label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { id: 'bulk', label: 'Subir peso' },
                { id: 'cut', label: 'Bajar peso' },
                { id: 'maintain', label: 'Mantener' },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setGoal(opt.id as GoalType)}
                  className={`py-2 px-2 rounded-xl text-xs font-medium transition-colors ${
                    goal === opt.id
                      ? 'bg-[#c6f135] text-[#0b0d10]'
                      : 'bg-[#0b0d10] text-[#9ca3af] border border-[#2a313c]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="lg:col-span-2 p-6 rounded-2xl bg-[#11141b] border border-[#1f252e] space-y-6">
          <div>
            <h2 className="text-base font-semibold text-[#f3f4f6]">
              2. Tus Requerimientos Diarios ({goalLabel})
            </h2>
            <p className="text-xs text-[#9ca3af] mt-0.5">
              Calculado para {age} años, {heightCm} cm y {weightKg} kg.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-4 rounded-xl bg-[#0b0d10] border border-[#c6f135]/30">
              <div className="text-[11px] font-mono text-[#c6f135] uppercase">Calorías Meta</div>
              <div className="text-2xl font-semibold text-[#f3f4f6] mt-1">
                {targetCalories} kcal
              </div>
            </div>
            <div className="p-4 rounded-xl bg-[#0b0d10] border border-[#1f252e]">
              <div className="text-[11px] font-mono text-[#9ca3af] uppercase">Proteína</div>
              <div className="text-2xl font-semibold text-[#f3f4f6] mt-1">{proteinGrams} g</div>
            </div>
            <div className="p-4 rounded-xl bg-[#0b0d10] border border-[#1f252e]">
              <div className="text-[11px] font-mono text-[#9ca3af] uppercase">Carbohidratos</div>
              <div className="text-2xl font-semibold text-[#f3f4f6] mt-1">{carbGrams} g</div>
            </div>
            <div className="p-4 rounded-xl bg-[#0b0d10] border border-[#1f252e]">
              <div className="text-[11px] font-mono text-[#9ca3af] uppercase">Grasas</div>
              <div className="text-2xl font-semibold text-[#f3f4f6] mt-1">{fatGrams} g</div>
            </div>
          </div>

          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-[#c6f135]">
              {MEAL_SUGGESTIONS[goal].title}
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {MEAL_SUGGESTIONS[goal].meals.map((m) => (
                <div
                  key={m.time}
                  className="p-4 rounded-xl bg-[#0b0d10] border border-[#1f252e] flex flex-col justify-between gap-3"
                >
                  <div>
                    <div className="flex items-center justify-between text-xs font-mono text-[#c6f135]">
                      <span>{m.time}</span>
                      <span>
                        {m.kcal} kcal · {m.protein}g prot
                      </span>
                    </div>
                    <p className="text-xs text-[#d1d5db] mt-1.5 leading-relaxed">{m.food}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => addSuggestedMeal(`${m.time}: ${m.food}`, m.kcal, m.protein)}
                    className="self-start text-[11px] font-medium text-[#c6f135] hover:underline"
                  >
                    + Sumar al contador de hoy
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="p-6 rounded-2xl bg-[#11141b] border border-[#1f252e] space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-[#f3f4f6]">
              3. Contador de Calorías de Hoy (Foto IA o Manual)
            </h2>
            <p className="text-xs text-[#9ca3af]">
              Llevas {consumedCalories} kcal de {targetCalories} kcal ({consumedProtein}g de{' '}
              {proteinGrams}g de proteína).
            </p>
          </div>

          <div className="flex items-center gap-3">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              capture="environment"
              onChange={handlePhotoSelected}
              className="hidden"
            />
            <button
              type="button"
              disabled={analyzingPhoto}
              onClick={() => fileInputRef.current?.click()}
              className="px-4 py-2.5 rounded-xl bg-[#c6f135] text-[#0b0d10] text-xs font-semibold hover:bg-[#d7fb5a] disabled:opacity-50 flex items-center gap-2"
            >
              <span>📷</span>
              <span>{analyzingPhoto ? 'Analizando plato con IA...' : 'Sacar / Subir foto de comida'}</span>
            </button>

            {meals.length > 0 && (
              <button
                onClick={() => setMeals([])}
                className="text-xs text-[#9ca3af] hover:text-red-400"
              >
                Reiniciar día
              </button>
            )}
          </div>
        </div>

        {photoError && (
          <div className="p-3.5 rounded-xl bg-red-500/10 border border-red-500/30 text-xs text-red-300">
            {photoError}
          </div>
        )}

        {lastScanned && (
          <div className="p-4 rounded-2xl bg-[#0b0d10] border border-[#c6f135]/40 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <img
                src={lastScanned.preview}
                alt="Comida escaneada"
                className="w-20 h-20 rounded-xl object-cover border border-[#2a313c]"
              />
              <div>
                <span className="text-[10px] font-mono text-[#c6f135] uppercase">
                  Resultado detectado por IA
                </span>
                <h3 className="text-sm font-semibold text-[#f3f4f6]">{lastScanned.name}</h3>
                <p className="text-xs font-mono text-[#9ca3af] mt-1">
                  {lastScanned.calories} kcal · {lastScanned.protein}g prot · {lastScanned.carbs}g
                  carbs · {lastScanned.fat}g grasas
                </p>
              </div>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={confirmScannedMeal}
                className="px-4 py-2 rounded-xl bg-[#c6f135] text-[#0b0d10] text-xs font-semibold hover:bg-[#d7fb5a]"
              >
                ✓ Sumar a hoy
              </button>
              <button
                type="button"
                onClick={() => setLastScanned(null)}
                className="px-3 py-2 rounded-xl bg-[#11141b] border border-[#2a313c] text-xs text-[#9ca3af]"
              >
                Descartar
              </button>
            </div>
          </div>
        )}

        <div className="w-full h-2.5 rounded-full bg-[#0b0d10] overflow-hidden border border-[#1f252e]">
          <div
            className="h-full bg-[#c6f135] transition-all"
            style={{ width: `${pct}%` }}
          />
        </div>

        <form onSubmit={addMeal} className="grid grid-cols-1 sm:grid-cols-4 gap-3">
          <input
            type="text"
            placeholder="Ej. Pechuga con arroz y aguacate"
            value={mealName}
            onChange={(e) => setMealName(e.target.value)}
            className="sm:col-span-2 bg-[#0b0d10] border border-[#2a313c] rounded-xl px-3.5 py-2.5 text-sm text-[#f3f4f6]"
          />
          <input
            type="number"
            placeholder="Calorías (kcal)"
            value={mealCalories}
            onChange={(e) => setMealCalories(e.target.value)}
            className="bg-[#0b0d10] border border-[#2a313c] rounded-xl px-3.5 py-2.5 text-sm text-[#f3f4f6]"
          />
          <div className="flex gap-2">
            <input
              type="number"
              placeholder="Prot (g)"
              value={mealProtein}
              onChange={(e) => setMealProtein(e.target.value)}
              className="w-24 bg-[#0b0d10] border border-[#2a313c] rounded-xl px-3 py-2.5 text-sm text-[#f3f4f6]"
            />
            <button
              type="submit"
              className="flex-1 rounded-xl bg-[#c6f135] text-[#0b0d10] text-sm font-medium hover:bg-[#d7fb5a]"
            >
              Agregar
            </button>
          </div>
        </form>

        {meals.length > 0 && (
          <div className="divide-y divide-[#1f252e] border-t border-[#1f252e]">
            {meals.map((m) => (
              <div key={m.id} className="py-3 flex items-center justify-between text-xs">
                <span className="text-[#f3f4f6]">{m.name}</span>
                <div className="flex items-center gap-4 font-mono text-[#9ca3af]">
                  <span>{m.protein}g prot</span>
                  <span className="text-[#c6f135]">{m.calories} kcal</span>
                  <button
                    onClick={() => setMeals((prev) => prev.filter((x) => x.id !== m.id))}
                    className="text-[#6b7280] hover:text-red-400"
                  >
                    ✕
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
