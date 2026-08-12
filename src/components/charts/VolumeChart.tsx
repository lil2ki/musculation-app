import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts'
import EmptyState from '../EmptyState'

export default function VolumeChart({ data }: { data: { label: string; volume: number }[] }) {
  if (data.length === 0) return <EmptyState text="Termine des séances pour voir ton volume d'entraînement." />
  return (
    <ResponsiveContainer width="100%" height={200}>
      <BarChart data={data} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
        <CartesianGrid stroke="#28282C" vertical={false} />
        <XAxis dataKey="label" tick={{ fill: '#8A8A8E', fontSize: 10 }} axisLine={{ stroke: '#28282C' }} tickLine={false} />
        <YAxis tick={{ fill: '#8A8A8E', fontSize: 10 }} axisLine={false} tickLine={false} />
        <Tooltip
          contentStyle={{ background: '#1C1C1F', border: '1px solid #28282C', borderRadius: 8, fontSize: 12 }}
          labelStyle={{ color: '#F5F5F4' }}
          formatter={(v: number) => [`${v.toLocaleString('fr-FR')} kg`, 'Volume']}
        />
        <Bar dataKey="volume" fill="#2F6FFF" radius={[4, 4, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  )
}
