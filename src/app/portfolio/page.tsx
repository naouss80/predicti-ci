import Link from 'next/link'
import { redirect } from 'next/navigation'
import { desc, eq } from 'drizzle-orm'
import { Wallet } from 'lucide-react'

import { db } from '@/db/client'
import { bets, markets } from '@/db/schema'
import { formatXOF } from '@/lib/format'
import { getCurrentUser } from '@/lib/session'
import { BottomNav } from '@/components/BottomNav'

export const dynamic = 'force-dynamic'

function formatDate(raw: string | null) {
  if (!raw) return ''
  // sqlite returns "YYYY-MM-DD HH:MM:SS" in UTC
  const d = new Date(raw.replace(' ', 'T') + 'Z')
  if (Number.isNaN(d.getTime())) return raw
  return d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' })
}

export default async function PortfolioPage() {
  const user = await getCurrentUser()
  if (!user) redirect('/login')

  const rows = db
    .select({
      bet: bets,
      market: markets,
    })
    .from(bets)
    .innerJoin(markets, eq(markets.id, bets.marketId))
    .where(eq(bets.userId, user.id))
    .orderBy(desc(bets.createdAt))
    .all()

  return (
    <>
      <header className="px-5 pb-2 pt-6">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-muted">
          Portefeuille
        </p>
        <p className="mt-1 text-[22px] font-bold tabular-nums text-accent">
          {formatXOF(user.walletXof)}
        </p>
        <p className="mt-0.5 text-[11px] text-muted">Solde disponible</p>
      </header>

      <main className="flex-1 px-5 pb-6 pt-4">
        {rows.length === 0 ? (
          <div className="mt-12 flex flex-col items-center text-center">
            <div className="mb-4 grid h-16 w-16 place-items-center rounded-full bg-surface text-muted">
              <Wallet size={28} />
            </div>
            <p className="text-base font-semibold text-text">Aucun pari placé</p>
            <p className="mt-1 text-sm text-muted">
              Découvrez les marchés ouverts et placez votre premier pari.
            </p>
            <Link
              href="/home"
              className="mt-6 rounded-xl bg-accent px-5 py-2.5 text-sm font-bold text-bg transition-opacity hover:opacity-90"
            >
              Voir les marchés
            </Link>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {rows.map(({ bet, market }) => {
              const sideColor = bet.side === 'YES' ? 'text-yes' : 'text-no'
              const sideBg = bet.side === 'YES' ? 'bg-yes/15 text-yes' : 'bg-no/15 text-no'
              return (
                <Link
                  key={bet.id}
                  href={`/market/${market.id}`}
                  className="block rounded-xl border border-border bg-surface p-4 transition-colors hover:border-accent/40"
                >
                  <p className="mb-3 line-clamp-2 text-sm font-semibold leading-snug">
                    {market.question}
                  </p>
                  <div className="mb-3 flex items-center justify-between">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold tabular-nums ${sideBg}`}
                    >
                      {bet.side === 'YES' ? 'OUI' : 'NON'} · {Math.round(bet.probAtBet)}%
                    </span>
                    <span className="text-[11px] text-muted">{formatDate(bet.createdAt)}</span>
                  </div>
                  <div className="grid grid-cols-2 gap-3 border-t border-border pt-3 text-xs">
                    <div>
                      <p className="text-[10px] uppercase tracking-wider text-muted">Mise</p>
                      <p className="font-semibold tabular-nums">{formatXOF(bet.amountXof)}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-[10px] uppercase tracking-wider text-muted">Gain potentiel</p>
                      <p className={`font-bold tabular-nums ${sideColor}`}>
                        {formatXOF(bet.payoutXof)}
                      </p>
                    </div>
                  </div>
                </Link>
              )
            })}
          </div>
        )}
      </main>

      <BottomNav />
    </>
  )
}
