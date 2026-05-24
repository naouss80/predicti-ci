'use client'

import { useRouter } from 'next/navigation'
import { useState, type FormEvent } from 'react'

export function LoginForm() {
  const router = useRouter()
  const [name, setName] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    const trimmed = name.trim()
    if (!trimmed) {
      setError('Veuillez entrer votre prénom.')
      return
    }
    setLoading(true)
    setError(null)
    try {
      const res = await fetch('/api/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: trimmed }),
      })
      if (!res.ok) {
        const data = (await res.json().catch(() => null)) as { error?: string } | null
        throw new Error(data?.error ?? 'Échec de la connexion')
      }
      router.push('/home')
      router.refresh()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Échec de la connexion')
      setLoading(false)
    }
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-5">
      <div>
        <label
          htmlFor="firstname"
          className="mb-2 block text-[11px] font-semibold uppercase tracking-wider text-muted"
        >
          Votre prénom
        </label>
        <input
          id="firstname"
          type="text"
          autoFocus
          required
          autoComplete="given-name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Ex. Aïcha"
          className="w-full rounded-xl border border-border bg-surface px-4 py-3.5 text-base text-text placeholder:text-muted focus:border-accent"
        />
      </div>

      <div>
        <label
          htmlFor="phone"
          className="mb-2 block text-[11px] font-semibold uppercase tracking-wider text-muted"
        >
          Numéro (démo)
        </label>
        <input
          id="phone"
          type="tel"
          disabled
          placeholder="+225 07 XX XX XX XX"
          className="w-full rounded-xl border border-border bg-dim px-4 py-3.5 text-base text-muted placeholder:text-muted"
        />
      </div>

      {error && (
        <p className="rounded-lg border border-no/30 bg-no/10 px-3 py-2 text-sm text-no">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={loading}
        className="mt-2 w-full rounded-xl bg-accent py-3.5 text-base font-bold text-bg transition-opacity hover:opacity-90 active:scale-[0.98]"
      >
        {loading ? 'Chargement…' : 'Démarrer le démo'}
      </button>
    </form>
  )
}
