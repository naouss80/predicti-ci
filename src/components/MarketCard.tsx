import Link from 'next/link'
import { ChevronRight, Clock } from 'lucide-react'

import type { Market } from '@/db/schema'
import { formatXOF } from '@/lib/format'
import { CategoryBadge } from './CategoryBadge'
import { ProbBar } from './ProbBar'

type Props = { market: Market; featured?: boolean }

export function MarketCard({ market, featured = false }: Props) {
  const yes = Math.round(market.yesProb)
  const no = 100 - yes

  if (featured) {
    return (
      <Link
        href={`/market/${market.id}`}
        className="group block rounded-2xl border border-border bg-surface p-5 transition-colors hover:border-accent/40 active:scale-[0.99]"
      >
        <div className="mb-3 flex items-center justify-between">
          <CategoryBadge
            label={market.category}
            color={market.categoryColor}
            icon={market.categoryIcon}
            size="md"
          />
          <ChevronRight className="text-muted transition-transform group-hover:translate-x-0.5" size={20} />
        </div>
        <h3 className="mb-4 text-[16px] font-semibold leading-snug text-text">
          {market.question}
        </h3>
        <div className="mb-3 flex items-baseline justify-between">
          <span className="text-yes text-2xl font-bold tabular-nums">{yes}%</span>
          <span className="text-xs font-medium uppercase tracking-wider text-muted">OUI · NON</span>
          <span className="text-no text-2xl font-bold tabular-nums">{no}%</span>
        </div>
        <ProbBar yesProb={market.yesProb} height="lg" />
        <div className="mt-4 flex items-center justify-between text-[11px] text-muted">
          <span className="font-medium">Volume {formatXOF(market.volumeXof ?? 0)}</span>
          <span className="inline-flex items-center gap-1">
            <Clock size={12} />
            {market.expiresAt}
          </span>
        </div>
      </Link>
    )
  }

  return (
    <Link
      href={`/market/${market.id}`}
      className="group block rounded-xl border border-border bg-surface p-4 transition-colors hover:border-accent/40 active:scale-[0.99]"
    >
      <div className="mb-2 flex items-center justify-between gap-3">
        <CategoryBadge
          label={market.category}
          color={market.categoryColor}
          icon={market.categoryIcon}
        />
        <span className="text-[11px] text-muted">{market.expiresAt}</span>
      </div>
      <h3 className="mb-3 line-clamp-2 text-[14px] font-semibold leading-snug text-text">
        {market.question}
      </h3>
      <div className="mb-2 flex items-center justify-between text-xs font-bold tabular-nums">
        <span className="text-yes">OUI {yes}%</span>
        <span className="text-no">NON {no}%</span>
      </div>
      <ProbBar yesProb={market.yesProb} height="sm" />
      <p className="mt-3 text-[11px] text-muted">Volume {formatXOF(market.volumeXof ?? 0)}</p>
    </Link>
  )
}
