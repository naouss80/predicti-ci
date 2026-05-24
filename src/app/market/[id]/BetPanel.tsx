'use client'

import { useRouter } from 'next/navigation'
import { useMemo, useState } from 'react'

import { formatXOF } from '@/lib/format'
import { calcPayout } from '@/lib/market'

type Props = {
  marketId: string
  userId: string
  walletXof: number
  yesProb: number
}

type Side = 'YES' | 'NO'

const AMOUNTS = [500, 1000, 2000, 5000] as const

export function BetPanel({ marketId, userId, walletXof, yesProb }: Props) {
  const router = useRouter()
  const [amount, setAmount] = useState<number>(1000)
  const [side, setSide] = useState<Side | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const yesPct = Math.round(yesProb)
  const noPct = 100 - yesPct
  const insufficient = amount > walletXof

  const potential = useMemo(() => {
    if (!side) return 0
    const prob = side === 'YES' ? yesProb : 100 - yesProb
    return calcPayout(amount, prob)
  }, [amount, side, yesProb])

  async function confirm() {
    if (!side || insufficient) return
    setLoading(true)
    setError(null)
    try {
      const res = await fetch('/api/bets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId, marketId, side, amountXof: amount }),
      })
      if (!res.ok) {
        const data = (await res.json().catch(() => null)) as { error?: string } | null
        throw new Error(data?.error ?? 'Échec du pari')
      }
      router.push('/portfolio')
      router.refresh()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Échec du pari')
      setLoading(false)
    }
  }

  return (
    <section className="mt-5 rounded-2xl border border-border bg-surface p-5">
      <h2 className="mb-3 text-[11px] font-semibold uppercase tracking-wider text-muted">
        Placer un pari
      </h2>

      <div className="mb-4 grid grid-cols-4 gap-2">
        {AMOUNTS.map((v) => {
          const active = v === amount
          return (
            <button
              key={v}
              type="button"
              onClick={() => setAmount(v)}
              className={`rounded-lg border py-2.5 text-sm font-semibold tabular-nums transition-colors ${
                active
                  ? 'border-accent bg-accent text-bg'
                  : 'border-border bg-dim text-text hover:border-accent/40'
              }`}
            >
              {v >= 1000 ? `${v / 1000}k` : v}
            </button>
          )
        })}
      </div>

      <div className="mb-4 grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => setSide('YES')}
          className={`rounded-xl border-2 px-3 py-4 text-left transition-all ${
            side === 'YES' ? 'border-yes bg-yes/10' : 'border-yes/40 hover:border-yes'
          }`}
        >
          <p className="text-[11px] font-semibold uppercase tracking-wider text-muted">OUI</p>
          <p className="text-yes text-xl font-bold tabular-nums">{yesPct}%</p>
          <p className="text-[11px] text-muted">Gain {formatXOF(calcPayout(amount, yesProb))}</p>
        </button>
        <button
          type="button"
          onClick={() => setSide('NO')}
          className={`rounded-xl border-2 px-3 py-4 text-left transition-all ${
            side === 'NO' ? 'border-no bg-no/10' : 'border-no/40 hover:border-no'
          }`}
        >
          <p className="text-[11px] font-semibold uppercase tracking-wider text-muted">NON</p>
          <p className="text-no text-xl font-bold tabular-nums">{noPct}%</p>
          <p className="text-[11px] text-muted">Gain {formatXOF(calcPayout(amount, 100 - yesProb))}</p>
        </button>
      </div>

      {insufficient && (
        <p className="mb-3 text-xs text-no">Solde insuffisant ({formatXOF(walletXof)} disponible).</p>
      )}

      {side && (
        <div className="rounded-xl border border-border bg-dim p-4">
          <p className="mb-3 text-[11px] font-semibold uppercase tracking-wider text-muted">
            Confirmer le pari
          </p>
          <div className="mb-1 flex items-baseline justify-between">
            <span className="text-sm text-muted">Mise</span>
            <span className="font-semibold tabular-nums">{formatXOF(amount)}</span>
          </div>
          <div className="mb-4 flex items-baseline justify-between">
            <span className="text-sm text-muted">Gain potentiel</span>
            <span className={`font-bold tabular-nums ${side === 'YES' ? 'text-yes' : 'text-no'}`}>
              {formatXOF(potential)}
            </span>
          </div>

          {error && <p className="mb-3 text-xs text-no">{error}</p>}

          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => {
                setSide(null)
                setError(null)
              }}
              disabled={loading}
              className="rounded-lg border border-border bg-surface py-3 text-sm font-semibold text-muted transition-colors hover:text-text"
            >
              Annuler
            </button>
            <button
              type="button"
              onClick={confirm}
              disabled={loading || insufficient}
              className={`rounded-lg py-3 text-sm font-bold text-bg transition-opacity hover:opacity-90 ${
                side === 'YES' ? 'bg-yes' : 'bg-no'
              }`}
            >
              {loading ? '…' : 'Confirmer ✓'}
            </button>
          </div>
        </div>
      )}
    </section>
  )
}
