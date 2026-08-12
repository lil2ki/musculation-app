import { getMonthGrid } from '../utils/date'

const DAY_LABELS = ['L', 'M', 'M', 'J', 'V', 'S', 'D']

export default function CalendarGrid({
  year,
  month,
  sessionDates,
  onDayClick,
}: {
  year: number
  month: number
  sessionDates: Set<string>
  onDayClick: (iso: string) => void
}) {
  const grid = getMonthGrid(year, month)
  const todayIso = new Date().toISOString().slice(0, 10)

  return (
    <div>
      <div className="mb-2 grid grid-cols-7 gap-1 text-center text-[10px] uppercase tracking-wider text-chalk-500">
        {DAY_LABELS.map((d, i) => (
          <span key={i}>{d}</span>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-1">
        {grid.map((date, i) => {
          if (!date) return <div key={i} />
          const iso = date.toISOString().slice(0, 10)
          const hasSession = sessionDates.has(iso)
          const isToday = iso === todayIso
          return (
            <button
              key={i}
              onClick={() => onDayClick(iso)}
              className={`relative flex aspect-square flex-col items-center justify-center rounded-lg text-sm transition-colors ${
                isToday ? 'border border-volt text-chalk-100' : 'text-chalk-300'
              } ${hasSession ? 'bg-ink-800' : ''}`}
            >
              {date.getDate()}
              {hasSession && <span className="absolute bottom-1 h-1 w-1 rounded-full bg-volt" />}
            </button>
          )
        })}
      </div>
    </div>
  )
}
