import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts'
import { BodyWeightEntry } from '../../types'
import { formatDateFr } from '../../utils/date'
import EmptyState from '../EmptyState'

export default function WeightChart({
  entries, dataKey = 'weight', color = '#2F6FFF', unit = 'kg',
}: {
  entries: BodyWeightEntry[]
  dataKey?: 'weight' | 'bodyFat'
  color?: string
  unit?: string
}) {
  const data = entries.filter((e) => e[dataKey] != null).map((e) => ({ date: formatDateFr(e.date), value: e[dataKey] as number }))
  if (data.length < 2) {
    return <EmptyState text={`Ajoute au moins 2 mesures pour voir la courbe (${unit}).`} />
  }
  return (
    <ResponsiveContainer width="100%" height={200}>
      <LineChart data={data} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
        <CartesianGrid stroke="#28282C" vertical={false} />
        <XAxis dataKey="date" tick={{ fill: '#8A8A8E', fontSize: 10 }} axisLine={{ stroke: '#28282C' }} tickLine={false} />
        <YAxis tick={{ fill: '#8A8A8E', fontSize: 10 }} axisLine={false} tickLine={false} domain={['dataMin - 1', 'dataMax + 1']} />
        <Tooltip contentStyle={{ background: '#1C1C1F', border: '1px solid #28282C', borderRadius: 8, fontSize: 12 }} labelStyle={{ color: '#F5F5F4' }}
          formatter={(v: number) => [`${v} ${unit}`, '']} />
        <Line type="monotone" dataKey="value" stroke={color} strokeWidth={2.5} dot={{ fill: color, r: 3 }} />
      </LineChart>
    </ResponsiveContainer>
  )
}
