import { useMemo, useState } from 'react'
import TopBar from '../components/TopBar'
import CalendarGrid from '../components/CalendarGrid'
import BottomSheet from '../components/BottomSheet'
import { WorkoutSession } from '../types'
import { sessionVolume, sessionSetCount } from '../utils/calc'
import { formatDateLongFr } from '../utils/date'
import { ChevronLeft, ChevronRight } from 'lucide-react'

const MONTH_NAMES = ['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre']

export default function CalendarPage({ store }: { store: any }) {
  const { sessions } = store
  const [cursor, setCursor] = useState(() => { const d = new Date(); return { year: d.getFullYear(), month: d.getMonth() } })
  const [selectedDay, setSelectedDay] = useState<string | null>(null)

  const sessionDates = useMemo<Set<string>>(() => new Set(sessions.map((s: WorkoutSession) => s.date)), [sessions])
  const daySessions = useMemo(() => sessions.filter((s: WorkoutSession) => s.date === selectedDay), [sessions, selectedDay])

  function changeMonth(delta: number) {
    setCursor((prev) => {
      let month = prev.month + delta, year = prev.year
      if (month < 0) { month = 11; year -= 1 } else if (month > 11) { month = 0; year += 1 }
      return { year, month }
    })
  }

  return (
    <div className="pb-24">
      <TopBar title="Calendrier" subtitle="Toutes tes séances" />
      <div className="px-5 pt-4">
        <div className="mb-4 flex items-center justify-between">
          <button onClick={() => changeMonth(-1)} className="rounded-full border border-ink-700 p-2 text-chalk-300"><ChevronLeft size={18} /></button>
          <h2 className="font-display text-2xl text-chalk-100">{MONTH_NAMES[cursor.month]} {cursor.year}</h2>
          <button onClick={() => changeMonth(1)} className="rounded-full border border-ink-700 p-2 text-chalk-300"><ChevronRight size={18} /></button>
        </div>
        <CalendarGrid year={cursor.year} month={cursor.month} sessionDates={sessionDates} onDayClick={setSelectedDay} />
      </div>
      <BottomSheet open={!!selectedDay} onClose={() => setSelectedDay(null)} title={selectedDay ? formatDateLongFr(selectedDay) : ''}>
        {daySessions.length === 0 ? (
          <p className="pb-6 text-center text-sm text-chalk-500">Aucune séance ce jour-là.</p>
        ) : (
          <div className="space-y-2 pb-4">
            {daySessions.map((s: WorkoutSession) => (
              <div key={s.id} className="rounded-xl2 border border-ink-700 bg-ink-900 p-3.5">
                <div className="font-semibold text-chalk-100">{s.dayName}</div>
                <div className="mt-1 font-mono text-xs text-chalk-500">{sessionVolume(s).toLocaleString('fr-FR')} kg · {sessionSetCount(s)} séries</div>
              </div>
            ))}
          </div>
        )}
      </BottomSheet>
    </div>
  )
}
