import { ReactNode } from 'react'

export default function StatCard({
  label,
  value,
  unit,
  icon,
  accent = 'default',
}: {
  label: string
  value: string | number
  unit?: string
  icon?: ReactNode
  accent?: 'default' | 'volt' | 'ember'
}) {
  const valueColor =
    accent === 'volt' ? 'text-volt' : accent === 'ember' ? 'text-ember' : 'text-chalk-100'
  return (
    <div className="rounded-xl2 border border-ink-700 bg-ink-900 p-4">
      <div className="flex items-center justify-between">
        <span className="text-xs uppercase tracking-wider text-chalk-500">{label}</span>
        {icon}
      </div>
      <div className="mt-2 flex items-baseline gap-1 font-mono">
        <span className={`text-2xl font-semibold font-tabular ${valueColor}`}>{value}</span>
        {unit && <span className="text-xs text-chalk-500">{unit}</span>}
      </div>
    </div>
  )
}
