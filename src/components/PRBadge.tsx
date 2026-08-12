import { Trophy } from 'lucide-react'

export default function PRBadge({ label = 'PR' }: { label?: string }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-ember/15 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-ember">
      <Trophy size={11} strokeWidth={2.4} />
      {label}
    </span>
  )
}
