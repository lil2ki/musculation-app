import { useEffect, useRef, useState } from 'react'
import { Play, Pause, Repeat, Maximize, RotateCcw, RotateCw, ZoomIn, Gauge } from 'lucide-react'

export default function VideoPlayer({ src }: { src: string }) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const [isPlaying, setIsPlaying] = useState(false)
  const [loop, setLoop] = useState(true)
  const [rate, setRate] = useState(1)
  const [zoom, setZoom] = useState(1)

  useEffect(() => {
    const v = videoRef.current
    if (v) v.playbackRate = rate
  }, [rate])

  useEffect(() => {
    const v = videoRef.current
    if (v) v.loop = loop
  }, [loop])

  const togglePlay = () => {
    const v = videoRef.current
    if (!v) return
    if (v.paused) {
      v.play()
      setIsPlaying(true)
    } else {
      v.pause()
      setIsPlaying(false)
    }
  }

  const skip = (delta: number) => {
    const v = videoRef.current
    if (!v) return
    v.currentTime = Math.max(0, Math.min(v.duration || 0, v.currentTime + delta))
  }

  const toggleFullscreen = () => {
    const el = containerRef.current
    if (!el) return
    if (!document.fullscreenElement) {
      el.requestFullscreen?.()
    } else {
      document.exitFullscreen?.()
    }
  }

  return (
    <div ref={containerRef} className="overflow-hidden rounded-xl2 border border-ink-700 bg-black">
      <div className="relative flex items-center justify-center bg-black" style={{ aspectRatio: '9 / 16', maxHeight: '60vh' }}>
        <video
          ref={videoRef}
          src={src}
          className="h-full w-full object-contain transition-transform duration-150"
          style={{ transform: `scale(${zoom})` }}
          onClick={togglePlay}
          onPlay={() => setIsPlaying(true)}
          onPause={() => setIsPlaying(false)}
          playsInline
        />
        {!isPlaying && (
          <button
            onClick={togglePlay}
            className="absolute inset-0 flex items-center justify-center bg-black/20"
            aria-label="Lecture"
          >
            <span className="rounded-full bg-volt/90 p-4">
              <Play size={28} fill="white" className="text-white" />
            </span>
          </button>
        )}
      </div>

      <div className="space-y-3 bg-ink-900 p-3">
        <div className="flex items-center justify-center gap-4">
          <button onClick={() => skip(-10)} className="text-chalk-300 hover:text-chalk-100" aria-label="Reculer 10s">
            <RotateCcw size={20} />
          </button>
          <button
            onClick={togglePlay}
            className="rounded-full bg-volt p-2.5 text-white"
            aria-label={isPlaying ? 'Pause' : 'Lecture'}
          >
            {isPlaying ? <Pause size={20} fill="white" /> : <Play size={20} fill="white" />}
          </button>
          <button onClick={() => skip(10)} className="text-chalk-300 hover:text-chalk-100" aria-label="Avancer 10s">
            <RotateCw size={20} />
          </button>
        </div>

        <div className="flex items-center justify-between gap-2 text-chalk-300">
          <div className="flex items-center gap-1.5">
            <Gauge size={15} />
            {[0.5, 1, 1.5].map((r) => (
              <button
                key={r}
                onClick={() => setRate(r)}
                className={`rounded-md px-2 py-1 text-xs font-mono ${
                  rate === r ? 'bg-volt text-white' : 'bg-ink-800 text-chalk-300'
                }`}
              >
                {r}x
              </button>
            ))}
          </div>
          <button
            onClick={() => setLoop((l) => !l)}
            className={`rounded-md p-1.5 ${loop ? 'bg-volt/20 text-volt' : 'text-chalk-500'}`}
            aria-label="Boucle"
          >
            <Repeat size={16} />
          </button>
          <button onClick={toggleFullscreen} className="rounded-md p-1.5 text-chalk-300" aria-label="Plein écran">
            <Maximize size={16} />
          </button>
        </div>

        <div className="flex items-center gap-2">
          <ZoomIn size={15} className="text-chalk-500" />
          <input
            type="range"
            min={1}
            max={2.5}
            step={0.1}
            value={zoom}
            onChange={(e) => setZoom(parseFloat(e.target.value))}
            className="h-1 w-full flex-1 appearance-none rounded-full bg-ink-700 accent-volt"
          />
          <span className="w-9 text-right text-xs text-chalk-500 font-mono">{zoom.toFixed(1)}x</span>
        </div>
      </div>
    </div>
  )
}
