import { useEffect, useRef, useState, useCallback } from 'react'
import { playRestOverSound, vibrate } from '../utils/sound'

export function useCountdown(initialSeconds: number) {
  const [secondsLeft, setSecondsLeft] = useState(initialSeconds)
  const [isRunning, setIsRunning] = useState(false)
  const intervalRef = useRef<number | null>(null)

  useEffect(() => {
    if (isRunning) {
      intervalRef.current = window.setInterval(() => {
        setSecondsLeft((prev) => {
          if (prev <= 1) {
            setIsRunning(false)
            playRestOverSound()
            vibrate([150, 80, 150])
            return 0
          }
          return prev - 1
        })
      }, 1000)
    }
    return () => {
      if (intervalRef.current) window.clearInterval(intervalRef.current)
    }
  }, [isRunning])

  const start = useCallback((seconds?: number) => {
    if (seconds !== undefined) setSecondsLeft(seconds)
    setIsRunning(true)
  }, [])
  const pause = useCallback(() => setIsRunning(false), [])
  const reset = useCallback((seconds: number) => {
    setSecondsLeft(seconds)
    setIsRunning(false)
  }, [])
  const addSeconds = useCallback((delta: number) => {
    setSecondsLeft((prev) => Math.max(0, prev + delta))
  }, [])

  return { secondsLeft, isRunning, start, pause, reset, addSeconds }
}

export function useStopwatch(autoStart = false) {
  const [seconds, setSeconds] = useState(0)
  const [isRunning, setIsRunning] = useState(autoStart)
  const intervalRef = useRef<number | null>(null)

  useEffect(() => {
    if (isRunning) {
      intervalRef.current = window.setInterval(() => setSeconds((s) => s + 1), 1000)
    }
    return () => {
      if (intervalRef.current) window.clearInterval(intervalRef.current)
    }
  }, [isRunning])

  const start = useCallback(() => setIsRunning(true), [])
  const pause = useCallback(() => setIsRunning(false), [])
  const reset = useCallback(() => {
    setSeconds(0)
    setIsRunning(false)
  }, [])

  return { seconds, isRunning, start, pause, reset }
}
