import { SetLog } from '../types'
import { Check, Trash2, MessageSquare } from 'lucide-react'
import { useState } from 'react'

export default function SetRow({
  set,
  isPR,
  onChange,
  onRemove,
}: {
  set: SetLog
  isPR?: boolean
  onChange: (patch: Partial<SetLog>) => void
  onRemove: () => void
}) {
  const [showComment, setShowComment] = useState(!!set.comment)

  return (
    <div className={`rounded-xl2 border p-2.5 ${set.done ? 'border-volt/40 bg-volt/5' : 'border-ink-700 bg-ink-900'}`}>
      <div className="flex items-center gap-2">
        <span className="w-5 flex-shrink-0 text-center font-mono text-xs text-chalk-500">{set.setNumber}</span>

        <input
          type="number"
          inputMode="decimal"
          placeholder="kg"
          value={set.weight || ''}
          onChange={(e) => onChange({ weight: parseFloat(e.target.value) || 0 })}
          className="w-16 !px-2 !py-1.5 text-center text-sm"
        />
        <span className="text-chalk-600">×</span>
        <input
          type="number"
          inputMode="numeric"
          placeholder="reps"
          value={set.reps || ''}
          onChange={(e) => onChange({ reps: parseInt(e.target.value) || 0 })}
          className="w-14 !px-2 !py-1.5 text-center text-sm"
        />

        <select
          value={set.rir ?? ''}
          onChange={(e) => onChange({ rir: e.target.value === '' ? null : parseInt(e.target.value) })}
          className="!px-1 !py-1.5 text-xs text-chalk-300"
          title="RIR (répétitions en réserve)"
        >
          <option value="">RIR</option>
          {[0, 1, 2, 3, 4, 5].map((n) => (
            <option key={n} value={n}>
              {n}
            </option>
          ))}
        </select>

        <select
          value={set.rpe ?? ''}
          onChange={(e) => onChange({ rpe: e.target.value === '' ? null : parseInt(e.target.value) })}
          className="!px-1 !py-1.5 text-xs text-chalk-300"
          title="RPE (indice de difficulté perçue)"
        >
          <option value="">RPE</option>
          {[6, 7, 8, 9, 10].map((n) => (
            <option key={n} value={n}>
              {n}
            </option>
          ))}
        </select>

        <button
          onClick={() => setShowComment((s) => !s)}
          className={`flex-shrink-0 rounded-lg p-1.5 ${set.comment ? 'text-volt' : 'text-chalk-600'}`}
          aria-label="Commentaire"
        >
          <MessageSquare size={15} />
        </button>

        <button
          onClick={() => onChange({ done: !set.done })}
          className={`flex-shrink-0 rounded-lg p-1.5 ${set.done ? 'bg-volt text-white' : 'border border-ink-600 text-chalk-500'}`}
          aria-label="Terminé"
        >
          <Check size={15} />
        </button>

        <button onClick={onRemove} className="flex-shrink-0 p-1 text-chalk-600" aria-label="Supprimer">
          <Trash2 size={14} />
        </button>
      </div>

      {isPR && (
        <div className="ml-7 mt-1.5 text-[10px] font-semibold uppercase tracking-wider text-ember">🏆 Nouveau record</div>
      )}

      {showComment && (
        <input
          type="text"
          placeholder="Commentaire (ressenti, douleur, technique...)"
          value={set.comment}
          onChange={(e) => onChange({ comment: e.target.value })}
          className="mt-2 w-full !py-1.5 text-xs"
        />
      )}
    </div>
  )
}
