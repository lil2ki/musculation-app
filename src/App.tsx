import { useCallback, useEffect, useMemo, useState } from 'react'
import NavBar, { Page } from './components/NavBar'
import Dashboard from './pages/Dashboard'
import ProgramPage from './pages/ProgramPage'
import HistoryPage from './pages/HistoryPage'
import StatsPage from './pages/StatsPage'
import CalendarPage from './pages/CalendarPage'
import CardioPage from './pages/CardioPage'
import SessionPage from './pages/SessionPage'
import { EXERCISES } from './data/exercises'
import { DEFAULT_PROGRAM } from './data/program'
import {
  getAllSessions, saveSession, deleteSession as dbDeleteSession,
  getAllBodyWeights, addBodyWeight,
  getAllPRs, upsertPR as dbUpsertPR,
  getSettings, saveSettings,
  getProgram, saveProgram,
  getCustomExercises, addCustomExercise as dbAddCustomExercise,
  getAllCardioSessions, addCardioSession as dbAddCardioSession, deleteCardioSession as dbDeleteCardioSession,
  signOut as dbSignOut,
} from './lib/db'
import { WorkoutSession, BodyWeightEntry, PersonalRecord, ProgramDay, Exercise, AppSettings, CardioSession } from './types'

export default function App() {
  const [page, setPage] = useState<Page>('dashboard')
  const [activeDayId, setActiveDayId] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  const [sessions, setSessions] = useState<WorkoutSession[]>([])
  const [weights, setWeights] = useState<BodyWeightEntry[]>([])
  const [prs, setPrs] = useState<PersonalRecord[]>([])
  const [settings, setSettingsState] = useState<AppSettings>({ goalWeight: null, startWeight: null })
  const [program, setProgramState] = useState<ProgramDay[]>(DEFAULT_PROGRAM)
  const [customExercises, setCustomExercises] = useState<Exercise[]>([])
  const [cardioSessions, setCardioSessions] = useState<CardioSession[]>([])

  useEffect(() => {
    ;(async () => {
      const [s, w, p, st, prog, custom, cardio] = await Promise.all([
        getAllSessions(), getAllBodyWeights(), getAllPRs(), getSettings(), getProgram(), getCustomExercises(), getAllCardioSessions(),
      ])
      setSessions(s); setWeights(w); setPrs(p); setSettingsState(st); setProgramState(prog); setCustomExercises(custom); setCardioSessions(cardio)
      setLoading(false)
    })()
  }, [])

  const exercises = useMemo(() => [...EXERCISES, ...customExercises], [customExercises])
  const exMap = useMemo(() => Object.fromEntries(exercises.map((e) => [e.id, e])), [exercises])

  const addSession = useCallback(async (session: WorkoutSession) => {
    await saveSession(session)
    setSessions((prev) => [session, ...prev])
  }, [])
  const deleteSession = useCallback(async (id: string) => {
    await dbDeleteSession(id)
    setSessions((prev) => prev.filter((s) => s.id !== id))
  }, [])
  const addBodyEntry = useCallback(async (weight: number, bodyFat: number | null) => {
    const entry: BodyWeightEntry = { id: crypto.randomUUID(), date: new Date().toISOString().slice(0, 10), weight, bodyFat: bodyFat ?? undefined }
    await addBodyWeight(entry)
    setWeights((prev) => [...prev, entry])
    if (settings.startWeight == null) {
      const next = { ...settings, startWeight: weight }
      await saveSettings(next)
      setSettingsState(next)
    }
  }, [settings])
  const setGoalWeight = useCallback(async (value: number | null) => {
    const next = { ...settings, goalWeight: value }
    await saveSettings(next)
    setSettingsState(next)
  }, [settings])
  const upsertPR = useCallback(async (pr: PersonalRecord) => {
    await dbUpsertPR(pr)
    setPrs((prev) => [...prev.filter((p) => p.exerciseId !== pr.exerciseId), pr])
  }, [])
  const setProgram = useCallback(async (next: ProgramDay[]) => {
    setProgramState(next)
    await saveProgram(next)
  }, [])
  const addCustomExercise = useCallback(async (ex: Exercise) => {
    await dbAddCustomExercise(ex)
    setCustomExercises((prev) => [...prev, ex])
  }, [])
  const addCardioSession = useCallback(async (session: CardioSession) => {
    await dbAddCardioSession(session)
    setCardioSessions((prev) => [session, ...prev])
  }, [])
  const deleteCardioSession = useCallback(async (id: string) => {
    await dbDeleteCardioSession(id)
    setCardioSessions((prev) => prev.filter((s) => s.id !== id))
  }, [])

  const store = {
    sessions, weights, prs, settings, program, exercises, exMap, cardioSessions,
    addSession, deleteSession, addBodyEntry, setGoalWeight, upsertPR, setProgram, addCustomExercise,
    addCardioSession, deleteCardioSession, signOut: dbSignOut,
  }

  if (loading) {
    return <div className="flex h-screen items-center justify-center bg-neutral-950 text-neutral-500">Chargement…</div>
  }

  if (activeDayId) {
    return (
      <div className="min-h-screen bg-neutral-950 font-sans">
        <SessionPage dayId={activeDayId} store={store} onFinish={() => { setActiveDayId(null); setPage('history') }} onCancel={() => setActiveDayId(null)} />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-neutral-950 font-sans">
      <div className="mx-auto max-w-lg">
        {page === 'dashboard' && <Dashboard store={store} onStartDay={setActiveDayId} onGoToPage={setPage} />}
        {page === 'program' && <ProgramPage store={store} onStartDay={setActiveDayId} />}
        {page === 'cardio' && <CardioPage store={store} />}
        {page === 'history' && <HistoryPage store={store} />}
        {page === 'stats' && <StatsPage store={store} />}
        {page === 'calendar' && <CalendarPage store={store} />}
        <NavBar active={page} onChange={setPage} />
      </div>
    </div>
  )
}
