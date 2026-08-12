import { useMemo, useState } from 'react'
import TopBar from '../components/TopBar'
import StatCard from '../components/StatCard'
import TrendBadge from '../components/TrendBadge'
import WeightChart from '../components/charts/WeightChart'
import VolumeChart from '../components/charts/VolumeChart'
import MuscleChart from '../components/charts/MuscleChart'
import EmptyState from '../components/EmptyState'
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts'
import { WorkoutSession } from '../types'
import { sessionVolume, sessionDurationMinutes, estimateCalories, estimate1RM, muscleDistribution } from '../utils/calc'
import { startOfWeek, formatDateFr } from '../utils/date'
import { INDICATOR_LIFTS } from '../data/program'
import { Dumbbell, Clock, Flame, Layers } from 'lucide-react'

export default function StatsPage({ store }: { store: any }) {
  const { sessions, weights, exercises, exMap } = store
  const [selectedExercise, setSelectedExercise] = useState(exercises[0]?.id)

  const totals = useMemo(() => {
    const totalVolume = sessions.reduce((sum: number, s: WorkoutSession) => sum + sessionVolume(s), 0)
    const totalMinutes = sessions.reduce((sum: number, s: WorkoutSession) => sum + sessionDurationMinutes(s), 0)
    const lastWeight = weights.length ? weights[weights.length - 1].weight : 70
    const totalCalories = sessions.reduce((sum: number, s: WorkoutSession) => sum + estimateCalories(sessionDurationMinutes(s), lastWeight), 0)
    return { totalVolume, totalMinutes, totalCalories, count: sessions.length }
  }, [sessions, weights])

  const weeklyVolume = useMemo(() => {
    const buckets: Record<string, number> = {}
    sessions.forEach((s: WorkoutSession) => {
      const weekStart = startOfWeek(new Date(s.date)).toISOString().slice(0, 10)
      buckets[weekStart] = (buckets[weekStart] || 0) + sessionVolume(s)
    })
    return Object.entries(buckets).sort(([a], [b]) => (a < b ? -1 : 1)).slice(-8).map(([week, volume]) => ({ label: formatDateFr(week), volume }))
  }, [sessions])

  const muscleData = useMemo(() => muscleDistribution(sessions, exMap), [sessions, exMap])

  const loadProgression = useMemo(() => {
    const points: { date: string; est: number }[] = []
    ;[...sessions].sort((a: WorkoutSession, b: WorkoutSession) => (a.date < b.date ? -1 : 1)).forEach((s: WorkoutSession) => {
      const relevant = s.sets.filter((set) => set.exerciseId === selectedExercise && set.done)
      if (relevant.length === 0) return
      const best = relevant.reduce((b, set) => (estimate1RM(set.weight, set.reps) > estimate1RM(b.weight, b.reps) ? set : b))
      points.push({ date: formatDateFr(s.date), est: estimate1RM(best.weight, best.reps) })
    })
    return points
  }, [sessions, selectedExercise])

  const strengthSeries = useMemo(() => {
    const running: Record<string, number> = {}
    const pts: { date: string; score: number }[] = []
    ;[...sessions].sort((a: WorkoutSession, b: WorkoutSession) => (a.date < b.date ? -1 : 1)).forEach((s: WorkoutSession) => {
      let touched = false
      INDICATOR_LIFTS.forEach((exId) => {
        const relevant = s.sets.filter((set) => set.exerciseId === exId && set.done)
        if (relevant.length === 0) return
        const best = relevant.reduce((b, set) => (estimate1RM(set.weight, set.reps) > estimate1RM(b.weight, b.reps) ? set : b))
        const e = estimate1RM(best.weight, best.reps)
        if (e > (running[exId] || 0)) { running[exId] = e; touched = true }
      })
      if (touched) {
        const score = Object.values(running).reduce((a, b) => a + b, 0)
        pts.push({ date: formatDateFr(s.date), score })
      }
    })
    return pts
  }, [sessions])

  const strengthDelta = useMemo(() => {
    if (strengthSeries.length < 2) return null
    const first = strengthSeries[0].score
    const last = strengthSeries[strengthSeries.length - 1].score
    if (first === 0) return null
    return ((last - first) / first) * 100
  }, [strengthSeries])

  const indicatorDetails = useMemo(() => {
    const running: Record<string, number> = {}
    const first: Record<string, number> = {}
    ;[...sessions].sort((a: WorkoutSession, b: WorkoutSession) => (a.date < b.date ? -1 : 1)).forEach((s: WorkoutSession) => {
      INDICATOR_LIFTS.forEach((exId) => {
        const relevant = s.sets.filter((set) => set.exerciseId === exId && set.done)
        if (relevant.length === 0) return
        const best = relevant.reduce((b, set) => (estimate1RM(set.weight, set.reps) > estimate1RM(b.weight, b.reps) ? set : b))
        const e = estimate1RM(best.weight, best.reps)
        if (first[exId] == null) first[exId] = e
        if (e > (running[exId] || 0)) running[exId] = e
      })
    })
    return INDICATOR_LIFTS.map((exId) => ({
      name: exMap[exId]?.name ?? exId,
      current: running[exId] ?? null,
      delta: running[exId] != null && first[exId] > 0 ? ((running[exId] - first[exId]) / first[exId]) * 100 : null,
    })).filter((d) => d.current != null)
  }, [sessions, exMap])

  const weightDelta = useMemo(() => {
    if (weights.length < 2) return null
    const first = weights[0].weight, last = weights[weights.length - 1].weight
    return { abs: (last - first).toFixed(1), pct: first > 0 ? ((last - first) / first) * 100 : 0 }
  }, [weights])

  const bodyFatEntries = weights.filter((w: any) => w.bodyFat != null)

  return (
    <div className="pb-24">
      <TopBar title="Statistiques" subtitle="Ta progression dans le temps" />
      <div className="space-y-6 px-5 pt-4">
        <div className="grid grid-cols-2 gap-3">
          <StatCard label="Séances" value={totals.count} icon={<Layers size={14} className="text-chalk-600" />} />
          <StatCard label="Volume total" value={totals.totalVolume.toLocaleString('fr-FR')} unit="kg" icon={<Dumbbell size={14} className="text-chalk-600" />} />
          <StatCard label="Temps total" value={Math.round(totals.totalMinutes / 60)} unit="h" icon={<Clock size={14} className="text-chalk-600" />} />
          <StatCard label="Calories estimées" value={totals.totalCalories.toLocaleString('fr-FR')} unit="kcal" icon={<Flame size={14} className="text-chalk-600" />} />
        </div>

        <div>
          <div className="mb-2 flex items-center justify-between">
            <h2 className="text-xs uppercase tracking-wider text-chalk-500">Force — score global</h2>
            <TrendBadge percent={strengthDelta} />
          </div>
          {strengthSeries.length < 2 ? (
            <EmptyState text="Termine des séances avec squat, développé couché, soulevé de terre, développé militaire, rowing ou tractions." />
          ) : (
            <>
              <ResponsiveContainer width="100%" height={180}>
                <LineChart data={strengthSeries} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                  <CartesianGrid stroke="#28282C" vertical={false} />
                  <XAxis dataKey="date" tick={{ fill: '#8A8A8E', fontSize: 10 }} axisLine={{ stroke: '#28282C' }} tickLine={false} />
                  <YAxis tick={{ fill: '#8A8A8E', fontSize: 10 }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={{ background: '#1C1C1F', border: '1px solid #28282C', borderRadius: 8, fontSize: 12 }} labelStyle={{ color: '#F5F5F4' }} formatter={(v: number) => [`${v} kg`, 'Score']} />
                  <Line type="monotone" dataKey="score" stroke="#10B981" strokeWidth={2.5} dot={{ fill: '#10B981', r: 3 }} />
                </LineChart>
              </ResponsiveContainer>
              <p className="mt-1 text-[11px] text-chalk-600">Somme du 1RM estimé sur squat, développé couché, soulevé de terre, développé militaire, rowing et tractions.</p>
            </>
          )}
          {indicatorDetails.length > 0 && (
            <div className="mt-3 space-y-1.5">
              {indicatorDetails.map((d) => (
                <div key={d.name} className="flex items-center justify-between rounded-xl border border-ink-700 bg-ink-900 px-3 py-2 text-sm">
                  <span className="text-chalk-100">{d.name}</span>
                  <div className="flex items-center gap-2 font-mono text-xs text-chalk-300">
                    <span>~{d.current}kg</span>
                    <TrendBadge percent={d.delta} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div>
          <h2 className="mb-2 text-xs uppercase tracking-wider text-chalk-500">Corps — poids & composition</h2>
          <div className="mb-2 flex items-center justify-between">
            <span className="text-xs text-chalk-500">Poids</span>
            {weightDelta && <TrendBadge percent={weightDelta.pct} />}
          </div>
          <WeightChart entries={weights} />
          {bodyFatEntries.length >= 2 && (
            <div className="mt-4">
              <span className="mb-2 block text-xs text-chalk-500">% de graisse corporelle</span>
              <WeightChart entries={bodyFatEntries} dataKey="bodyFat" color="#D6362B" unit="%" />
            </div>
          )}
          {weightDelta && strengthDelta != null && (
            <p className="mt-3 rounded-xl border border-ink-700 bg-ink-900 p-3 text-xs leading-relaxed text-chalk-400">
              Sur la période enregistrée : poids {Number(weightDelta.abs) > 0 ? '+' : ''}{weightDelta.abs} kg, force {strengthDelta > 0 ? '+' : ''}{strengthDelta.toFixed(1)}%.
              {' '}Un poids en hausse accompagné d'une force en hausse va plutôt dans le sens d'une prise de muscle — mais
              seule une mesure de composition corporelle (pli cutané, impédancemètre, DEXA) peut le confirmer précisément.
            </p>
          )}
        </div>

        <div><h2 className="mb-2 text-xs uppercase tracking-wider text-chalk-500">Volume hebdomadaire</h2><VolumeChart data={weeklyVolume} /></div>

        <div>
          <h2 className="mb-2 text-xs uppercase tracking-wider text-chalk-500">Charges — progression par exercice</h2>
          <select value={selectedExercise} onChange={(e) => setSelectedExercise(e.target.value)} className="mb-3 w-full">
            {exercises.map((ex: any) => <option key={ex.id} value={ex.id}>{ex.name}</option>)}
          </select>
          {loadProgression.length < 2 ? <EmptyState text="Complète plusieurs séances avec cet exercice pour voir sa courbe." /> : (
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={loadProgression} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                <CartesianGrid stroke="#28282C" vertical={false} />
                <XAxis dataKey="date" tick={{ fill: '#8A8A8E', fontSize: 10 }} axisLine={{ stroke: '#28282C' }} tickLine={false} />
                <YAxis tick={{ fill: '#8A8A8E', fontSize: 10 }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ background: '#1C1C1F', border: '1px solid #28282C', borderRadius: 8, fontSize: 12 }} labelStyle={{ color: '#F5F5F4' }} formatter={(v: number) => [`~${v} kg`, '1RM estimé']} />
                <Line type="monotone" dataKey="est" stroke="#D6362B" strokeWidth={2.5} dot={{ fill: '#D6362B', r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>

        <div><h2 className="mb-2 text-xs uppercase tracking-wider text-chalk-500">Muscles les plus travaillés</h2><MuscleChart data={muscleData} /></div>
      </div>
    </div>
  )
}
