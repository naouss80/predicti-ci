import Link from 'next/link'
import { notFound, redirect } from 'next/navigation'
import { eq } from 'drizzle-orm'
import { ArrowLeft, Clock, TrendingUp } from 'lucide-react'

import { db } from '@/db/client'
import { markets } from '@/db/schema'
import { formatXOF } from '@/lib/format'
import { getCurrentUser } from '@/lib/session'
import { BottomNav } from '@/components/BottomNav'
import { CategoryBadge } from '@/components/CategoryBadge'
import { ProbBar } from '@/components/ProbBar'
import { BetPanel } from './BetPanel'

export const dynamic = 'force-dynamic'

export default async function MarketPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const user = await getCurrentUser()
  if (!user) redirect('/login')

  const { id } = await params
  const [market] = db.select().from(markets).where(eq(markets.id, id)).all()
  if (!market) notFound()

  const yes = Math.round(market.yesProb)
  const no = 100 - yes

  return (
    <>
      <header className="flex items-center justify-between px-5 pt-5">
        <Link
          href="/home"
          className="-ml-2 grid h-10 w-10 place-items-center rounded-full text-muted transition-colors hover:bg-surface hover:text-text"
          aria-label="Retour"
        >
          <ArrowLeft size={22} />
        </Link>
        <CategoryBadge
          label={market.category}
          color={market.categoryColor}
          icon={market.categoryIcon}
          size="md"
        />
      </header>

      <main className="flex-1 px-5 pb-6 pt-2">
        <h1 className="mt-4 text-[18px] font-semibold leading-[1.45]">
          {market.question}
        </h1>

        <section className="mt-6 rounded-2xl border border-border bg-surface p-5">
          <div className="mb-3 flex items-baseline justify-between">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-wider text-muted">OUI</p>
              <p className="text-yes text-3xl font-bold tabular-nums">{yes}%</p>
            </div>
            <div className="text-right">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-muted">NON</p>
              <p className="text-no text-3xl font-bold tabular-nums">{no}%</p>
            </div>
          </div>
          <ProbBar yesProb={market.yesProb} height="lg" />
          <div className="mt-4 flex items-center justify-between text-xs text-muted">
            <span className="inline-flex items-center gap-1.5">
              <TrendingUp size={12} />
              Volume {formatXOF(market.volumeXof ?? 0)}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock size={12} />
              Clôture {market.expiresAt}
            </span>
          </div>
        </section>

        <section className="mt-5 rounded-2xl border border-border bg-surface p-5">
          <p className="text-sm leading-relaxed text-text">{market.description}</p>
          <p className="mt-3 border-t border-border pt-3 text-[12px] leading-[1.6] text-muted">
            <span className="font-semibold text-text/80">Résolution&nbsp;:</span> {market.resolutionSrc}
          </p>
        </section>

        <BetPanel
          marketId={market.id}
          userId={user.id}
          walletXof={user.walletXof}
          yesProb={market.yesProb}
        />
      </main>

      <BottomNav />
    </>
  )
}
