interface RegionProps {
  x?: number; y?: number; width?: number; height?: number; rx?: number
  cx?: number; cy?: number; r?: number
  group: string
  selected: string | null
  onSelect: (g: string | null) => void
}

function Region({ x, y, width, height, rx = 6, cx, cy, r, group, selected, onSelect }: RegionProps) {
  const isSelected = selected === group
  const fill = isSelected ? '#3B82F6' : '#3F3F46'
  const props = {
    fill, stroke: '#18181B', strokeWidth: 1,
    onClick: () => onSelect(isSelected ? null : group),
    style: { cursor: 'pointer' as const, transition: 'fill 0.15s' },
  }
  return r != null ? <circle cx={cx} cy={cy} r={r} {...props} /> : <rect x={x} y={y} width={width} height={height} rx={rx} {...props} />
}

export default function BodyMap({ view, selected, onSelect }: { view: 'front' | 'back'; selected: string | null; onSelect: (g: string | null) => void }) {
  return (
    <svg viewBox="0 0 160 300" className="mx-auto h-56 w-auto">
      <circle cx="80" cy="26" r="18" fill="#27272A" stroke="#18181B" />
      <rect x="72" y="40" width="16" height="12" fill="#27272A" />
      <Region cx={40} cy={64} r={13} group="Épaules" selected={selected} onSelect={onSelect} />
      <Region cx={120} cy={64} r={13} group="Épaules" selected={selected} onSelect={onSelect} />
      {view === 'front' ? (
        <>
          <Region x={52} y={52} width={56} height={42} rx={10} group="Pectoraux" selected={selected} onSelect={onSelect} />
          <Region x={54} y={96} width={52} height={42} rx={8} group="Abdominaux" selected={selected} onSelect={onSelect} />
          <Region x={25} y={75} width={17} height={50} rx={8} group="Biceps" selected={selected} onSelect={onSelect} />
          <Region x={118} y={75} width={17} height={50} rx={8} group="Biceps" selected={selected} onSelect={onSelect} />
          <Region x={22} y={128} width={15} height={44} rx={7} group="Avant-bras" selected={selected} onSelect={onSelect} />
          <Region x={123} y={128} width={15} height={44} rx={7} group="Avant-bras" selected={selected} onSelect={onSelect} />
          <Region x={53} y={140} width={25} height={72} rx={9} group="Quadriceps" selected={selected} onSelect={onSelect} />
          <Region x={82} y={140} width={25} height={72} rx={9} group="Quadriceps" selected={selected} onSelect={onSelect} />
        </>
      ) : (
        <>
          <Region x={52} y={52} width={56} height={86} rx={10} group="Dos" selected={selected} onSelect={onSelect} />
          <Region x={25} y={75} width={17} height={50} rx={8} group="Triceps" selected={selected} onSelect={onSelect} />
          <Region x={118} y={75} width={17} height={50} rx={8} group="Triceps" selected={selected} onSelect={onSelect} />
          <Region x={22} y={128} width={15} height={44} rx={7} group="Avant-bras" selected={selected} onSelect={onSelect} />
          <Region x={123} y={128} width={15} height={44} rx={7} group="Avant-bras" selected={selected} onSelect={onSelect} />
          <Region x={54} y={140} width={52} height={24} rx={8} group="Fessiers" selected={selected} onSelect={onSelect} />
          <Region x={53} y={166} width={25} height={48} rx={9} group="Ischio-jambiers" selected={selected} onSelect={onSelect} />
          <Region x={82} y={166} width={25} height={48} rx={9} group="Ischio-jambiers" selected={selected} onSelect={onSelect} />
          <Region x={53} y={216} width={25} height={44} rx={8} group="Mollets" selected={selected} onSelect={onSelect} />
          <Region x={82} y={216} width={25} height={44} rx={8} group="Mollets" selected={selected} onSelect={onSelect} />
        </>
      )}
    </svg>
  )
}
