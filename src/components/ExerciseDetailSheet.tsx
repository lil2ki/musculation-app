import { useEffect, useRef, useState } from 'react'
import { Exercise, RemoteVideo } from '../types'
import BottomSheet from './BottomSheet'
import VideoPlayer from './VideoPlayer'
import VideoRecorder from './VideoRecorder'
import TikTokEmbed from './TikTokEmbed'
import { getVideo, uploadVideo, deleteVideo, getTikTokLink, setTikTokLink } from '../lib/db'
import { Clock, Dumbbell, Gauge, Wind, Hand, Footprints, Target, AlertTriangle, ExternalLink, Music2 } from 'lucide-react'

type Tab = 'video' | 'technique' | 'infos'

export default function ExerciseDetailSheet({
  exercise, open, onClose, onAdd,
}: {
  exercise: Exercise | null
  open: boolean
  onClose: () => void
  onAdd?: (exercise: Exercise) => void
}) {
  const [tab, setTab] = useState<Tab>('video')
  const [video, setVideoState] = useState<RemoteVideo | null>(null)
  const [loading, setLoading] = useState(false)
  const [uploadError, setUploadError] = useState<string | null>(null)
  const [uploading, setUploading] = useState(false)
  const [tiktokUrl, setTiktokUrlState] = useState<string | null>(null)
  const [tiktokLoading, setTiktokLoading] = useState(false)
  const [tiktokEditing, setTiktokEditing] = useState(false)
  const [tiktokInput, setTiktokInput] = useState('')
  const [tiktokSaving, setTiktokSaving] = useState(false)
  const [tiktokError, setTiktokError] = useState<string | null>(null)
  const reqId = useRef(0)

  useEffect(() => {
    if (!exercise || !open) return
    setTab('video')
    setUploadError(null)
    loadVideo(exercise.id)
    setTiktokEditing(false)
    setTiktokInput('')
    setTiktokError(null)
    loadTikTok(exercise.id)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [exercise?.id, open])

  async function loadVideo(exerciseId: string) {
    const id = ++reqId.current
    setLoading(true)
    const v = await getVideo(exerciseId)
    if (id === reqId.current) {
      setVideoState(v)
      setLoading(false)
    }
  }

  async function handleSelect(file: File, duration: number) {
    if (!exercise) return
    setUploading(true)
    setUploadError(null)
    const { error } = await uploadVideo(exercise.id, file, duration)
    setUploading(false)
    if (error) setUploadError(error)
    else await loadVideo(exercise.id)
  }

  async function handleDelete() {
    if (!exercise) return
    setUploading(true)
    await deleteVideo(exercise.id)
    setUploading(false)
    await loadVideo(exercise.id)
  }

  async function loadTikTok(exerciseId: string) {
    setTiktokLoading(true)
    const url = await getTikTokLink(exerciseId)
    setTiktokUrlState(url)
    setTiktokLoading(false)
  }

  async function handleSaveTikTok() {
    if (!exercise || !tiktokInput.trim()) return
    setTiktokSaving(true)
    setTiktokError(null)
    const { error } = await setTikTokLink(exercise.id, tiktokInput.trim())
    setTiktokSaving(false)
    if (error) {
      setTiktokError(error)
    } else {
      setTiktokInput('')
      setTiktokEditing(false)
      await loadTikTok(exercise.id)
    }
  }

  if (!exercise) return null

  const infoRows: [React.ReactNode, string, string][] = [
    [<Target size={16} key="t" />, 'Muscles principaux', exercise.primaryMuscles.join(', ')],
    ...(exercise.secondaryMuscles.length ? [[<Target size={16} key="s" className="opacity-50" />, 'Muscles secondaires', exercise.secondaryMuscles.join(', ')] as [React.ReactNode, string, string]] : []),
    ...(exercise.rangeOfMotion !== '—' ? [[<Gauge size={16} key="r" />, 'Amplitude', exercise.rangeOfMotion] as [React.ReactNode, string, string]] : []),
    ...(exercise.breathing !== '—' ? [[<Wind size={16} key="b" />, 'Respiration', exercise.breathing] as [React.ReactNode, string, string]] : []),
    ...(exercise.handPosition !== '—' ? [[<Hand size={16} key="h" />, 'Position des mains', exercise.handPosition] as [React.ReactNode, string, string]] : []),
    ...(exercise.footPosition !== '—' ? [[<Footprints size={16} key="f" />, 'Position des pieds', exercise.footPosition] as [React.ReactNode, string, string]] : []),
    [<Dumbbell size={16} key="e" />, 'Matériel', exercise.equipment],
    [<Clock size={16} key="c" />, 'Repos recommandé', `${exercise.restSeconds}s`],
  ]

  return (
    <BottomSheet open={open} onClose={onClose} title={exercise.name}>
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <span className="rounded-full bg-neutral-800 px-2.5 py-1 text-xs text-neutral-300">{exercise.muscleGroup}</span>
        {exercise.isCustom && <span className="rounded-full bg-blue-600/20 px-2.5 py-1 text-xs text-blue-400">Personnalisé</span>}
      </div>
      <div className="mb-4 flex gap-2 rounded-full bg-neutral-800 p-1">
        {(['video', 'technique', 'infos'] as Tab[]).map((t) => (
          <button key={t} onClick={() => setTab(t)} className={`flex-1 rounded-full py-2 text-xs font-semibold uppercase tracking-wide ${tab === t ? 'bg-blue-600 text-white' : 'text-neutral-500'}`}>
            {t === 'video' ? 'Vidéo' : t === 'technique' ? 'Technique' : 'Infos'}
          </button>
        ))}
      </div>

      {tab === 'video' &&
        (loading ? (
          <div className="py-10 text-center text-neutral-500">Chargement…</div>
        ) : (
          <div className="space-y-3">
            {uploadError && (
              <div className="flex items-center gap-2 rounded-xl border border-red-900 bg-red-950/30 p-3 text-xs text-red-400">
                <AlertTriangle size={16} className="flex-shrink-0" /> {uploadError}
              </div>
            )}
            {video ? (
              <>
                <VideoPlayer src={video.url} />
                <p className="text-center text-xs text-neutral-600">Vidéo partagée · {Math.round(video.durationSeconds)}s</p>
                <VideoRecorder onSelect={handleSelect} hasVideo onDelete={handleDelete} busy={uploading} />
              </>
            ) : (
              <VideoRecorder onSelect={handleSelect} hasVideo={false} busy={uploading} />
            )}
          </div>
        ))}

      {tab === 'technique' && (
        <div className="space-y-4 pb-2 text-sm">
          <div>
            <h3 className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-neutral-500">Exécution</h3>
            <p className="leading-relaxed text-white">{exercise.technique}</p>
          </div>
          {exercise.commonMistakes.length > 0 && (
            <div>
              <h3 className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-neutral-500">Erreurs fréquentes</h3>
              <ul className="space-y-1.5">
                {exercise.commonMistakes.map((m, i) => (
                  <li key={i} className="flex items-start gap-2 leading-relaxed text-white">
                    <span className="mt-1.5 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-red-500" />{m}
                  </li>
                ))}
              </ul>
            </div>
          )}
          {exercise.tips.length > 0 && (
            <div>
              <h3 className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-neutral-500">Conseils</h3>
              <ul className="space-y-1.5">
                {exercise.tips.map((m, i) => (
                  <li key={i} className="flex items-start gap-2 leading-relaxed text-white">
                    <span className="mt-1.5 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-blue-500" />{m}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {tab === 'infos' && (
        <div className="space-y-3 pb-2">
          {infoRows.map(([icon, label, value], i) => (
            <div key={i} className="flex items-start gap-3 border-b border-neutral-800 pb-3">
              <span className="mt-0.5 text-neutral-500">{icon}</span>
              <div><div className="text-xs uppercase tracking-wide text-neutral-500">{label}</div><div className="text-sm text-white">{value}</div></div>
            </div>
          ))}
          <span className="inline-block rounded-full bg-neutral-800 px-2.5 py-1 text-xs text-neutral-300">{exercise.level}</span>
        </div>
      )}

      {/* AJOUT — Démonstration TikTok. Section indépendante, n'affecte aucun des 3 onglets ci-dessus. */}
      <div className="mt-6 border-t border-neutral-800 pt-4">
        <h3 className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-neutral-500">
          <Music2 size={13} /> Démonstration TikTok
        </h3>
        {tiktokLoading ? (
          <div className="py-6 text-center text-xs text-neutral-500">Chargement…</div>
        ) : tiktokUrl && !tiktokEditing ? (
          <div className="space-y-2">
            <TikTokEmbed url={tiktokUrl} />
            <button onClick={() => setTiktokEditing(true)} className="text-xs text-neutral-500 underline">Remplacer ce lien</button>
          </div>
        ) : (
          <div className="space-y-2 rounded-xl border border-dashed border-neutral-700 p-3">
            <p className="text-xs leading-relaxed text-neutral-500">
              TikTok ne permet pas de recherche automatique publique. Ouvre la recherche, copie le lien complet de la
              vidéo trouvée, colle-le ici — elle s'affichera ensuite automatiquement ici pour tout le monde.
            </p>
            <a
              href={`https://www.tiktok.com/search?q=${encodeURIComponent(exercise.name + ' exercice')}`}
              target="_blank" rel="noopener noreferrer"
              className="flex items-center justify-center gap-1.5 rounded-xl border border-neutral-700 py-2 text-xs font-semibold text-white"
            >
              <ExternalLink size={13} /> Chercher « {exercise.name} exercice » sur TikTok
            </a>
            {tiktokError && <p className="text-xs text-red-400">{tiktokError}</p>}
            <div className="flex gap-2">
              <input
                value={tiktokInput}
                onChange={(e) => setTiktokInput(e.target.value)}
                placeholder="Colle le lien TikTok complet ici"
                className="flex-1 rounded-lg border border-neutral-700 bg-neutral-800 px-3 py-2 text-xs text-white"
              />
              <button
                onClick={handleSaveTikTok}
                disabled={!tiktokInput.trim() || tiktokSaving}
                className="rounded-lg bg-blue-600 px-3 py-2 text-xs font-semibold text-white disabled:opacity-40"
              >
                {tiktokSaving ? '…' : 'Ajouter'}
              </button>
            </div>
            {tiktokUrl && tiktokEditing && (
              <button onClick={() => setTiktokEditing(false)} className="text-xs text-neutral-600 underline">Annuler</button>
            )}
          </div>
        )}
      </div>

      {onAdd && (
        <div className="sticky bottom-0 -mx-5 mt-4 border-t border-neutral-800 bg-neutral-900 px-5 py-3">
          <button onClick={() => onAdd(exercise)} className="flex w-full items-center justify-center gap-2 rounded-2xl bg-blue-600 py-3 text-sm font-semibold text-white">
            Ajouter à ce jour
          </button>
        </div>
      )}
    </BottomSheet>
  )
}
