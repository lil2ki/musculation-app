import { SetLog, WorkoutSession } from '../types'

export function estimate1RM(weight: number, reps: number): number {
  if (reps <= 0 || weight <= 0) return 0
  if (reps === 1) return weight
  return Math.round(weight * (1 + reps / 30))
}

export function sessionVolume(session: WorkoutSession): number {
  return session.sets.filter((s) => s.done).reduce((sum, s) => sum + s.weight * s.reps, 0)
}

export function sessionSetCount(session: WorkoutSession): number {
  return session.sets.filter((s) => s.done).length
}

export function estimateCalories(durationMinutes: number, bodyWeightKg: number): number {
  const MET = 6
  return Math.round(((MET * 3.5 * bodyWeightKg) / 200) * durationMinutes)
}

export function sessionDurationMinutes(session: WorkoutSession): number {
  if (!session.finishedAt) return 0
  const start = new Date(session.startedAt).getTime()
  const end = new Date(session.finishedAt).getTime()
  return Math.max(0, Math.round((end - start) / 60000))
}

export function bestSetForExercise(sets: SetLog[], exerciseId: string) {
  const relevant = sets.filter((s) => s.exerciseId === exerciseId && s.done)
  if (relevant.length === 0) return null
  return relevant.reduce((best, s) =>
    estimate1RM(s.weight, s.reps) > estimate1RM(best.weight, best.reps) ? s : best
  )
}

export function muscleDistribution(
  sessions: WorkoutSession[],
  exerciseMap: Record<string, { primaryMuscles: string[] }>
) {
  const counts: Record<string, number> = {}
  sessions.forEach((session) => {
    session.sets
      .filter((s) => s.done)
      .forEach((s) => {
        const ex = exerciseMap[s.exerciseId]
        if (!ex) return
        ex.primaryMuscles.forEach((m) => {
          counts[m] = (counts[m] || 0) + 1
        })
      })
  })
  return Object.entries(counts)
    .map(([muscle, sets]) => ({ muscle, sets }))
    .sort((a, b) => b.sets - a.sets)
}

export function estimateCardioCalories(type: 'course' | 'marche', distanceKm: number, durationMinutes: number, bodyWeightKg: number): number {
  if (durationMinutes <= 0) return 0
  const paceMinPerKm = distanceKm > 0 ? durationMinutes / distanceKm : 99
  let MET: number
  if (type === 'course') {
    MET = paceMinPerKm <= 5 ? 11.5 : paceMinPerKm <= 6 ? 10 : paceMinPerKm <= 7 ? 9 : 8
  } else {
    MET = paceMinPerKm <= 10 ? 4.3 : 3.3
  }
  return Math.round(((MET * 3.5 * bodyWeightKg) / 200) * durationMinutes)
}

export function paceLabel(distanceKm: number, durationMinutes: number): string {
  if (distanceKm <= 0) return '—'
  const pace = durationMinutes / distanceKm
  const min = Math.floor(pace)
  const sec = Math.round((pace - min) * 60)
  return `${min}:${String(sec).padStart(2, '0')} /km`
}
