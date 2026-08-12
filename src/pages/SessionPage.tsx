import { useEffect, useMemo, useRef, useState } from 'react'
import { SetLog, WorkoutSession, Exercise, ProgramDay } from '../types'
import { getAllVideoExerciseIds } from '../lib/db'
import { estimate1RM, sessionVolume, sessionSetCount } from '../utils/calc'
import { todayISO, secondsToClock } from '../utils/date'
import { useCountdown, useStopwatch } from '../hooks/useTimer'
import SetRow from '../components/SetRow'
import ExerciseDetailSheet from '../components/ExerciseDetailSheet'
import ProgressRing from '../components/ProgressRing'
import { X, Check, Plus, Video, Pause, Play, SkipForward, Clock } from 'lucide-react'

export default function SessionPage({ dayId, store, onFinish, onCancel }: { dayId: string; store: any; onFinish: () => void; onCancel: () => void }) {
  const { program, sessions, prs, addSession, upsertPR, exMap } = store
  const day: ProgramDay | undefined = program.find((d: ProgramDay) => d.id === dayId)
  const [sets, setSets] = useState<SetLog[]>([])
  const [detail, setDetail] = useState<Exercise | null>(null)
  const [videoIds, setVideoIds] = useState<Set<string>>(new Set())
  const [restExerciseName, setRestExerciseName] = useState<string | null>(null)
  const [restTotal, setRestTotal] = useState(60)
  const stopwatch = useStopwatch(true)
  const countdown = useCountdown(60)
  const initialized = useRef(false)

  useEffect(() => {
    if (initialized.current || !day) return
    initialized.current = true
    const lastByEx: Record<string, { weight: number; reps: number }> = {}
    for (const s of sessions) {
      for (const set of s.sets) {
        if (set.done && !lastByEx[set.exerciseId]) lastByEx[set.exerciseId] = { weight: set.weight, reps: set.reps }
      }
    }
    const initial: SetLog[] = []
    day.items.forEach((it) => {
      const last = lastByEx[it.exerciseId]
      for (let i = 1; i <= it.sets; i++) {
        initial.push({ id: crypto.randomUUID(), exerciseId: it.exerciseId, setNumber: i, weight: last?.weight ?? 0, reps: last?.reps ?? 0, rir: null, rpe: null, comment: '', done: false, timestamp: new Date().toISOString() })
      }
    })
    setSets(initial)
    getAllVideoExerciseIds().then(setVideoIds)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [day])

  const prMap = useMemo(() => Object.fromEntries(prs.map((p: any) => [p.exerciseId, p.estimated1RM])), [prs])

  const session: WorkoutSession = useMemo(() => ({
    id: 'draft', dayId: day?.id ?? '', dayName: day?.name ?? '', date: todayISO(),
    startedAt: new Date().toISOString(), finishedAt: null, sets,
  }), [sets, day])

  const totalVolume = sessionVolume(session)
  const totalSetsDone = sessionSetCount(session)

  function updateSet(id: string, patch: Partial<SetLog>) {
    setSets((prev) => {
      const next = prev.map((s) => (s.id === id ? { ...s, ...patch, timestamp: new Date().toISOString() } : s))
      if (patch.done === true) {
        const set = next.find((s) => s.id === id)
        if (set) {
          const ex = exMap[set.exerciseId]
          setRestExerciseName(ex.name)
          setRestTotal(ex.restSeconds)
          countdown.start(ex.restSeconds)
        }
      }
      return next
    })
  }
  function removeSet(id: string) { setSets((prev) => prev.filter((s) => s.id !== id)) }
  function addSet(exerciseId: string) {
    setSets((prev) => {
      const existing = prev.filter((s) => s.exerciseId === exerciseId)
      const nextNumber = existing.length + 1
      const last = existing[existing.length - 1]
      const newSet: SetLog = { id: crypto.randomUUID(), exerciseId, setNumber: nextNumber, weight: last?.weight ?? 0, reps: last?.reps ?? 0, rir: null, rpe: null, comment: '', done: false, timestamp: new Date().toISOString() }
      const idx = prev.map((s) => s.exerciseId).lastIndexOf(exerciseId)
      const copy = [...prev]
      copy.splice(idx + 1, 0, newSet)
      return copy
    })
  }
  function bestSetIdForExercise(exerciseId: string): string | null {
    const relevant = sets.filter((s) => s.exerciseId === exerciseId && s.done)
    if (relevant.length === 0) return null
    return relevant.reduce((best, s) => (estimate1RM(s.weight, s.reps) > estimate1RM(best.weight, best.reps) ? s : best)).id
  }

  async function finishSession() {
    const finished: WorkoutSession = { ...session, id: crypto.randomUUID(), finishedAt: new Date().toISOString() }
    await addSession(finished)
    const exerciseIds = Array.from(new Set(finished.sets.map((s) => s.exerciseId)))
    for (const exerciseId of exerciseIds) {
      const relevant = finished.sets.filter((s) => s.exerciseId === exerciseId && s.done)
      if (relevant.length === 0) continue
      const best = relevant.reduce((b, s) => (estimate1RM(s.weight, s.reps) > estimate1RM(b.weight, b.reps) ? s : b))
      const est = estimate1RM(best.weight, best.reps)
      if (est > (prMap[exerciseId] ?? 0)) {
        await upsertPR({ exerciseId, weight: best.weight, reps: best.reps, estimated1RM: est, date: finished.date })
      }
    }
    onFinish()
  }

  function handleCancel() {
    if (window.confirm('Abandonner cette séance ? Les données saisies seront perdues.')) onCancel()
  }

  if (!day) return null

  return (
    <div className="pb-32">
      <header className="safe-top sticky top-0 z-20 border-b border-ink-800 bg-ink-950/95 px-5 pb-3 pt-5 backdrop-blur">
        <div className="flex items-center justify-between">
          <button onClick={handleCancel} className="rounded-full border border-ink-700 p-2 text-chalk-300"><X size={18} /></button>
          <div className="text-center">
            <div className="font-display text-xl text-chalk-100">{day.name}</div>
            <div className="font-mono text-xs text-chalk-500">{secondsToClock(stopwatch.seconds)}</div>
          </div>
          <button onClick={finishSession} className="flex items-center gap-1.5 rounded-full bg-volt px-3.5 py-2 text-xs font-semibold text-white"><Check size={15} /> Terminer</button>
        </div>
        <div className="mt-3 flex justify-between font-mono text-xs text-chalk-500">
          <span>{totalSetsDone} série{totalSetsDone !== 1 ? 's' : ''} terminée{totalSetsDone !== 1 ? 's' : ''}</span>
          <span>{totalVolume.toLocaleString('fr-FR')} kg de volume</span>
        </div>
      </header>

      <div className="space-y-6 px-5 pt-5">
        {day.items.map((it) => {
          const ex = exMap[it.exerciseId]
          if (!ex) return null
          const exerciseSets = sets.filter((s) => s.exerciseId === it.exerciseId)
          const bestId = bestSetIdForExercise(it.exerciseId)
          const bestEst = bestId ? estimate1RM(exerciseSets.find((s) => s.id === bestId)!.weight, exerciseSets.find((s) => s.id === bestId)!.reps) : 0
          const isNewPR = bestId != null && bestEst > (prMap[it.exerciseId] ?? 0)
          return (
            <div key={it.exerciseId}>
              <div className="mb-2 flex items-center justify-between">
                <button onClick={() => setDetail(ex)} className="flex items-center gap-2 text-left">
                  <h3 className="font-semibold text-chalk-100">{ex.name}</h3>
                  {videoIds.has(ex.id) && <Video size={13} className="text-volt" />}
                </button>
                <span className="font-mono text-xs text-chalk-500">cible {it.sets} × {it.repsLabel}</span>
              </div>
              <div className="space-y-2">
                {exerciseSets.map((set) => (
                  <SetRow key={set.id} set={set} isPR={isNewPR && set.id === bestId} onChange={(patch) => updateSet(set.id, patch)} onRemove={() => removeSet(set.id)} />
                ))}
              </div>
              <button onClick={() => addSet(it.exerciseId)} className="mt-2 flex items-center gap-1.5 text-xs font-semibold text-volt"><Plus size={14} /> Série suivante</button>
            </div>
          )
        })}
      </div>

      {restExerciseName && countdown.secondsLeft > 0 && (
        <div className="fixed bottom-0 left-0 right-0 z-30 border-t border-ink-700 bg-ink-900/95 px-5 py-3 backdrop-blur safe-bottom">
          <div className="mx-auto flex max-w-lg items-center gap-4">
            <ProgressRing percent={(countdown.secondsLeft / restTotal) * 100} size={52} strokeWidth={5} color="#2F6FFF"><Clock size={18} className="text-volt" /></ProgressRing>
            <div className="flex-1">
              <div className="text-xs text-chalk-500">Repos — {restExerciseName}</div>
              <div className="font-mono text-lg font-semibold text-chalk-100">{secondsToClock(countdown.secondsLeft)}</div>
            </div>
            <button onClick={() => (countdown.isRunning ? countdown.pause() : countdown.start())} className="rounded-full border border-ink-600 p-2 text-chalk-300">
              {countdown.isRunning ? <Pause size={16} /> : <Play size={16} />}
            </button>
            <button onClick={() => countdown.addSeconds(15)} className="rounded-full border border-ink-600 px-2.5 py-2 text-xs font-mono text-chalk-300">+15s</button>
            <button onClick={() => countdown.reset(0)} className="rounded-full bg-ink-800 p-2 text-chalk-300"><SkipForward size={16} /></button>
          </div>
        </div>
      )}

      <ExerciseDetailSheet exercise={detail} open={!!detail} onClose={() => setDetail(null)} />
    </div>
  )
}
