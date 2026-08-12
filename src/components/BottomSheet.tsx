import { ReactNode, useEffect } from 'react'
import { X } from 'lucide-react'

export default function BottomSheet({
  open,
  onClose,
  title,
  children,
}: {
  open: boolean
  onClose: () => void
  title?: string
  children: ReactNode
}) {
  useEffect(() => {
    if (open) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }
    return () => {
      document.body.style.overflow = ''
    }
  }, [open])

  if (!open) return null

  return (
    <div className="fixed inset-0 z-40 flex items-end justify-center">
      <div className="absolute inset-0 bg-black/60" onClick={onClose} />
      <div className="relative z-10 max-h-[88vh] w-full max-w-lg overflow-y-auto rounded-t-2xl border-t border-ink-700 bg-ink-900 pb-6 safe-bottom animate-[slideUp_0.25s_ease]">
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-ink-800 bg-ink-900/95 px-5 py-4 backdrop-blur">
          <h2 className="font-display text-2xl tracking-wide text-chalk-100">{title}</h2>
          <button
            onClick={onClose}
            className="rounded-full border border-ink-600 p-1.5 text-chalk-300 hover:text-chalk-100"
            aria-label="Fermer"
          >
            <X size={18} />
          </button>
        </div>
        <div className="px-5 pt-4">{children}</div>
      </div>
      <style>{`
        @keyframes slideUp {
          from { transform: translateY(24px); opacity: 0.6; }
          to { transform: translateY(0); opacity: 1; }
        }
      `}</style>
    </div>
  )
}
