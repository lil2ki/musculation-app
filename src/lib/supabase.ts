import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined

export const supabaseConfigured = Boolean(url && anonKey)

// If env vars are missing, we still create a harmless placeholder client so the
// app doesn't crash on import — AuthGate shows a clear setup message instead.
export const supabase = createClient(
  url || 'https://placeholder.supabase.co',
  anonKey || 'placeholder-anon-key'
)

export const VIDEO_BUCKET = 'exercise-videos'
export const MAX_VIDEO_SECONDS = 30
