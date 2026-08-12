import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Cell } from 'recharts'
import EmptyState from '../EmptyState'

const COLORS = ['#2F6FFF', '#D6362B', '#8A8A8E', '#5B8CFF', '#B24A3F', '#3A3A40']

export default function MuscleChart({ data }: { data: { muscle: string; sets: number }[] }) {
  if (data.length === 0) return <EmptyState text="Termine des séances pour voir la répartition par muscle." />
  const top = data.slice(0, 8)
  return (
    <ResponsiveContainer width="100%" height={Math.max(180, top.length * 32)}>
      <BarChart data={top} layout="vertical" margin={{ top: 0, right: 16, left: 0, bottom: 0 }}>
        <CartesianGrid stroke="#28282C" horizontal={false} />
        <XAxis type="number" tick={{ fill: '#8A8A8E', fontSize: 10 }} axisLine={false} tickLine={false} />
        <YAxis dataKey="muscle" type="category" width={110} tick={{ fill: '#C7C7CA', fontSize: 11 }} axisLine={false} tickLine={false} />
        <Tooltip contentStyle={{ background: '#1C1C1F', border: '1px solid #28282C', borderRadius: 8, fontSize: 12 }} labelStyle={{ color: '#F5F5F4' }} />
        <Bar dataKey="sets" radius={[0, 4, 4, 0]}>
          {top.map((_, i) => (
            <Cell key={i} fill={COLORS[i % COLORS.length]} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  )
}
