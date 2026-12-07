export type MuscleGroup =
  | 'Pecho'
  | 'Espalda'
  | 'Piernas'
  | 'Hombros'
  | 'Bíceps'
  | 'Tríceps'
  | 'Core'

export type MotionType =
  | 'bench_press'
  | 'incline_press'
  | 'fly'
  | 'dips'
  | 'pull_up'
  | 'barbell_row'
  | 'cable_row'
  | 'deadlift'
  | 'squat'
  | 'rdl'
  | 'leg_press'
  | 'lunge'
  | 'calf_raise'
  | 'ohp'
  | 'lateral_raise'
  | 'face_pull'
  | 'curl'
  | 'hammer_curl'
  | 'tricep_pushdown'
  | 'skullcrusher'
  | 'leg_raise'
  | 'crunch'
  | 'plank'

export type ExerciseItem = {
  id: string
  name: string
  muscle: MuscleGroup
  equipment: string
  level: 'Básico' | 'Intermedio' | 'Avanzado'
  defaultSets: number
  defaultReps: string
  restSeconds: number
  motion: MotionType
  videoQuery: string
  tips: string
}

export const EXERCISES_CATALOG: ExerciseItem[] = [
  // PECHO (5)
  {
    id: 'bench-press',
    name: 'Press de Banca Plano con Barra',
    muscle: 'Pecho',
    equipment: 'Barra y banco plano',
    level: 'Básico',
    defaultSets: 4,
    defaultReps: '6-8',
    restSeconds: 120,
    motion: 'bench_press',
    videoQuery: 'press banca plano con barra tecnica gym',
    tips: 'Retrae escápulas, apoya pies firmes y baja la barra controlada hasta tocar el esternón.',
  },
  {
    id: 'incline-db-press',
    name: 'Press Inclinado con Mancuernas',
    muscle: 'Pecho',
    equipment: 'Mancuernas y banco a 30°',
    level: 'Intermedio',
    defaultSets: 4,
    defaultReps: '8-10',
    restSeconds: 90,
    motion: 'incline_press',
    videoQuery: 'press inclinado con mancuernas pecho tecnica gym',
    tips: 'Enfoca el haz clavicular (pecho superior) manteniendo los codos a 45° respecto al torso.',
  },
  {
    id: 'cable-fly',
    name: 'Cruce de Poleas (Aperturas)',
    muscle: 'Pecho',
    equipment: 'Polea doble',
    level: 'Intermedio',
    defaultSets: 3,
    defaultReps: '12-15',
    restSeconds: 60,
    motion: 'fly',
    videoQuery: 'cruce de poleas pecho tecnica correcta gym',
    tips: 'Mantén una ligera semiflexión de codos y aprieta 1 segundo al juntar las manos al frente.',
  },
  {
    id: 'chest-dips',
    name: 'Fondos en Paralelas para Pecho',
    muscle: 'Pecho',
    equipment: 'Barras paralelas',
    level: 'Intermedio',
    defaultSets: 3,
    defaultReps: '8-12',
    restSeconds: 90,
    motion: 'dips',
    videoQuery: 'fondos en paralelas para pecho tecnica gym',
    tips: 'Inclina el torso ligeramente hacia adelante y baja hasta que el hombro quede bajo el codo.',
  },
  {
    id: 'db-pullover',
    name: 'Aperturas Planas con Mancuernas',
    muscle: 'Pecho',
    equipment: 'Mancuernas y banco plano',
    level: 'Básico',
    defaultSets: 3,
    defaultReps: '10-12',
    restSeconds: 75,
    motion: 'fly',
    videoQuery: 'aperturas planas con mancuernas pecho gym',
    tips: 'Abre los brazos en arco amplio sintiendo el estiramiento pectoral sin bajar demasiado los codos.',
  },

  // ESPALDA (5)
  {
    id: 'pull-ups',
    name: 'Dominadas Pronas en Barra',
    muscle: 'Espalda',
    equipment: 'Barra de dominadas',
    level: 'Intermedio',
    defaultSets: 4,
    defaultReps: '6-10',
    restSeconds: 120,
    motion: 'pull_up',
    videoQuery: 'dominadas pronas espalda tecnica correcta gym',
    tips: 'Inicia deprimendo los hombros y lleva el pecho hacia la barra sin balancear las piernas.',
  },
  {
    id: 'lat-pulldown',
    name: 'Jalón al Pecho en Polea Alta',
    muscle: 'Espalda',
    equipment: 'Polea alta con barra ancha',
    level: 'Básico',
    defaultSets: 4,
    defaultReps: '10-12',
    restSeconds: 90,
    motion: 'pull_up',
    videoQuery: 'jalon al pecho en polea alta espalda gym',
    tips: 'Inclina el torso apenas 15° atrás y lleva la barra hasta la parte alta del pecho.',
  },
  {
    id: 'barbell-row',
    name: 'Remo con Barra Inclinado',
    muscle: 'Espalda',
    equipment: 'Barra olímpica',
    level: 'Intermedio',
    defaultSets: 4,
    defaultReps: '8-10',
    restSeconds: 120,
    motion: 'barbell_row',
    videoQuery: 'remo con barra espalda tecnica correcta gym',
    tips: 'Espalda neutra a 45°, tira de la barra hacia el ombligo pegando los codos al cuerpo.',
  },
  {
    id: 'seated-cable-row',
    name: 'Remo Sentado en Polea Baja',
    muscle: 'Espalda',
    equipment: 'Polea baja y agarre V',
    level: 'Básico',
    defaultSets: 3,
    defaultReps: '10-12',
    restSeconds: 75,
    motion: 'cable_row',
    videoQuery: 'remo sentado en polea baja gironda gym',
    tips: 'Estira bien los dorsales al ir adelante y junta escápulas al llevar el agarre al abdomen.',
  },
  {
    id: 'conventional-deadlift',
    name: 'Peso Muerto Convencional',
    muscle: 'Espalda',
    equipment: 'Barra olímpica y discos',
    level: 'Avanzado',
    defaultSets: 3,
    defaultReps: '5-6',
    restSeconds: 180,
    motion: 'deadlift',
    videoQuery: 'peso muerto convencional tecnica correcta gym',
    tips: 'Barra pegada a las espinillas, bloquea abdomen y empuja el suelo con las piernas al subir.',
  },

  // PIERNAS (5)
  {
    id: 'back-squat',
    name: 'Sentadilla Trasera con Barra',
    muscle: 'Piernas',
    equipment: 'Rack y barra olímpica',
    level: 'Básico',
    defaultSets: 4,
    defaultReps: '6-8',
    restSeconds: 150,
    motion: 'squat',
    videoQuery: 'sentadilla libre con barra tecnica correcta gym',
    tips: 'Rodillas alineadas con la punta de los pies, mantén el pecho alto y baja rompiendo el paralelo.',
  },
  {
    id: 'rdl',
    name: 'Peso Muerto Rumano (Isquios y Glúteo)',
    muscle: 'Piernas',
    equipment: 'Barra o mancuernas',
    level: 'Intermedio',
    defaultSets: 4,
    defaultReps: '8-10',
    restSeconds: 120,
    motion: 'rdl',
    videoQuery: 'peso muerto rumano con barra isquios gym',
    tips: 'Empuja la cadera hacia atrás con rodillas semibloqueadas hasta sentir tensión en isquios.',
  },
  {
    id: 'leg-press',
    name: 'Prensa de Piernas 45°',
    muscle: 'Piernas',
    equipment: 'Máquina de prensa',
    level: 'Básico',
    defaultSets: 4,
    defaultReps: '10-12',
    restSeconds: 90,
    motion: 'leg_press',
    videoQuery: 'prensa de piernas 45 grados tecnica gym',
    tips: 'No despegues la zona lumbar del respaldo y evita bloquear las rodillas arriba.',
  },
  {
    id: 'bulgarian-split-squat',
    name: 'Zancada Búlgara con Mancuernas',
    muscle: 'Piernas',
    equipment: 'Banco y mancuernas',
    level: 'Intermedio',
    defaultSets: 3,
    defaultReps: '8-10 c/pierna',
    restSeconds: 90,
    motion: 'lunge',
    videoQuery: 'sentadilla bulgara con mancuernas tecnica gym',
    tips: 'Baja verticalmente flexionando la rodilla trasera hacia el suelo y empuja con el talón delantero.',
  },
  {
    id: 'standing-calf-raise',
    name: 'Elevación de Talones de Pie (Gemelos)',
    muscle: 'Piernas',
    equipment: 'Máquina o escalón con mancuerna',
    level: 'Básico',
    defaultSets: 4,
    defaultReps: '12-15',
    restSeconds: 60,
    motion: 'calf_raise',
    videoQuery: 'elevacion de talones de pie gemelos gym',
    tips: 'Haz una pausa de 1 segundo abajo en estiramiento y sube al máximo sobre la punta del pie.',
  },

  // HOMBROS (5)
  {
    id: 'ohp',
    name: 'Press Militar de Pie con Barra',
    muscle: 'Hombros',
    equipment: 'Barra olímpica',
    level: 'Básico',
    defaultSets: 4,
    defaultReps: '6-8',
    restSeconds: 120,
    motion: 'ohp',
    videoQuery: 'press militar de pie con barra hombros gym',
    tips: 'Aprieta glúteos y abdomen para proteger la zona lumbar mientras empujas verticalmente.',
  },
  {
    id: 'db-shoulder-press',
    name: 'Press de Hombros Sentado con Mancuernas',
    muscle: 'Hombros',
    equipment: 'Mancuernas y banco vertical',
    level: 'Básico',
    defaultSets: 4,
    defaultReps: '8-10',
    restSeconds: 90,
    motion: 'ohp',
    videoQuery: 'press de hombros con mancuernas sentado gym',
    tips: 'Baja las mancuernas hasta la altura de las orejas manteniendo los antebrazos verticales.',
  },
  {
    id: 'lateral-raises',
    name: 'Elevaciones Laterales con Mancuernas',
    muscle: 'Hombros',
    equipment: 'Mancuernas',
    level: 'Básico',
    defaultSets: 4,
    defaultReps: '12-15',
    restSeconds: 60,
    motion: 'lateral_raise',
    videoQuery: 'elevaciones laterales con mancuernas hombros gym',
    tips: 'Sube liderando con los codos hasta la altura de los hombros sin balancear el torso.',
  },
  {
    id: 'face-pull',
    name: 'Face Pull en Polea Alta (Deltoide Posterior)',
    muscle: 'Hombros',
    equipment: 'Polea alta con cuerda',
    level: 'Básico',
    defaultSets: 3,
    defaultReps: '12-15',
    restSeconds: 60,
    motion: 'face_pull',
    videoQuery: 'face pull en polea alta tecnica correcta gym',
    tips: 'Tira de la cuerda hacia la frente rotando externamente las muñecas al final.',
  },
  {
    id: 'front-raises',
    name: 'Elevaciones Frontales Alternas',
    muscle: 'Hombros',
    equipment: 'Mancuernas o disco',
    level: 'Básico',
    defaultSets: 3,
    defaultReps: '12-15',
    restSeconds: 60,
    motion: 'lateral_raise',
    videoQuery: 'elevaciones frontales con mancuernas hombros gym',
    tips: 'Eleva al frente hasta la altura de los ojos controlando la bajada en 2 segundos.',
  },

  // BÍCEPS (5)
  {
    id: 'barbell-curl',
    name: 'Curl de Bíceps con Barra Z',
    muscle: 'Bíceps',
    equipment: 'Barra Z',
    level: 'Básico',
    defaultSets: 4,
    defaultReps: '8-12',
    restSeconds: 75,
    motion: 'curl',
    videoQuery: 'curl de biceps con barra z tecnica gym',
    tips: 'Mantén los codos pegados a los costados y evita impulsar la barra con la espalda.',
  },
  {
    id: 'incline-db-curl',
    name: 'Curl Inclinado con Mancuernas',
    muscle: 'Bíceps',
    equipment: 'Mancuernas y banco a 45°',
    level: 'Intermedio',
    defaultSets: 3,
    defaultReps: '10-12',
    restSeconds: 60,
    motion: 'curl',
    videoQuery: 'curl inclinado con mancuernas banco biceps gym',
    tips: 'Deja colgar los brazos detrás del torso para estirar al máximo la cabeza larga del bíceps.',
  },
  {
    id: 'hammer-curl',
    name: 'Curl Martillo con Mancuernas',
    muscle: 'Bíceps',
    equipment: 'Mancuernas',
    level: 'Básico',
    defaultSets: 3,
    defaultReps: '10-12',
    restSeconds: 60,
    motion: 'hammer_curl',
    videoQuery: 'curl martillo con mancuernas biceps gym',
    tips: 'Agarre neutro (palmas enfrentadas) para trabajar braquial y antebrazo.',
  },
  {
    id: 'preacher-curl',
    name: 'Curl Predicador (Banco Scott)',
    muscle: 'Bíceps',
    equipment: 'Banco Scott y barra Z o mancuerna',
    level: 'Intermedio',
    defaultSets: 3,
    defaultReps: '10-12',
    restSeconds: 75,
    motion: 'curl',
    videoQuery: 'curl predicador banco scott tecnica gym',
    tips: 'Apoya bien la parte posterior de los brazos y evita hiperextender el codo abajo.',
  },
  {
    id: 'cable-curl',
    name: 'Curl de Bíceps en Polea Baja',
    muscle: 'Bíceps',
    equipment: 'Polea baja y barra recta',
    level: 'Básico',
    defaultSets: 3,
    defaultReps: '12-15',
    restSeconds: 60,
    motion: 'curl',
    videoQuery: 'curl de biceps en polea baja barra gym',
    tips: 'Mantiene tensión constante en todo el recorrido gracias al cable.',
  },

  // TRÍCEPS (5)
  {
    id: 'rope-pushdown',
    name: 'Extensión de Tríceps en Polea con Cuerda',
    muscle: 'Tríceps',
    equipment: 'Polea alta y cuerda',
    level: 'Básico',
    defaultSets: 4,
    defaultReps: '10-15',
    restSeconds: 60,
    motion: 'tricep_pushdown',
    videoQuery: 'extension de triceps en polea con cuerda gym',
    tips: 'Bloquea los codos junto al torso y separa las puntas de la cuerda abajo.',
  },
  {
    id: 'skullcrushers',
    name: 'Press Francés en Banco Plano',
    muscle: 'Tríceps',
    equipment: 'Barra Z y banco plano',
    level: 'Intermedio',
    defaultSets: 3,
    defaultReps: '8-10',
    restSeconds: 75,
    motion: 'skullcrusher',
    videoQuery: 'press frances con barra z triceps tecnica gym',
    tips: 'Lleva la barra ligeramente por detrás de la cabeza para mantener tensión continua.',
  },
  {
    id: 'overhead-tricep-ext',
    name: 'Extensión de Tríceps Tras Nuca con Mancuerna',
    muscle: 'Tríceps',
    equipment: 'Mancuerna o polea',
    level: 'Básico',
    defaultSets: 3,
    defaultReps: '10-12',
    restSeconds: 60,
    motion: 'skullcrusher',
    videoQuery: 'extension de triceps tras nuca copa gym',
    tips: 'Enfoca la cabeza larga del tríceps manteniendo los codos apuntando arriba.',
  },
  {
    id: 'close-grip-bench',
    name: 'Press de Banca Agarre Cerrado',
    muscle: 'Tríceps',
    equipment: 'Barra y banco plano',
    level: 'Intermedio',
    defaultSets: 3,
    defaultReps: '6-8',
    restSeconds: 120,
    motion: 'bench_press',
    videoQuery: 'press banca agarre cerrado triceps gym',
    tips: 'Manos al ancho de los hombros y codos pegados al cuerpo al bajar.',
  },
  {
    id: 'bench-dips',
    name: 'Fondos para Tríceps en Paralelas / Banco',
    muscle: 'Tríceps',
    equipment: 'Paralelas o banco',
    level: 'Básico',
    defaultSets: 3,
    defaultReps: '10-15',
    restSeconds: 60,
    motion: 'dips',
    videoQuery: 'fondos para triceps en paralelas tecnica gym',
    tips: 'Mantén el torso vertical para priorizar el tríceps sobre el pectoral.',
  },

  // CORE (5)
  {
    id: 'hanging-leg-raise',
    name: 'Elevación de Piernas Colgado',
    muscle: 'Core',
    equipment: 'Barra de dominadas',
    level: 'Intermedio',
    defaultSets: 3,
    defaultReps: '10-15',
    restSeconds: 60,
    motion: 'leg_raise',
    videoQuery: 'elevacion de piernas colgado abdomen gym',
    tips: 'Enrolla la pelvis hacia arriba al subir para activar el recto abdominal y no solo el psoas.',
  },
  {
    id: 'cable-crunch',
    name: 'Crunch Abdominal en Polea Alta',
    muscle: 'Core',
    equipment: 'Polea alta con cuerda',
    level: 'Intermedio',
    defaultSets: 4,
    defaultReps: '12-15',
    restSeconds: 60,
    motion: 'crunch',
    videoQuery: 'crunch abdominal en polea alta tecnica gym',
    tips: 'Flexiona la columna llevando los codos hacia las rodillas sin mover la cadera.',
  },
  {
    id: 'ab-wheel',
    name: 'Rueda Abdominal (Ab Wheel)',
    muscle: 'Core',
    equipment: 'Rueda abdominal',
    level: 'Avanzado',
    defaultSets: 3,
    defaultReps: '8-12',
    restSeconds: 75,
    motion: 'plank',
    videoQuery: 'rueda abdominal tecnica correcta abdomen gym',
    tips: 'Mantén retroversión pélvica (glúteos apretados) para evitar que se hunda la lumbar.',
  },
  {
    id: 'weighted-plank',
    name: 'Plancha Isométrica RKC',
    muscle: 'Core',
    equipment: 'Colchoneta',
    level: 'Básico',
    defaultSets: 3,
    defaultReps: '45-60 seg',
    restSeconds: 60,
    motion: 'plank',
    videoQuery: 'plancha abdominal isometrica tecnica correcta',
    tips: 'Contrae abdomen, glúteos y cuádriceps con fuerza como si quisieras juntar codos y pies.',
  },
  {
    id: 'russian-twist',
    name: 'Giros Rusos con Disco (Oblicuos)',
    muscle: 'Core',
    equipment: 'Disco o mancuerna',
    level: 'Básico',
    defaultSets: 3,
    defaultReps: '16-20 totales',
    restSeconds: 60,
    motion: 'crunch',
    videoQuery: 'giros rusos con disco oblicuos gym',
    tips: 'Rota el torso de lado a lado acompañando el movimiento con los hombros.',
  },
]

export type WorkoutSetLog = {
  setNumber: number
  reps: number
  weightKg: number
  completed: boolean
}

export type RoutineExercise = {
  exerciseId: string
  name: string
  muscle: MuscleGroup
  targetReps: string
  sets: WorkoutSetLog[]
}

export type DayPlan = {
  day: string
  focus: string
  exercises: RoutineExercise[]
}

export const DEFAULT_WEEKLY_SPLIT: DayPlan[] = [
  {
    day: 'Lunes',
    focus: 'Pecho y Tríceps',
    exercises: [
      {
        exerciseId: 'bench-press',
        name: 'Press de Banca Plano con Barra',
        muscle: 'Pecho',
        targetReps: '6-8',
        sets: [
          { setNumber: 1, reps: 8, weightKg: 60, completed: false },
          { setNumber: 2, reps: 8, weightKg: 65, completed: false },
          { setNumber: 3, reps: 6, weightKg: 70, completed: false },
          { setNumber: 4, reps: 6, weightKg: 70, completed: false },
        ],
      },
      {
        exerciseId: 'incline-db-press',
        name: 'Press Inclinado con Mancuernas',
        muscle: 'Pecho',
        targetReps: '8-10',
        sets: [
          { setNumber: 1, reps: 10, weightKg: 22, completed: false },
          { setNumber: 2, reps: 9, weightKg: 24, completed: false },
          { setNumber: 3, reps: 8, weightKg: 24, completed: false },
        ],
      },
      {
        exerciseId: 'rope-pushdown',
        name: 'Extensión de Tríceps en Polea con Cuerda',
        muscle: 'Tríceps',
        targetReps: '10-15',
        sets: [
          { setNumber: 1, reps: 12, weightKg: 20, completed: false },
          { setNumber: 2, reps: 12, weightKg: 22, completed: false },
          { setNumber: 3, reps: 10, weightKg: 25, completed: false },
        ],
      },
    ],
  },
  {
    day: 'Martes',
    focus: 'Espalda y Bíceps',
    exercises: [
      {
        exerciseId: 'pull-ups',
        name: 'Dominadas Pronas en Barra',
        muscle: 'Espalda',
        targetReps: '6-10',
        sets: [
          { setNumber: 1, reps: 10, weightKg: 0, completed: false },
          { setNumber: 2, reps: 9, weightKg: 0, completed: false },
          { setNumber: 3, reps: 8, weightKg: 0, completed: false },
        ],
      },
      {
        exerciseId: 'barbell-row',
        name: 'Remo con Barra Inclinado',
        muscle: 'Espalda',
        targetReps: '8-10',
        sets: [
          { setNumber: 1, reps: 10, weightKg: 50, completed: false },
          { setNumber: 2, reps: 8, weightKg: 55, completed: false },
          { setNumber: 3, reps: 8, weightKg: 55, completed: false },
        ],
      },
      {
        exerciseId: 'barbell-curl',
        name: 'Curl de Bíceps con Barra Z',
        muscle: 'Bíceps',
        targetReps: '8-12',
        sets: [
          { setNumber: 1, reps: 10, weightKg: 25, completed: false },
          { setNumber: 2, reps: 10, weightKg: 27, completed: false },
          { setNumber: 3, reps: 8, weightKg: 27, completed: false },
        ],
      },
    ],
  },
  {
    day: 'Jueves',
    focus: 'Piernas Completo',
    exercises: [
      {
        exerciseId: 'back-squat',
        name: 'Sentadilla Trasera con Barra',
        muscle: 'Piernas',
        targetReps: '6-8',
        sets: [
          { setNumber: 1, reps: 8, weightKg: 80, completed: false },
          { setNumber: 2, reps: 7, weightKg: 85, completed: false },
          { setNumber: 3, reps: 6, weightKg: 90, completed: false },
        ],
      },
      {
        exerciseId: 'rdl',
        name: 'Peso Muerto Rumano (Isquios y Glúteo)',
        muscle: 'Piernas',
        targetReps: '8-10',
        sets: [
          { setNumber: 1, reps: 10, weightKg: 70, completed: false },
          { setNumber: 2, reps: 8, weightKg: 75, completed: false },
          { setNumber: 3, reps: 8, weightKg: 75, completed: false },
        ],
      },
    ],
  },
  {
    day: 'Viernes',
    focus: 'Hombros y Core',
    exercises: [
      {
        exerciseId: 'ohp',
        name: 'Press Militar de Pie con Barra',
        muscle: 'Hombros',
        targetReps: '6-8',
        sets: [
          { setNumber: 1, reps: 8, weightKg: 40, completed: false },
          { setNumber: 2, reps: 7, weightKg: 42, completed: false },
          { setNumber: 3, reps: 6, weightKg: 45, completed: false },
        ],
      },
      {
        exerciseId: 'lateral-raises',
        name: 'Elevaciones Laterales con Mancuernas',
        muscle: 'Hombros',
        targetReps: '12-15',
        sets: [
          { setNumber: 1, reps: 15, weightKg: 10, completed: false },
          { setNumber: 2, reps: 14, weightKg: 12, completed: false },
          { setNumber: 3, reps: 12, weightKg: 12, completed: false },
        ],
      },
      {
        exerciseId: 'hanging-leg-raise',
        name: 'Elevación de Piernas Colgado',
        muscle: 'Core',
        targetReps: '10-15',
        sets: [
          { setNumber: 1, reps: 15, weightKg: 0, completed: false },
          { setNumber: 2, reps: 15, weightKg: 0, completed: false },
          { setNumber: 3, reps: 12, weightKg: 0, completed: false },
        ],
      },
    ],
  },
]
