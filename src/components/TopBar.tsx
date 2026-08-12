import { ReactNode } from 'react'

export default function TopBar({
  title,
  subtitle,
  right,
}: {
  title: string
  subtitle?: string
  right?: ReactNode
}) {
  return (
    <header className="safe-top sticky top-0 z-20 border-b border-ink-800 bg-ink-950/90 px-5 pb-4 pt-5 backdrop-blur">
      <div className="flex items-end justify-between">
        <div>
          <h1 className="font-display text-3xl leading-none tracking-wide text-chalk-100">{title}</h1>
          {subtitle && <p className="mt-1 text-sm text-chalk-500">{subtitle}</p>}
        </div>
        {right}
      </div>
    </header>
  )
}
