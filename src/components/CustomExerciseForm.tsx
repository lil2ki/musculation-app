import { useState } from 'react'
import BottomSheet from './BottomSheet'
import { Exercise } from '../types'
import { MUSCLE_GROUPS } from '../data/exercises'

export default function CustomExerciseForm({
  open, onClose, onSave,
}: {
  open: boolean
  onClose: () => void
  onSave: (ex: Exercise) => void | Promise<void>
}) {
  const [name, setName] = useState('')
  const [group, setGroup] = useState(MUSCLE_GROUPS[0])
  const [equipment, setEquipment] = useState('')
  const [rest, setRest] = useState('60')
  const [technique, setTechnique] = useState('')
  const [mistakes, setMistakes] = useState('')
  const [tips, setTips] = useState('')
  const [saving, setSaving] = useState(false)

  function reset() {
    setName(''); setGroup(MUSCLE_GROUPS[0]); setEquipment(''); setRest('60'); setTechnique(''); setMistakes(''); setTips('')
  }

  async function save() {
    if (!name.trim()) return
    setSaving(true)
    const ex: Exercise = {
      id: 'custom-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
      name: name.trim(), muscleGroup: group, primaryMuscles: [group], secondaryMuscles: [],
      technique: technique.trim() || 'Technique non renseignée.',
      commonMistakes: mistakes.split('\n').map((s) => s.trim()).filter(Boolean),
      tips: tips.split('\n').map((s) => s.trim()).filter(Boolean),
      rangeOfMotion: '—', breathing: '—', handPosition: '—', footPosition: '—',
      level: 'Personnalisé', equipment: equipment.trim() || 'Non précisé', restSeconds: parseInt(rest) || 60, isCustom: true,
    }
    await onSave(ex)
    setSaving(false)
    reset()
    onClose()
  }

  return (
    <BottomSheet open={open} onClose={onClose} title="Créer un exercice">
      <div className="space-y-4 pb-6">
        <div>
          <label className="mb-1.5 block text-xs uppercase tracking-wider text-neutral-500">Nom *</label>
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Ex. Développé Smith machine" className="w-full rounded-lg border border-neutral-700 bg-neutral-800 px-3 py-2 text-white" />
        </div>
        <div>
          <label className="mb-1.5 block text-xs uppercase tracking-wider text-neutral-500">Groupe musculaire *</label>
          <select value={group} onChange={(e) => setGroup(e.target.value)} className="w-full rounded-lg border border-neutral-700 bg-neutral-800 px-3 py-2 text-white">
            {MUSCLE_GROUPS.map((g) => <option key={g} value={g}>{g}</option>)}
          </select>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1.5 block text-xs uppercase tracking-wider text-neutral-500">Matériel</label>
            <input value={equipment} onChange={(e) => setEquipment(e.target.value)} placeholder="Barre, machine..." className="w-full rounded-lg border border-neutral-700 bg-neutral-800 px-3 py-2 text-white" />
          </div>
          <div>
            <label className="mb-1.5 block text-xs uppercase tracking-wider text-neutral-500">Repos (s)</label>
            <input type="number" value={rest} onChange={(e) => setRest(e.target.value)} className="w-full rounded-lg border border-neutral-700 bg-neutral-800 px-3 py-2 text-white" />
          </div>
        </div>
        <div>
          <label className="mb-1.5 block text-xs uppercase tracking-wider text-neutral-500">Technique</label>
          <textarea value={technique} onChange={(e) => setTechnique(e.target.value)} rows={2} placeholder="Comment exécuter le mouvement..." className="w-full rounded-lg border border-neutral-700 bg-neutral-800 px-3 py-2 text-white" />
        </div>
        <div>
          <label className="mb-1.5 block text-xs uppercase tracking-wider text-neutral-500">Erreurs fréquentes (une par ligne)</label>
          <textarea value={mistakes} onChange={(e) => setMistakes(e.target.value)} rows={2} className="w-full rounded-lg border border-neutral-700 bg-neutral-800 px-3 py-2 text-white" />
        </div>
        <div>
          <label className="mb-1.5 block text-xs uppercase tracking-wider text-neutral-500">Conseils (un par ligne)</label>
          <textarea value={tips} onChange={(e) => setTips(e.target.value)} rows={2} className="w-full rounded-lg border border-neutral-700 bg-neutral-800 px-3 py-2 text-white" />
        </div>
        <p className="text-xs text-neutral-600">Cet exercice sera visible par tout le monde dans la bibliothèque partagée.</p>
        <button onClick={save} disabled={!name.trim() || saving} className="w-full rounded-2xl bg-blue-600 py-3 text-sm font-semibold text-white disabled:opacity-40">
          {saving ? 'Création…' : "Créer l'exercice"}
        </button>
      </div>
    </BottomSheet>
  )
}
