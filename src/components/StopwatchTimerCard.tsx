import { useState } from 'react'
import { useStopwatch, useCountdown } from '../hooks/useTimer'
import { secondsToClock } from '../utils/date'
import { Play, Pause, RotateCcw, Timer as TimerIcon, Watch } from 'lucide-react'

function StopwatchTool() {
  const stopwatch = useStopwatch(false)
  return (
    <div className="flex flex-col items-center gap-4 py-2">
      <div className="font-mono text-4xl font-semibold text-chalk-100">{secondsToClock(stopwatch.seconds)}</div>
      <div className="flex gap-3">
        <button onClick={() => (stopwatch.isRunning ? stopwatch.pause() : stopwatch.start())} className="flex items-center gap-2 rounded-xl2 bg-volt px-5 py-2.5 text-sm font-semibold text-white">
          {stopwatch.isRunning ? <Pause size={16} fill="white" /> : <Play size={16} fill="white" />} {stopwatch.isRunning ? 'Pause' : 'Démarrer'}
        </button>
        <button onClick={stopwatch.reset} className="flex items-center gap-2 rounded-xl2 border border-ink-700 px-4 py-2.5 text-sm font-semibold text-chalk-300">
          <RotateCcw size={16} /> Réinitialiser
        </button>
      </div>
    </div>
  )
}

function TimerTool() {
  const [minutesInput, setMinutesInput] = useState('5')
  const countdown = useCountdown(5 * 60)

  function applyPreset(minutes: number) {
    setMinutesInput(String(minutes))
    countdown.reset(minutes * 60)
  }

  return (
    <div className="flex flex-col items-center gap-4 py-2">
      <div className={`font-mono text-4xl font-semibold ${countdown.secondsLeft === 0 ? 'text-ember' : 'text-chalk-100'}`}>{secondsToClock(countdown.secondsLeft)}</div>
      <div className="flex gap-2">
        {[1, 3, 5, 10, 15].map((m) => (
          <button key={m} onClick={() => applyPreset(m)} className="rounded-full bg-ink-800 px-3 py-1.5 text-xs font-mono text-chalk-300">{m}min</button>
        ))}
      </div>
      <div className="flex items-center gap-2">
        <input type="number" inputMode="numeric" value={minutesInput} onChange={(e) => setMinutesInput(e.target.value)} className="w-20 text-center" />
        <span className="text-xs text-chalk-500">minutes</span>
        <button onClick={() => countdown.reset((parseInt(minutesInput) || 0) * 60)} className="rounded-lg border border-ink-700 px-3 py-2 text-xs font-semibold text-chalk-300">Définir</button>
      </div>
      <div className="flex gap-3">
        <button onClick={() => (countdown.isRunning ? countdown.pause() : countdown.start())} className="flex items-center gap-2 rounded-xl2 bg-volt px-5 py-2.5 text-sm font-semibold text-white">
          {countdown.isRunning ? <Pause size={16} fill="white" /> : <Play size={16} fill="white" />} {countdown.isRunning ? 'Pause' : 'Démarrer'}
        </button>
        <button onClick={() => countdown.reset((parseInt(minutesInput) || 0) * 60)} className="flex items-center gap-2 rounded-xl2 border border-ink-700 px-4 py-2.5 text-sm font-semibold text-chalk-300">
          <RotateCcw size={16} /> Réinitialiser
        </button>
      </div>
    </div>
  )
}

export default function StopwatchTimerCard() {
  const [mode, setMode] = useState<'chrono' | 'minuteur'>('chrono')
  return (
    <div className="rounded-xl2 border border-ink-700 bg-ink-900 p-4">
      <div className="mb-3 flex gap-2 rounded-full bg-ink-800 p-1">
        <button onClick={() => setMode('chrono')} className={`flex flex-1 items-center justify-center gap-1.5 rounded-full py-2 text-sm font-semibold ${mode === 'chrono' ? 'bg-volt text-white' : 'text-chalk-400'}`}>
          <Watch size={15} /> Chronomètre
        </button>
        <button onClick={() => setMode('minuteur')} className={`flex flex-1 items-center justify-center gap-1.5 rounded-full py-2 text-sm font-semibold ${mode === 'minuteur' ? 'bg-volt text-white' : 'text-chalk-400'}`}>
          <TimerIcon size={15} /> Minuteur
        </button>
      </div>
      {mode === 'chrono' ? <StopwatchTool /> : <TimerTool />}
    </div>
  )
}
