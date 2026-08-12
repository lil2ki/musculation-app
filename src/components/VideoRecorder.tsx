import { useRef, useState } from 'react'
import { Video, Camera, Trash2, AlertTriangle } from 'lucide-react'
import { MAX_VIDEO_SECONDS } from '../lib/supabase'

function readDuration(file: File): Promise<number> {
  return new Promise((resolve, reject) => {
    const video = document.createElement('video')
    video.preload = 'metadata'
    video.onloadedmetadata = () => {
      URL.revokeObjectURL(video.src)
      resolve(video.duration)
    }
    video.onerror = () => reject(new Error('Impossible de lire ce fichier vidéo.'))
    video.src = URL.createObjectURL(file)
  })
}

export default function VideoRecorder({
  onSelect,
  hasVideo,
  onDelete,
  busy,
}: {
  onSelect: (file: File, durationSeconds: number) => void
  hasVideo: boolean
  onDelete?: () => void
  busy?: boolean
}) {
  const cameraInputRef = useRef<HTMLInputElement>(null)
  const libraryInputRef = useRef<HTMLInputElement>(null)
  const [checking, setChecking] = useState(false)
  const [tooLong, setTooLong] = useState<number | null>(null)

  const handleChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    setTooLong(null)
    setChecking(true)
    try {
      const duration = await readDuration(file)
      if (duration > MAX_VIDEO_SECONDS) {
        setTooLong(Math.round(duration))
      } else {
        onSelect(file, duration)
      }
    } catch {
      setTooLong(null)
    } finally {
      setChecking(false)
    }
  }

  const disabled = checking || busy

  return (
    <div className="rounded-2xl border border-dashed border-neutral-700 bg-neutral-900 p-5 text-center">
      <p className="mb-4 text-sm text-neutral-500">
        Filme-toi en train d'exécuter l'exercice (30 secondes max), ou importe une vidéo — elle sera partagée avec les
        autres personnes qui utilisent cette app pour cet exercice.
      </p>
      {tooLong && (
        <div className="mb-4 flex items-center gap-2 rounded-xl border border-red-900 bg-red-950/30 p-3 text-left text-xs text-red-400">
          <AlertTriangle size={16} className="flex-shrink-0" />
          Cette vidéo dure {tooLong}s, la limite est de {MAX_VIDEO_SECONDS}s. Raccourcis-la puis réessaie.
        </div>
      )}
      <div className="flex flex-col gap-2 sm:flex-row sm:justify-center">
        <button onClick={() => cameraInputRef.current?.click()} disabled={disabled}
          className="flex items-center justify-center gap-2 rounded-2xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white disabled:opacity-50">
          <Camera size={18} /> {checking ? 'Vérification…' : 'Filmer maintenant'}
        </button>
        <button onClick={() => libraryInputRef.current?.click()} disabled={disabled}
          className="flex items-center justify-center gap-2 rounded-2xl border border-neutral-700 px-4 py-3 text-sm font-semibold text-white disabled:opacity-50">
          <Video size={18} /> Importer une vidéo
        </button>
        {hasVideo && onDelete && (
          <button onClick={onDelete} disabled={disabled}
            className="flex items-center justify-center gap-2 rounded-2xl border border-red-900 px-4 py-3 text-sm font-semibold text-red-500 disabled:opacity-50">
            <Trash2 size={18} /> Supprimer
          </button>
        )}
      </div>
      <input ref={cameraInputRef} type="file" accept="video/*" capture="environment" className="hidden" onChange={handleChange} />
      <input ref={libraryInputRef} type="file" accept="video/*" className="hidden" onChange={handleChange} />
    </div>
  )
}
