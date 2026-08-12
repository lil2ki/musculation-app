import { TrendingUp, TrendingDown, Minus } from 'lucide-react'

export default function TrendBadge({ percent }: { percent: number | null }) {
  if (percent == null) return null
  const isUp = percent > 1
  const isDown = percent < -1
  const color = isUp ? 'text-emerald-500 bg-emerald-500/10' : isDown ? 'text-red-500 bg-red-500/10' : 'text-neutral-400 bg-neutral-800'
  const Icon = isUp ? TrendingUp : isDown ? TrendingDown : Minus
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold ${color}`}>
      <Icon size={12} /> {percent > 0 ? '+' : ''}{percent.toFixed(1)}%
    </span>
  )
}
