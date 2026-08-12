import { supabase, VIDEO_BUCKET } from './supabase'
import {
  WorkoutSession, BodyWeightEntry, PersonalRecord, ProgramDay, Exercise,
  RemoteVideo, CardioSession, AppSettings,
} from '../types'
import { DEFAULT_PROGRAM } from '../data/program'

/* ------------------------- AUTH ------------------------- */

export async function getCurrentUser() {
  const { data } = await supabase.auth.getUser()
  return data.user ?? null
}

export function onAuthStateChange(cb: (userId: string | null) => void) {
  const { data } = supabase.auth.onAuthStateChange((_event, session) => {
    cb(session?.user?.id ?? null)
  })
  return () => data.subscription.unsubscribe()
}

export async function signUp(email: string, password: string) {
  const { error } = await supabase.auth.signUp({ email, password })
  return { error: error?.message ?? null }
}

export async function signIn(email: string, password: string) {
  const { error } = await supabase.auth.signInWithPassword({ email, password })
  return { error: error?.message ?? null }
}

export async function signOut() {
  await supabase.auth.signOut()
}

/* ------------------------- SESSIONS (privé) ------------------------- */

export async function getAllSessions(): Promise<WorkoutSession[]> {
  const { data, error } = await supabase.from('sessions').select('*').order('date', { ascending: false })
  if (error || !data) return []
  return data.map((row: any) => ({
    id: row.id, dayId: row.day_id, dayName: row.day_name, date: row.date,
    startedAt: row.started_at, finishedAt: row.finished_at, sets: row.sets ?? [],
  }))
}

export async function saveSession(session: WorkoutSession): Promise<void> {
  await supabase.from('sessions').insert({
    id: session.id, day_id: session.dayId, day_name: session.dayName, date: session.date,
    started_at: session.startedAt, finished_at: session.finishedAt, sets: session.sets,
  })
}

export async function deleteSession(id: string): Promise<void> {
  await supabase.from('sessions').delete().eq('id', id)
}

/* ------------------------- BODY WEIGHTS (privé) ------------------------- */

export async function getAllBodyWeights(): Promise<BodyWeightEntry[]> {
  const { data, error } = await supabase.from('body_weights').select('*').order('date', { ascending: true })
  if (error || !data) return []
  return data.map((row: any) => ({ id: row.id, date: row.date, weight: row.weight, bodyFat: row.body_fat ?? undefined }))
}

export async function addBodyWeight(entry: BodyWeightEntry): Promise<void> {
  await supabase.from('body_weights').insert({ id: entry.id, date: entry.date, weight: entry.weight, body_fat: entry.bodyFat ?? null })
}

/* ------------------------- PRS (privé) ------------------------- */

export async function getAllPRs(): Promise<PersonalRecord[]> {
  const { data, error } = await supabase.from('personal_records').select('*')
  if (error || !data) return []
  return data.map((row: any) => ({ exerciseId: row.exercise_id, weight: row.weight, reps: row.reps, estimated1RM: row.estimated_1rm, date: row.date }))
}

export async function upsertPR(pr: PersonalRecord): Promise<void> {
  await supabase.from('personal_records').upsert(
    { exercise_id: pr.exerciseId, weight: pr.weight, reps: pr.reps, estimated_1rm: pr.estimated1RM, date: pr.date },
    { onConflict: 'exercise_id,user_id' }
  )
}

/* ------------------------- SETTINGS (privé) ------------------------- */

export async function getSettings(): Promise<AppSettings> {
  const { data } = await supabase.from('user_settings').select('*').maybeSingle()
  return { goalWeight: data?.goal_weight ?? null, startWeight: data?.start_weight ?? null }
}

export async function saveSettings(settings: AppSettings): Promise<void> {
  const user = await getCurrentUser()
  if (!user) return
  await supabase.from('user_settings').upsert({ user_id: user.id, goal_weight: settings.goalWeight, start_weight: settings.startWeight })
}

/* ------------------------- PROGRAMME (privé) ------------------------- */

export async function getProgram(): Promise<ProgramDay[]> {
  const { data } = await supabase.from('user_programs').select('program').maybeSingle()
  return (data?.program as ProgramDay[]) ?? DEFAULT_PROGRAM
}

export async function saveProgram(program: ProgramDay[]): Promise<void> {
  const user = await getCurrentUser()
  if (!user) return
  await supabase.from('user_programs').upsert({ user_id: user.id, program, updated_at: new Date().toISOString() })
}

/* ------------------------- EXERCICES PERSONNALISÉS (partagé) ------------------------- */

export async function getCustomExercises(): Promise<Exercise[]> {
  const { data, error } = await supabase.from('custom_exercises').select('*').order('created_at', { ascending: true })
  if (error || !data) return []
  return data.map((row: any) => ({
    id: row.id, name: row.name, muscleGroup: row.muscle_group,
    primaryMuscles: [row.muscle_group], secondaryMuscles: [],
    technique: row.technique || 'Technique non renseignée.',
    commonMistakes: row.mistakes ?? [], tips: row.tips ?? [],
    rangeOfMotion: '—', breathing: '—', handPosition: '—', footPosition: '—',
    level: 'Personnalisé', equipment: row.equipment || 'Non précisé',
    restSeconds: row.rest_seconds ?? 60, isCustom: true,
  }))
}

export async function addCustomExercise(ex: Exercise): Promise<void> {
  await supabase.from('custom_exercises').insert({
    id: ex.id, name: ex.name, muscle_group: ex.muscleGroup, equipment: ex.equipment,
    rest_seconds: ex.restSeconds, technique: ex.technique, mistakes: ex.commonMistakes, tips: ex.tips,
  })
}

/* ------------------------- VIDÉOS (partagé, 30s max) ------------------------- */

export async function getVideo(exerciseId: string): Promise<RemoteVideo | null> {
  const { data } = await supabase.from('exercise_videos').select('*').eq('exercise_id', exerciseId).maybeSingle()
  if (!data) return null
  const { data: pub } = supabase.storage.from(VIDEO_BUCKET).getPublicUrl(data.storage_path)
  return { exerciseId, url: pub.publicUrl, durationSeconds: data.duration_seconds, uploadedAt: data.uploaded_at }
}

export async function getAllVideoExerciseIds(): Promise<Set<string>> {
  const { data } = await supabase.from('exercise_videos').select('exercise_id')
  return new Set((data ?? []).map((r: any) => r.exercise_id as string))
}

export async function uploadVideo(exerciseId: string, file: File, durationSeconds: number): Promise<{ error: string | null }> {
  const ext = (file.name.split('.').pop() || 'mp4').toLowerCase()
  const path = `${exerciseId}.${ext}`
  const { error: uploadError } = await supabase.storage.from(VIDEO_BUCKET).upload(path, file, { upsert: true, contentType: file.type })
  if (uploadError) return { error: uploadError.message }
  const { error: metaError } = await supabase.from('exercise_videos').upsert(
    { exercise_id: exerciseId, storage_path: path, duration_seconds: durationSeconds, uploaded_at: new Date().toISOString() },
    { onConflict: 'exercise_id' }
  )
  if (metaError) return { error: metaError.message }
  return { error: null }
}

export async function deleteVideo(exerciseId: string): Promise<void> {
  const { data } = await supabase.from('exercise_videos').select('storage_path').eq('exercise_id', exerciseId).maybeSingle()
  if (data?.storage_path) await supabase.storage.from(VIDEO_BUCKET).remove([data.storage_path])
  await supabase.from('exercise_videos').delete().eq('exercise_id', exerciseId)
}

/* ------------------------- FOOTING / CARDIO (privé) ------------------------- */

export async function getAllCardioSessions(): Promise<CardioSession[]> {
  const { data, error } = await supabase.from('cardio_sessions').select('*').order('date', { ascending: false })
  if (error || !data) return []
  return data.map((row: any) => ({
    id: row.id, type: row.type, date: row.date,
    distanceKm: row.distance_km, durationMinutes: row.duration_minutes, calories: row.calories,
  }))
}

export async function addCardioSession(session: CardioSession): Promise<void> {
  await supabase.from('cardio_sessions').insert({
    id: session.id, type: session.type, date: session.date,
    distance_km: session.distanceKm, duration_minutes: session.durationMinutes, calories: session.calories,
  })
}

export async function deleteCardioSession(id: string): Promise<void> {
  await supabase.from('cardio_sessions').delete().eq('id', id)
}

/* ------------------------- LIENS TIKTOK (partagé — ajout) ------------------------- */
/* Nouvelles fonctions uniquement, rien au-dessus n'est modifié. */

export async function getTikTokLink(exerciseId: string): Promise<string | null> {
  const { data } = await supabase.from('exercise_tiktok_links').select('tiktok_url').eq('exercise_id', exerciseId).maybeSingle()
  return data?.tiktok_url ?? null
}

export async function setTikTokLink(exerciseId: string, url: string): Promise<{ error: string | null }> {
  const { error } = await supabase.from('exercise_tiktok_links').upsert(
    { exercise_id: exerciseId, tiktok_url: url, added_at: new Date().toISOString() },
    { onConflict: 'exercise_id' }
  )
  return { error: error?.message ?? null }
}
