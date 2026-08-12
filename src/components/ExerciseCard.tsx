import { Exercise } from '../types'
import { ChevronRight, Clock, Check, Video } from 'lucide-react'

export default function ExerciseCard({
  exercise, sets, repsLabel, onClick, added, hasVideo,
}: {
  exercise: Exercise
  sets?: number
  repsLabel?: string
  onClick: () => void
  added?: boolean
  hasVideo?: boolean
}) {
  return (
    <button onClick={onClick} className="flex w-full items-center gap-3 rounded-2xl border border-neutral-800 bg-neutral-900 p-3.5 text-left active:bg-neutral-800">
      <div className="flex-1">
        <div className="flex items-center gap-1.5">
          <h3 className="font-semibold text-white">{exercise.name}</h3>
          {hasVideo && <Video size={13} className="flex-shrink-0 text-blue-500" />}
        </div>
        <p className="mt-0.5 text-xs text-neutral-500">{exercise.muscleGroup} · {exercise.equipment}</p>
        {sets && (
          <div className="mt-1.5 flex items-center gap-3 font-mono text-xs text-neutral-300">
            <span>{sets} × {repsLabel}</span>
            <span className="flex items-center gap-1 text-neutral-500"><Clock size={11} /> {exercise.restSeconds}s</span>
          </div>
        )}
      </div>
      {added ? <Check size={18} className="flex-shrink-0 text-emerald-500" /> : <ChevronRight size={18} className="flex-shrink-0 text-neutral-500" />}
    </button>
  )
}
