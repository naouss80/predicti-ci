import { redirect } from 'next/navigation'
import { desc, eq } from 'drizzle-orm'
import { Sparkles } from 'lucide-react'

import { db } from '@/db/client'
import { markets } from '@/db/schema'
import { formatXOF } from '@/lib/format'
import { getCurrentUser } from '@/lib/session'
import { BottomNav } from '@/components/BottomNav'
import { MarketCard } from '@/components/MarketCard'

export const dynamic = 'force-dynamic'

export default async function HomePage() {
  const user = await getCurrentUser()
  if (!user) redirect('/login')

  const all = db
    .select()
    .from(markets)
    .where(eq(markets.isOpen, 1))
    .orderBy(desc(markets.isFeatured), desc(markets.volumeXof))
    .all()

  const featured = all.find((m) => m.isFeatured === 1) ?? all[0]
  const rest = all.filter((m) => m.id !== featured?.id)

  return (
    <>
      <header className="px-5 pb-2 pt-6">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-muted">
          Bonjour, <span className="text-text">{user.name}</span>
        </p>
        <p className="mt-1 text-[22px] font-bold tabular-nums text-accent">
          {formatXOF(user.walletXof)}
        </p>
      </header>

      <main className="flex-1 px-5 pb-6">
        {featured && (
          <section className="mt-4">
            <h2 className="mb-2.5 inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted">
              <Sparkles size={12} className="text-accent" />
              Marché vedette
            </h2>
            <MarketCard market={featured} featured />
          </section>
        )}

        {rest.length > 0 && (
          <section className="mt-6">
            <h2 className="mb-2.5 text-[11px] font-semibold uppercase tracking-wider text-muted">
              Marchés ouverts
            </h2>
            <div className="flex flex-col gap-3">
              {rest.map((m) => (
                <MarketCard key={m.id} market={m} />
              ))}
            </div>
          </section>
        )}
      </main>

      <BottomNav />
    </>
  )
}
