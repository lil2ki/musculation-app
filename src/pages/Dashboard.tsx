import { useMemo, useState } from 'react'
import TopBar from '../components/TopBar'
import StatCard from '../components/StatCard'
import ProgressRing from '../components/ProgressRing'
import BottomSheet from '../components/BottomSheet'
import HelpSheet from '../components/HelpSheet'
import WeightChart from '../components/charts/WeightChart'
import EmptyState from '../components/EmptyState'
import { GOAL_END_DATE } from '../data/program'
import { sessionVolume } from '../utils/calc'
import { formatDateLongFr, isSameWeek, startOfWeek, todayISO } from '../utils/date'
import { Settings, Flame, Calendar as CalendarIcon, TrendingUp, Trophy, ChevronRight, HelpCircle, LogOut } from 'lucide-react'
import { Page } from '../components/NavBar'

export default function Dashboard({ store, onStartDay, onGoToPage }: { store: any; onStartDay: (dayId: string) => void; onGoToPage: (page: Page) => void }) {
  const { sessions, weights, prs, settings, program, exMap, addBodyEntry, setGoalWeight, signOut } = store
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [helpOpen, setHelpOpen] = useState(false)
  const [newWeight, setNewWeight] = useState('')
  const [newBodyFat, setNewBodyFat] = useState('')
  const [newGoal, setNewGoal] = useState(settings.goalWeight ? String(settings.goalWeight) : '')

  const currentWeight = weights.length ? weights[weights.length - 1].weight : null
  const startWeight = settings.startWeight ?? (weights[0]?.weight ?? null)
  const progressPercent = useMemo(() => {
    if (startWeight == null || settings.goalWeight == null || currentWeight == null) return null
    if (settings.goalWeight === startWeight) return 100
    return Math.max(0, Math.min(100, ((currentWeight - startWeight) / (settings.goalWeight - startWeight)) * 100))
  }, [startWeight, settings.goalWeight, currentWeight])

  const lastSession = sessions[0] ?? null
  const nextDay = useMemo(() => {
    const order = program.filter((d: any) => d.items.length > 0).map((d: any) => d.id)
    if (order.length === 0) return null
    if (!lastSession) return program.find((d: any) => d.id === order[0])
    const idx = order.indexOf(lastSession.dayId)
    return program.find((d: any) => d.id === order[(idx + 1) % order.length]) ?? program.find((d: any) => d.id === order[0])
  }, [lastSession, program])

  const weekGroupCounts = useMemo(() => {
    const counts: Record<string, number> = {}
    const today = todayISO()
    sessions.forEach((s: any) => {
      if (!isSameWeek(s.date, today)) return
      s.sets.filter((x: any) => x.done).forEach((x: any) => {
        const ex = exMap[x.exerciseId]
        if (ex) counts[ex.muscleGroup] = (counts[ex.muscleGroup] || 0) + 1
      })
    })
    return Object.entries(counts).sort((a, b) => (b[1] as number) - (a[1] as number)).slice(0, 4)
  }, [sessions, exMap])

  const topPRs = useMemo(
    () => [...prs].sort((a: any, b: any) => b.estimated1RM - a.estimated1RM).slice(0, 4).map((pr: any) => ({ ...pr, name: exMap[pr.exerciseId]?.name ?? pr.exerciseId })),
    [prs, exMap]
  )

  const weekStrip = useMemo(() => {
    const start = startOfWeek(new Date())
    const setDates = new Set(sessions.filter((s: any) => isSameWeek(s.date, todayISO())).map((s: any) => s.date))
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(start); d.setDate(start.getDate() + i)
      const iso = d.toISOString().slice(0, 10)
      return { iso, label: 'LMMJVSD'[i], done: setDates.has(iso), isToday: iso === todayISO() }
    })
  }, [sessions])

  return (
    <div className="pb-24">
      <TopBar title="Iron Log" subtitle={formatDateLongFr(todayISO())} right={
        <div className="flex gap-2">
          <button onClick={() => setHelpOpen(true)} className="rounded-full border border-ink-700 p-2 text-chalk-300"><HelpCircle size={18} /></button>
          <button onClick={() => setSettingsOpen(true)} className="rounded-full border border-ink-700 p-2 text-chalk-300"><Settings size={18} /></button>
        </div>
      } />

      <div className="space-y-5 px-5 pt-5">
        <div className="flex items-center gap-5 rounded-xl2 border border-ink-700 bg-ink-900 p-5">
          <ProgressRing percent={progressPercent ?? 0} size={96} strokeWidth={9}>
            <div className="font-mono text-xl font-semibold text-chalk-100">{progressPercent != null ? `${Math.round(progressPercent)}%` : '—'}</div>
          </ProgressRing>
          <div className="flex-1 space-y-1.5">
            <div className="flex justify-between text-sm"><span className="text-chalk-500">Poids actuel</span><span className="font-mono font-semibold text-chalk-100">{currentWeight != null ? `${currentWeight} kg` : '—'}</span></div>
            <div className="flex justify-between text-sm"><span className="text-chalk-500">Objectif</span><span className="font-mono font-semibold text-volt">{settings.goalWeight != null ? `${settings.goalWeight} kg` : 'à définir'}</span></div>
            <div className="flex justify-between text-sm"><span className="text-chalk-500">Échéance</span><span className="font-mono text-xs text-chalk-300">{formatDateLongFr(GOAL_END_DATE)}</span></div>
          </div>
        </div>

        <button onClick={() => onGoToPage('calendar')} className="flex w-full items-center justify-between rounded-xl2 border border-ink-700 bg-ink-900 p-4">
          <div className="flex items-center gap-1.5">
            <CalendarIcon size={16} className="mr-1 text-chalk-500" />
            {weekStrip.map((d) => (
              <div key={d.iso} className="flex flex-col items-center gap-1">
                <span className="text-[9px] text-chalk-600">{d.label}</span>
                <span className={`flex h-6 w-6 items-center justify-center rounded-full text-[10px] ${d.done ? 'bg-volt text-white' : d.isToday ? 'border border-volt text-chalk-100' : 'bg-ink-800 text-chalk-500'}`}>{d.done ? '✓' : ''}</span>
              </div>
            ))}
          </div>
          <ChevronRight size={16} className="text-chalk-500" />
        </button>

        <div className="grid grid-cols-2 gap-3">
          <button onClick={() => nextDay && onStartDay(nextDay.id)} disabled={!nextDay} className="rounded-xl2 border border-volt/40 bg-volt/10 p-4 text-left disabled:opacity-40">
            <div className="text-xs uppercase tracking-wider text-volt">Prochaine séance</div>
            <div className="mt-1 font-display text-2xl text-chalk-100">{nextDay ? nextDay.name : '—'}</div>
            <div className="text-xs text-chalk-500">{nextDay ? nextDay.focus : 'Ajoute un jour dans Programme'}</div>
          </button>
          <div className="rounded-xl2 border border-ink-700 bg-ink-900 p-4">
            <div className="text-xs uppercase tracking-wider text-chalk-500">Dernière séance</div>
            {lastSession ? (
              <>
                <div className="mt-1 font-display text-2xl text-chalk-100">{lastSession.dayName}</div>
                <div className="text-xs text-chalk-500 font-mono">{sessionVolume(lastSession).toLocaleString('fr-FR')} kg de volume</div>
              </>
            ) : <div className="mt-1 text-sm text-chalk-500">Aucune séance encore</div>}
          </div>
        </div>

        <div>
          <h2 className="mb-2 text-xs uppercase tracking-wider text-chalk-500">Groupes musculaires travaillés cette semaine</h2>
          {weekGroupCounts.length === 0 ? <EmptyState text="Aucune série terminée cette semaine." /> : (
            <div className="grid grid-cols-2 gap-3">
              {weekGroupCounts.map(([group, count]) => (
                <StatCard key={group} label={group} value={count as number} unit="séries" icon={<Flame size={14} className="text-chalk-600" />} />
              ))}
            </div>
          )}
        </div>

        <div>
          <div className="mb-2 flex items-center justify-between"><h2 className="text-xs uppercase tracking-wider text-chalk-500">Progression du poids</h2><TrendingUp size={14} className="text-chalk-600" /></div>
          <WeightChart entries={weights.slice(-14)} />
        </div>

        <div>
          <h2 className="mb-2 text-xs uppercase tracking-wider text-chalk-500">Records personnels</h2>
          {topPRs.length === 0 ? <EmptyState text="Termine des séries pour établir tes premiers records." /> : (
            <div className="space-y-2">
              {topPRs.map((pr: any) => (
                <div key={pr.exerciseId} className="flex items-center justify-between rounded-xl2 border border-ink-700 bg-ink-900 p-3">
                  <div className="flex items-center gap-2.5"><Trophy size={16} className="text-ember" /><span className="text-sm text-chalk-100">{pr.name}</span></div>
                  <span className="font-mono text-sm text-chalk-300">{pr.weight}kg × {pr.reps}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <BottomSheet open={settingsOpen} onClose={() => setSettingsOpen(false)} title="Réglages">
        <div className="space-y-5 pb-4">
          <div>
            <label className="mb-1.5 block text-xs uppercase tracking-wider text-chalk-500">Ajouter une mesure du jour</label>
            <div className="flex gap-2">
              <input type="number" inputMode="decimal" placeholder="Poids (kg)" value={newWeight} onChange={(e) => setNewWeight(e.target.value)} className="flex-1" />
              <input type="number" inputMode="decimal" placeholder="% graisse (option.)" value={newBodyFat} onChange={(e) => setNewBodyFat(e.target.value)} className="flex-1" />
            </div>
            <button onClick={() => { const v = parseFloat(newWeight); if (v) { addBodyEntry(v, newBodyFat ? parseFloat(newBodyFat) : null); setNewWeight(''); setNewBodyFat('') } }}
              className="mt-2 w-full rounded-lg bg-volt px-4 py-2 text-sm font-semibold text-white">Ajouter</button>
          </div>
          <div>
            <label className="mb-1.5 block text-xs uppercase tracking-wider text-chalk-500">Poids objectif</label>
            <div className="flex gap-2">
              <input type="number" inputMode="decimal" placeholder="Poids en kg" value={newGoal} onChange={(e) => setNewGoal(e.target.value)} className="flex-1" />
              <button onClick={() => setGoalWeight(parseFloat(newGoal) || null)} className="rounded-lg bg-ink-700 px-4 py-2 text-sm font-semibold text-chalk-100">Enregistrer</button>
            </div>
          </div>
          <button onClick={signOut} className="flex w-full items-center justify-center gap-2 rounded-lg border border-red-900 py-2.5 text-sm font-semibold text-red-500">
            <LogOut size={15} /> Se déconnecter
          </button>
        </div>
      </BottomSheet>
      <HelpSheet open={helpOpen} onClose={() => setHelpOpen(false)} />
    </div>
  )
}
