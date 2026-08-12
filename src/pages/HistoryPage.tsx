import { useState } from 'react'
import TopBar from '../components/TopBar'
import BottomSheet from '../components/BottomSheet'
import EmptyState from '../components/EmptyState'
import { WorkoutSession } from '../types'
import { sessionVolume, sessionSetCount, sessionDurationMinutes, estimate1RM } from '../utils/calc'
import { formatDateLongFr } from '../utils/date'
import { Trash2, Clock, Dumbbell } from 'lucide-react'

export default function HistoryPage({ store }: { store: any }) {
  const { sessions, deleteSession, exMap } = store
  const [selected, setSelected] = useState<WorkoutSession | null>(null)

  async function handleDelete(id: string) {
    if (!window.confirm('Supprimer définitivement cette séance ?')) return
    await deleteSession(id)
    setSelected(null)
  }

  return (
    <div className="pb-24">
      <TopBar title="Historique" subtitle={`${sessions.length} séance${sessions.length !== 1 ? 's' : ''} enregistrée${sessions.length !== 1 ? 's' : ''}`} />
      <div className="space-y-2.5 px-5 pt-4">
        {sessions.length === 0 ? <EmptyState text="Aucune séance enregistrée pour l'instant." /> : sessions.map((s: WorkoutSession) => (
          <button key={s.id} onClick={() => setSelected(s)} className="flex w-full items-center justify-between rounded-xl2 border border-ink-700 bg-ink-900 p-4 text-left">
            <div><div className="font-semibold text-chalk-100">{s.dayName}</div><div className="text-xs text-chalk-500">{formatDateLongFr(s.date)}</div></div>
            <div className="text-right font-mono text-xs text-chalk-300"><div>{sessionVolume(s).toLocaleString('fr-FR')} kg</div><div className="text-chalk-500">{sessionSetCount(s)} séries</div></div>
          </button>
        ))}
      </div>
      <BottomSheet open={!!selected} onClose={() => setSelected(null)} title={selected?.dayName ?? ''}>
        {selected && (
          <div className="space-y-5 pb-4">
            <div className="flex justify-between text-xs text-chalk-500">
              <span>{formatDateLongFr(selected.date)}</span>
              <button onClick={() => handleDelete(selected.id)} className="flex items-center gap-1 text-ember"><Trash2 size={13} /> Supprimer</button>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <MiniStat icon={<Dumbbell size={13} />} label="Volume" value={`${sessionVolume(selected).toLocaleString('fr-FR')} kg`} />
              <MiniStat icon={<Clock size={13} />} label="Durée" value={`${sessionDurationMinutes(selected)} min`} />
              <MiniStat icon={<Dumbbell size={13} />} label="Séries" value={String(sessionSetCount(selected))} />
            </div>
            {Array.from(new Set(selected.sets.map((s) => s.exerciseId))).map((exerciseId) => {
              const ex = exMap[exerciseId]
              const exSets = selected.sets.filter((s) => s.exerciseId === exerciseId)
              return (
                <div key={exerciseId}>
                  <h3 className="mb-1.5 text-sm font-semibold text-chalk-100">{ex?.name ?? exerciseId}</h3>
                  <div className="space-y-1">
                    {exSets.map((set) => (
                      <div key={set.id} className={`flex items-center justify-between rounded-lg px-3 py-1.5 font-mono text-xs ${set.done ? 'bg-ink-800 text-chalk-100' : 'text-chalk-600 line-through'}`}>
                        <span>Série {set.setNumber}</span>
                        <span>{set.weight}kg × {set.reps}{set.rir != null && ` · RIR ${set.rir}`}{set.rpe != null && ` · RPE ${set.rpe}`}</span>
                        {set.done && <span className="text-chalk-500">1RM~{estimate1RM(set.weight, set.reps)}kg</span>}
                      </div>
                    ))}
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </BottomSheet>
    </div>
  )
}

function MiniStat({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="rounded-lg border border-ink-700 bg-ink-900 p-2.5 text-center">
      <div className="flex items-center justify-center gap-1 text-chalk-500">{icon}</div>
      <div className="mt-1 font-mono text-sm font-semibold text-chalk-100">{value}</div>
      <div className="text-[10px] uppercase tracking-wide text-chalk-600">{label}</div>
    </div>
  )
}
