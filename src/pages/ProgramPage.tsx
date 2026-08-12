import { useEffect, useState } from 'react'
import TopBar from '../components/TopBar'
import ExerciseCard from '../components/ExerciseCard'
import ExerciseDetailSheet from '../components/ExerciseDetailSheet'
import BottomSheet from '../components/BottomSheet'
import LibraryBrowser from '../components/LibraryBrowser'
import CustomExerciseForm from '../components/CustomExerciseForm'
import EmptyState from '../components/EmptyState'
import { Exercise, ProgramDay } from '../types'
import { getAllVideoExerciseIds } from '../lib/db'
import { Play, Moon, Pencil, ChevronUp, ChevronDown, Trash2, Plus, ListChecks, Library } from 'lucide-react'

export default function ProgramPage({ store, onStartDay }: { store: any; onStartDay: (dayId: string) => void }) {
  const { program, setProgram, exercises, exMap, addCustomExercise } = store
  const [tab, setTab] = useState<'mine' | 'library'>('mine')
  const [activeDayId, setActiveDayId] = useState<string | null>(program[0]?.id ?? null)
  const [editing, setEditing] = useState(false)
  const [detail, setDetail] = useState<Exercise | null>(null)
  const [pickerDayId, setPickerDayId] = useState<string | null>(null)
  const [customFormOpen, setCustomFormOpen] = useState(false)
  const [videoIds, setVideoIds] = useState<Set<string>>(new Set())

  useEffect(() => { getAllVideoExerciseIds().then(setVideoIds) }, [detail])

  const activeDay: ProgramDay | undefined = program.find((d: ProgramDay) => d.id === activeDayId) ?? program[0]

  function updateDay(dayId: string, patch: Partial<ProgramDay>) {
    setProgram(program.map((d: ProgramDay) => (d.id === dayId ? { ...d, ...patch } : d)))
  }
  function removeDay(dayId: string) {
    if (!window.confirm('Supprimer ce jour du programme ?')) return
    const next = program.filter((d: ProgramDay) => d.id !== dayId)
    setProgram(next)
    if (activeDayId === dayId) setActiveDayId(next[0]?.id ?? null)
  }
  function addDay() {
    const newDay: ProgramDay = { id: crypto.randomUUID(), name: `Jour ${program.length + 1}`, focus: 'À définir', items: [] }
    setProgram([...program, newDay])
    setActiveDayId(newDay.id)
    setEditing(true)
  }
  function moveDay(dayId: string, dir: number) {
    const idx = program.findIndex((d: ProgramDay) => d.id === dayId)
    const target = idx + dir
    if (target < 0 || target >= program.length) return
    const next = [...program]
    ;[next[idx], next[target]] = [next[target], next[idx]]
    setProgram(next)
  }
  function updateItem(dayId: string, idx: number, patch: Partial<{ sets: number; repsLabel: string }>) {
    setProgram(program.map((d: ProgramDay) => (d.id !== dayId ? d : { ...d, items: d.items.map((it, i) => (i === idx ? { ...it, ...patch } : it)) })))
  }
  function removeItem(dayId: string, idx: number) {
    setProgram(program.map((d: ProgramDay) => (d.id !== dayId ? d : { ...d, items: d.items.filter((_, i) => i !== idx) })))
  }
  function addItemToDay(dayId: string, exercise: Exercise) {
    setProgram(program.map((d: ProgramDay) => (d.id !== dayId ? d : { ...d, items: [...d.items, { exerciseId: exercise.id, sets: 3, repsLabel: '10-12' }] })))
  }

  const pickerDay: ProgramDay | undefined = program.find((d: ProgramDay) => d.id === pickerDayId)
  const addedIds = pickerDay ? new Set(pickerDay.items.map((it) => it.exerciseId)) : undefined

  return (
    <div className="pb-24">
      <TopBar title="Programme" subtitle="Personnalise tes jours d'entraînement" />
      <div className="flex gap-2 px-5 pt-4">
        <button onClick={() => setTab('mine')} className={`flex flex-1 items-center justify-center gap-1.5 rounded-full py-2 text-sm font-semibold ${tab === 'mine' ? 'bg-volt text-white' : 'bg-ink-800 text-chalk-400'}`}>
          <ListChecks size={15} /> Mon programme
        </button>
        <button onClick={() => setTab('library')} className={`flex flex-1 items-center justify-center gap-1.5 rounded-full py-2 text-sm font-semibold ${tab === 'library' ? 'bg-volt text-white' : 'bg-ink-800 text-chalk-400'}`}>
          <Library size={15} /> Bibliothèque
        </button>
      </div>

      {tab === 'mine' ? (
        <div className="px-5 pt-4">
          <div className="mb-3 flex items-center justify-between">
            <div className="flex flex-1 gap-2 overflow-x-auto" style={{ scrollbarWidth: 'none' }}>
              {program.map((day: ProgramDay) => (
                <button key={day.id} onClick={() => setActiveDayId(day.id)} className={`flex-shrink-0 rounded-full px-4 py-2 text-sm font-semibold ${activeDayId === day.id ? 'bg-volt text-white' : 'bg-ink-800 text-chalk-300'}`}>{day.name}</button>
              ))}
            </div>
            <button onClick={() => setEditing((e) => !e)} className={`ml-2 flex flex-shrink-0 items-center gap-1 rounded-full px-3 py-2 text-xs font-semibold ${editing ? 'bg-volt text-white' : 'border border-ink-700 text-chalk-300'}`}>
              <Pencil size={13} /> {editing ? 'Terminer' : 'Éditer'}
            </button>
          </div>

          {activeDay ? (
            <div>
              <div className="mb-4 flex items-center justify-between gap-3">
                {editing ? (
                  <div className="flex-1 space-y-1.5">
                    <input value={activeDay.name} onChange={(e) => updateDay(activeDay.id, { name: e.target.value })} className="w-full rounded-lg border border-ink-700 bg-ink-800 px-3 py-1.5 text-lg font-bold text-chalk-100" />
                    <input value={activeDay.focus} onChange={(e) => updateDay(activeDay.id, { focus: e.target.value })} placeholder="Focus (ex. Pectoraux)" className="w-full rounded-lg border border-ink-700 bg-ink-800 px-3 py-1.5 text-xs text-chalk-300" />
                  </div>
                ) : (
                  <div><h2 className="font-display text-2xl text-chalk-100">{activeDay.name}</h2><p className="text-sm text-chalk-500">{activeDay.focus}</p></div>
                )}
                {!editing && activeDay.items.length > 0 && (
                  <button onClick={() => onStartDay(activeDay.id)} className="flex flex-shrink-0 items-center gap-1.5 rounded-xl2 bg-volt px-4 py-2.5 text-sm font-semibold text-white"><Play size={15} fill="white" /> Démarrer</button>
                )}
              </div>

              {editing && (
                <div className="mb-4 flex items-center gap-2">
                  <button onClick={() => moveDay(activeDay.id, -1)} className="rounded-full border border-ink-700 p-2 text-chalk-300"><ChevronUp size={15} /></button>
                  <button onClick={() => moveDay(activeDay.id, 1)} className="rounded-full border border-ink-700 p-2 text-chalk-300"><ChevronDown size={15} /></button>
                  <span className="text-xs text-chalk-500">Réordonner ce jour</span>
                  <button onClick={() => removeDay(activeDay.id)} className="ml-auto flex items-center gap-1 rounded-full border border-red-900 px-3 py-1.5 text-xs font-semibold text-red-500"><Trash2 size={13} /> Supprimer</button>
                </div>
              )}

              {activeDay.items.length === 0 && !editing ? (
                <div className="flex flex-col items-center gap-3 rounded-xl2 border border-dashed border-ink-700 py-12 text-center">
                  <Moon size={28} className="text-chalk-600" />
                  <p className="max-w-xs text-sm text-chalk-500">Jour de repos, ou vide pour l'instant. Touche « Éditer » pour y ajouter des exercices.</p>
                </div>
              ) : (
                <div className="space-y-2.5">
                  {activeDay.items.map((it, idx) => {
                    const ex = exMap[it.exerciseId]
                    if (!ex) return null
                    return editing ? (
                      <div key={idx} className="rounded-xl2 border border-ink-700 bg-ink-900 p-3">
                        <div className="mb-2 flex items-center justify-between">
                          <span className="text-sm font-semibold text-chalk-100">{ex.name}</span>
                          <button onClick={() => removeItem(activeDay.id, idx)} className="text-chalk-500"><Trash2 size={14} /></button>
                        </div>
                        <div className="flex items-center gap-2">
                          <input type="number" value={it.sets} onChange={(e) => updateItem(activeDay.id, idx, { sets: parseInt(e.target.value) || 1 })} className="w-16 !py-1.5 text-center text-sm" />
                          <span className="text-chalk-600">séries ×</span>
                          <input value={it.repsLabel} onChange={(e) => updateItem(activeDay.id, idx, { repsLabel: e.target.value })} className="w-20 !py-1.5 text-center text-sm" />
                          <span className="text-chalk-600">reps</span>
                        </div>
                      </div>
                    ) : (
                      <ExerciseCard key={idx} exercise={ex} sets={it.sets} repsLabel={it.repsLabel} hasVideo={videoIds.has(ex.id)} onClick={() => setDetail(ex)} />
                    )
                  })}
                  {editing && (
                    <button onClick={() => setPickerDayId(activeDay.id)} className="flex w-full items-center justify-center gap-1.5 rounded-xl2 border border-dashed border-ink-700 py-3 text-sm font-semibold text-volt">
                      <Plus size={15} /> Ajouter un exercice
                    </button>
                  )}
                </div>
              )}
            </div>
          ) : (
            <EmptyState text="Aucun jour dans ton programme." />
          )}

          {editing && (
            <button onClick={addDay} className="mt-5 flex w-full items-center justify-center gap-1.5 rounded-xl2 border border-ink-700 py-3 text-sm font-semibold text-chalk-100">
              <Plus size={15} /> Ajouter un jour
            </button>
          )}
        </div>
      ) : (
        <div className="px-5 pt-4">
          <LibraryBrowser exercises={exercises} onOpenDetail={setDetail} onCreateCustom={() => setCustomFormOpen(true)} videoIds={videoIds} />
        </div>
      )}

      <ExerciseDetailSheet exercise={detail} open={!!detail} onClose={() => setDetail(null)} />
      <BottomSheet open={!!pickerDayId} onClose={() => setPickerDayId(null)} title={`Ajouter à « ${pickerDay?.name ?? ''} »`}>
        <LibraryBrowser exercises={exercises} addedIds={addedIds} videoIds={videoIds}
          onOpenDetail={(ex) => { if (pickerDayId) addItemToDay(pickerDayId, ex) }} onCreateCustom={() => setCustomFormOpen(true)} />
        <button onClick={() => setPickerDayId(null)} className="mt-2 w-full rounded-xl2 bg-volt py-3 text-sm font-semibold text-white">Terminé</button>
      </BottomSheet>
      <CustomExerciseForm open={customFormOpen} onClose={() => setCustomFormOpen(false)} onSave={addCustomExercise} />
    </div>
  )
}
