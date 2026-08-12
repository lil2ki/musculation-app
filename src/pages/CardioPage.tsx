import { useMemo, useState } from 'react'
import TopBar from '../components/TopBar'
import StatCard from '../components/StatCard'
import EmptyState from '../components/EmptyState'
import StopwatchTimerCard from '../components/StopwatchTimerCard'
import { CardioSession } from '../types'
import { estimateCardioCalories, paceLabel } from '../utils/calc'
import { formatDateLongFr, isSameWeek, todayISO } from '../utils/date'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts'
import { Footprints, MapPin, Clock, Flame, Trash2 } from 'lucide-react'

export default function CardioPage({ store }: { store: any }) {
  const { cardioSessions, weights, addCardioSession, deleteCardioSession } = store
  const [type, setType] = useState<'course' | 'marche'>('course')
  const [distance, setDistance] = useState('')
  const [duration, setDuration] = useState('')

  const bodyWeight = weights.length ? weights[weights.length - 1].weight : 70
  const distanceNum = parseFloat(distance) || 0
  const durationNum = parseFloat(duration) || 0
  const previewCalories = distanceNum > 0 && durationNum > 0 ? estimateCardioCalories(type, distanceNum, durationNum, bodyWeight) : 0

  async function handleLog() {
    if (distanceNum <= 0 || durationNum <= 0) return
    const session: CardioSession = {
      id: crypto.randomUUID(), type, date: todayISO(), distanceKm: distanceNum, durationMinutes: durationNum,
      calories: estimateCardioCalories(type, distanceNum, durationNum, bodyWeight),
    }
    await addCardioSession(session)
    setDistance('')
    setDuration('')
  }

  const weekTotal = useMemo(() => {
    const today = todayISO()
    return cardioSessions.filter((s: CardioSession) => isSameWeek(s.date, today)).reduce((sum: number, s: CardioSession) => sum + s.distanceKm, 0)
  }, [cardioSessions])

  const totalCalories = useMemo(() => cardioSessions.reduce((sum: number, s: CardioSession) => sum + s.calories, 0), [cardioSessions])

  const weeklyChart = useMemo(() => {
    const buckets: Record<string, number> = {}
    cardioSessions.forEach((s: CardioSession) => {
      buckets[s.date] = (buckets[s.date] || 0) + s.distanceKm
    })
    return Object.entries(buckets).sort(([a], [b]) => (a < b ? -1 : 1)).slice(-10).map(([date, km]) => ({ label: formatDateLongFr(date).slice(0, 6), km: Math.round((km as number) * 100) / 100 }))
  }, [cardioSessions])

  return (
    <div className="pb-24">
      <TopBar title="Footing" subtitle="Course & marche" />
      <div className="space-y-6 px-5 pt-4">
        <div className="rounded-xl2 border border-ink-700 bg-ink-900 p-4">
          <div className="mb-3 flex gap-2 rounded-full bg-ink-800 p-1">
            <button onClick={() => setType('course')} className={`flex flex-1 items-center justify-center gap-1.5 rounded-full py-2 text-sm font-semibold ${type === 'course' ? 'bg-volt text-white' : 'text-chalk-400'}`}>
              <Footprints size={15} /> Course
            </button>
            <button onClick={() => setType('marche')} className={`flex flex-1 items-center justify-center gap-1.5 rounded-full py-2 text-sm font-semibold ${type === 'marche' ? 'bg-volt text-white' : 'text-chalk-400'}`}>
              <MapPin size={15} /> Marche
            </button>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs uppercase tracking-wider text-chalk-500">Distance (km)</label>
              <input type="number" inputMode="decimal" placeholder="5.0" value={distance} onChange={(e) => setDistance(e.target.value)} className="w-full" />
            </div>
            <div>
              <label className="mb-1 block text-xs uppercase tracking-wider text-chalk-500">Durée (min)</label>
              <input type="number" inputMode="decimal" placeholder="30" value={duration} onChange={(e) => setDuration(e.target.value)} className="w-full" />
            </div>
          </div>
          {distanceNum > 0 && durationNum > 0 && (
            <div className="mt-3 flex justify-between rounded-lg bg-ink-800 px-3 py-2 font-mono text-xs text-chalk-300">
              <span>Allure : {paceLabel(distanceNum, durationNum)}</span>
              <span>~{previewCalories} kcal</span>
            </div>
          )}
          <button onClick={handleLog} disabled={distanceNum <= 0 || durationNum <= 0} className="mt-3 w-full rounded-xl2 bg-volt py-3 text-sm font-semibold text-white disabled:opacity-40">
            Enregistrer la séance
          </button>
        </div>

        <StopwatchTimerCard />

        <div className="grid grid-cols-3 gap-3">
          <StatCard label="Cette semaine" value={weekTotal.toFixed(1)} unit="km" icon={<MapPin size={14} className="text-chalk-600" />} />
          <StatCard label="Séances" value={cardioSessions.length} icon={<Clock size={14} className="text-chalk-600" />} />
          <StatCard label="Calories" value={totalCalories.toLocaleString('fr-FR')} unit="kcal" icon={<Flame size={14} className="text-chalk-600" />} />
        </div>

        {weeklyChart.length >= 2 && (
          <div>
            <h2 className="mb-2 text-xs uppercase tracking-wider text-chalk-500">Distance par séance (récent)</h2>
            <ResponsiveContainer width="100%" height={180}>
              <BarChart data={weeklyChart} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                <CartesianGrid stroke="#28282C" vertical={false} />
                <XAxis dataKey="label" tick={{ fill: '#8A8A8E', fontSize: 10 }} axisLine={{ stroke: '#28282C' }} tickLine={false} />
                <YAxis tick={{ fill: '#8A8A8E', fontSize: 10 }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ background: '#1C1C1F', border: '1px solid #28282C', borderRadius: 8, fontSize: 12 }} labelStyle={{ color: '#F5F5F4' }} formatter={(v: number) => [`${v} km`, 'Distance']} />
                <Bar dataKey="km" fill="#2F6FFF" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}

        <div>
          <h2 className="mb-2 text-xs uppercase tracking-wider text-chalk-500">Historique</h2>
          {cardioSessions.length === 0 ? <EmptyState text="Aucune sortie enregistrée pour l'instant." /> : (
            <div className="space-y-2">
              {cardioSessions.map((s: CardioSession) => (
                <div key={s.id} className="flex items-center justify-between rounded-xl2 border border-ink-700 bg-ink-900 p-3.5">
                  <div>
                    <div className="flex items-center gap-1.5 font-semibold text-chalk-100">
                      {s.type === 'course' ? <Footprints size={14} className="text-volt" /> : <MapPin size={14} className="text-volt" />}
                      {s.type === 'course' ? 'Course' : 'Marche'}
                    </div>
                    <div className="text-xs text-chalk-500">{formatDateLongFr(s.date)}</div>
                  </div>
                  <div className="text-right font-mono text-xs text-chalk-300">
                    <div>{s.distanceKm} km · {s.durationMinutes} min</div>
                    <div className="text-chalk-500">{paceLabel(s.distanceKm, s.durationMinutes)} · {s.calories} kcal</div>
                  </div>
                  <button onClick={() => deleteCardioSession(s.id)} className="ml-3 text-chalk-600"><Trash2 size={14} /></button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
