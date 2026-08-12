import { useState } from 'react'
import { Exercise } from '../types'
import { MUSCLE_GROUPS } from '../data/exercises'
import BodyMap from './BodyMap'
import ExerciseCard from './ExerciseCard'
import EmptyState from './EmptyState'
import { Plus } from 'lucide-react'

export default function LibraryBrowser({
  exercises, onOpenDetail, onCreateCustom, addedIds, videoIds,
}: {
  exercises: Exercise[]
  onOpenDetail: (ex: Exercise) => void
  onCreateCustom?: () => void
  addedIds?: Set<string>
  videoIds?: Set<string>
}) {
  const [view, setView] = useState<'front' | 'back'>('front')
  const [selectedGroup, setSelectedGroup] = useState<string | null>(null)
  const filtered = selectedGroup ? exercises.filter((e) => e.muscleGroup === selectedGroup) : exercises

  return (
    <div>
      <div className="mb-2 flex justify-center gap-2">
        <button onClick={() => setView('front')} className={`rounded-full px-3 py-1.5 text-xs font-semibold ${view === 'front' ? 'bg-blue-600 text-white' : 'bg-neutral-800 text-neutral-400'}`}>Avant</button>
        <button onClick={() => setView('back')} className={`rounded-full px-3 py-1.5 text-xs font-semibold ${view === 'back' ? 'bg-blue-600 text-white' : 'bg-neutral-800 text-neutral-400'}`}>Arrière</button>
      </div>
      <BodyMap view={view} selected={selectedGroup} onSelect={setSelectedGroup} />
      <p className="mb-3 text-center text-xs text-neutral-500">
        {selectedGroup ? `${selectedGroup} sélectionné — touche à nouveau pour tout voir` : 'Touche une zone du corps, ou choisis un groupe ci-dessous'}
      </p>
      <div className="mb-4 flex flex-wrap gap-2">
        <button onClick={() => setSelectedGroup(null)} className={`rounded-full px-3 py-1.5 text-xs font-semibold ${!selectedGroup ? 'bg-blue-600 text-white' : 'bg-neutral-800 text-neutral-300'}`}>Tous</button>
        {MUSCLE_GROUPS.map((g) => (
          <button key={g} onClick={() => setSelectedGroup(g)} className={`rounded-full px-3 py-1.5 text-xs font-semibold ${selectedGroup === g ? 'bg-blue-600 text-white' : 'bg-neutral-800 text-neutral-300'}`}>{g}</button>
        ))}
      </div>
      {onCreateCustom && (
        <button onClick={onCreateCustom} className="mb-3 flex w-full items-center justify-center gap-2 rounded-2xl border border-dashed border-neutral-700 py-3 text-sm font-semibold text-blue-400">
          <Plus size={16} /> Créer un exercice personnalisé
        </button>
      )}
      <div className="space-y-2.5 pb-2">
        {filtered.length === 0 ? <EmptyState text="Aucun exercice dans ce groupe pour l'instant." /> : filtered.map((ex) => (
          <ExerciseCard key={ex.id} exercise={ex} onClick={() => onOpenDetail(ex)} added={addedIds?.has(ex.id)} hasVideo={videoIds?.has(ex.id)} />
        ))}
      </div>
    </div>
  )
}
