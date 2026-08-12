import { Home, Dumbbell, History, BarChart3, CalendarDays, Activity } from 'lucide-react'

export type Page = 'dashboard' | 'program' | 'cardio' | 'history' | 'stats' | 'calendar'

const ITEMS: { id: Page; label: string; icon: typeof Home }[] = [
  { id: 'dashboard', label: 'Accueil', icon: Home },
  { id: 'program', label: 'Programme', icon: Dumbbell },
  { id: 'cardio', label: 'Footing', icon: Activity },
  { id: 'history', label: 'Historique', icon: History },
  { id: 'stats', label: 'Stats', icon: BarChart3 },
  { id: 'calendar', label: 'Calendrier', icon: CalendarDays },
]

export default function NavBar({ active, onChange }: { active: Page; onChange: (p: Page) => void }) {
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-30 border-t border-ink-700 bg-ink-950/95 backdrop-blur safe-bottom">
      <div className="mx-auto flex max-w-lg items-stretch justify-between px-1">
        {ITEMS.map((item) => {
          const isActive = active === item.id
          const Icon = item.icon
          return (
            <button
              key={item.id}
              onClick={() => onChange(item.id)}
              className="flex flex-1 flex-col items-center gap-1 py-2.5 transition-colors"
              aria-current={isActive ? 'page' : undefined}
            >
              <Icon size={20} strokeWidth={isActive ? 2.4 : 1.8} className={isActive ? 'text-volt' : 'text-chalk-500'} />
              <span className={`text-[9px] font-body ${isActive ? 'text-chalk-100 font-semibold' : 'text-chalk-500'}`}>
                {item.label}
              </span>
            </button>
          )
        })}
      </div>
    </nav>
  )
}
