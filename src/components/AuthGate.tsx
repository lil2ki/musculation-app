import { useEffect, useState, ReactNode } from 'react'
import { supabase, supabaseConfigured } from '../lib/supabase'
import { onAuthStateChange, signIn, signUp } from '../lib/db'
import { Dumbbell } from 'lucide-react'

export default function AuthGate({ children }: { children: ReactNode }) {
  const [userId, setUserId] = useState<string | null | undefined>(undefined) // undefined = loading
  const [mode, setMode] = useState<'signin' | 'signup'>('signin')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [info, setInfo] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setUserId(data.session?.user?.id ?? null))
    const unsubscribe = onAuthStateChange((id) => setUserId(id))
    return unsubscribe
  }, [])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setInfo(null)
    if (!email || !password) return
    setBusy(true)
    const result = mode === 'signin' ? await signIn(email, password) : await signUp(email, password)
    setBusy(false)
    if (result.error) {
      setError(result.error)
    } else if (mode === 'signup') {
      setInfo("Compte créé. Si la confirmation par e-mail est activée sur ton projet Supabase, vérifie ta boîte mail avant de te connecter.")
    }
  }

  if (!supabaseConfigured) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-neutral-950 px-6 text-center">
        <div className="max-w-sm space-y-3">
          <Dumbbell className="mx-auto text-blue-500" size={32} />
          <h1 className="text-lg font-bold text-white">Configuration requise</h1>
          <p className="text-sm leading-relaxed text-neutral-400">
            Les identifiants Supabase ne sont pas configurés. Copie <code className="text-neutral-300">.env.example</code> en{' '}
            <code className="text-neutral-300">.env</code> (ou ajoute les variables dans Vercel) avec l'URL et la clé anon de
            ton projet Supabase, puis relance l'app. Voir le README.
          </p>
        </div>
      </div>
    )
  }

  if (userId === undefined) {
    return <div className="flex min-h-screen items-center justify-center bg-neutral-950 text-neutral-500">Chargement…</div>
  }

  if (userId === null) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-neutral-950 px-6">
        <div className="w-full max-w-sm">
          <div className="mb-8 text-center">
            <Dumbbell className="mx-auto mb-3 text-blue-500" size={36} />
            <h1 className="text-2xl font-extrabold tracking-tight text-white">Iron Log</h1>
            <p className="mt-1 text-sm text-neutral-500">Ton carnet de musculation, à toi seul.</p>
          </div>
          <div className="mb-5 flex gap-2 rounded-full bg-neutral-900 p-1">
            <button onClick={() => setMode('signin')} className={`flex-1 rounded-full py-2 text-sm font-semibold ${mode === 'signin' ? 'bg-blue-600 text-white' : 'text-neutral-400'}`}>Se connecter</button>
            <button onClick={() => setMode('signup')} className={`flex-1 rounded-full py-2 text-sm font-semibold ${mode === 'signup' ? 'bg-blue-600 text-white' : 'text-neutral-400'}`}>Créer un compte</button>
          </div>
          <form onSubmit={handleSubmit} className="space-y-3">
            <input type="email" required placeholder="Adresse e-mail" value={email} onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-lg border border-neutral-700 bg-neutral-900 px-3 py-2.5 text-white" />
            <input type="password" required placeholder="Mot de passe (6 caractères min.)" minLength={6} value={password} onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-lg border border-neutral-700 bg-neutral-900 px-3 py-2.5 text-white" />
            {error && <p className="text-sm text-red-500">{error}</p>}
            {info && <p className="text-sm text-emerald-500">{info}</p>}
            <button type="submit" disabled={busy} className="w-full rounded-2xl bg-blue-600 py-3 text-sm font-semibold text-white disabled:opacity-50">
              {busy ? 'Un instant…' : mode === 'signin' ? 'Se connecter' : 'Créer mon compte'}
            </button>
          </form>
          <p className="mt-6 text-center text-xs leading-relaxed text-neutral-600">
            Tes séances, poids et records restent privés. Les exercices personnalisés et les vidéos que tu ajoutes sont
            partagés avec les autres personnes qui utilisent cette app.
          </p>
        </div>
      </div>
    )
  }

  return <>{children}</>
}
