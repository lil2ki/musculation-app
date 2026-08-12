export type Level = 'Débutant' | 'Intermédiaire' | 'Avancé' | 'Personnalisé'

export interface Exercise {
  id: string
  name: string
  muscleGroup: string
  primaryMuscles: string[]
  secondaryMuscles: string[]
  technique: string
  commonMistakes: string[]
  tips: string[]
  rangeOfMotion: string
  breathing: string
  handPosition: string
  footPosition: string
  level: Level
  equipment: string
  restSeconds: number
  isCustom?: boolean
}

export interface ProgramExercise {
  exerciseId: string
  sets: number
  repsLabel: string
}

export interface ProgramDay {
  id: string
  name: string
  focus: string
  items: ProgramExercise[]
}

export interface SetLog {
  id: string
  exerciseId: string
  setNumber: number
  weight: number
  reps: number
  rir: number | null
  rpe: number | null
  comment: string
  done: boolean
  timestamp: string
}

export interface WorkoutSession {
  id: string
  dayId: string
  dayName: string
  date: string
  startedAt: string
  finishedAt: string | null
  sets: SetLog[]
  bodyWeight?: number
}

export interface BodyWeightEntry {
  id: string
  date: string
  weight: number
  bodyFat?: number
}

export interface PersonalRecord {
  exerciseId: string
  weight: number
  reps: number
  estimated1RM: number
  date: string
}

export interface RemoteVideo {
  exerciseId: string
  url: string
  durationSeconds: number
  uploadedAt: string
}

export interface CardioSession {
  id: string
  type: 'course' | 'marche'
  date: string
  distanceKm: number
  durationMinutes: number
  calories: number
}

export interface AppSettings {
  goalWeight: number | null
  startWeight: number | null
}
