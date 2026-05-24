import { NextResponse } from 'next/server'
import { eq, sql } from 'drizzle-orm'

import { db } from '@/db/client'
import { bets, markets, users } from '@/db/schema'
import { calcPayout, updateProb } from '@/lib/market'

export const runtime = 'nodejs'

type BetBody = {
  userId?: unknown
  marketId?: unknown
  side?: unknown
  amountXof?: unknown
}

export async function POST(req: Request) {
  const body = (await req.json().catch(() => null)) as BetBody | null
  if (!body) {
    return NextResponse.json({ error: 'invalid body' }, { status: 400 })
  }

  const userId = typeof body.userId === 'string' ? body.userId : ''
  const marketId = typeof body.marketId === 'string' ? body.marketId : ''
  const side = body.side === 'YES' || body.side === 'NO' ? body.side : null
  const amountXof = Number(body.amountXof)

  if (!userId || !marketId || !side) {
    return NextResponse.json({ error: 'missing fields' }, { status: 400 })
  }
  if (!Number.isFinite(amountXof) || amountXof <= 0) {
    return NextResponse.json({ error: 'invalid amount' }, { status: 400 })
  }

  try {
    const result = db.transaction((tx) => {
      const [user] = tx.select().from(users).where(eq(users.id, userId)).all()
      if (!user) throw new HttpError(404, 'user not found')

      const [market] = tx.select().from(markets).where(eq(markets.id, marketId)).all()
      if (!market) throw new HttpError(404, 'market not found')
      if (market.isOpen !== 1) throw new HttpError(400, 'market closed')

      if (user.walletXof < amountXof) {
        throw new HttpError(400, 'solde insuffisant')
      }

      const probAtBet = side === 'YES' ? market.yesProb : 100 - market.yesProb
      const payoutXof = calcPayout(amountXof, probAtBet)
      const nextYesProb = updateProb(market.yesProb, side, amountXof)

      tx.update(users)
        .set({ walletXof: sql`${users.walletXof} - ${amountXof}` })
        .where(eq(users.id, userId))
        .run()

      tx.update(markets)
        .set({
          yesProb: nextYesProb,
          volumeXof: sql`${markets.volumeXof} + ${amountXof}`,
        })
        .where(eq(markets.id, marketId))
        .run()

      const [bet] = tx
        .insert(bets)
        .values({
          userId,
          marketId,
          side,
          amountXof,
          probAtBet,
          payoutXof,
        })
        .returning()
        .all()

      const [updatedMarket] = tx.select().from(markets).where(eq(markets.id, marketId)).all()
      const [updatedUser] = tx.select().from(users).where(eq(users.id, userId)).all()

      return { bet, market: updatedMarket, user: updatedUser }
    })

    return NextResponse.json(result, { status: 201 })
  } catch (err) {
    if (err instanceof HttpError) {
      return NextResponse.json({ error: err.message }, { status: err.status })
    }
    console.error('POST /api/bets failed:', err)
    return NextResponse.json({ error: 'internal error' }, { status: 500 })
  }
}

class HttpError extends Error {
  constructor(public status: number, message: string) {
    super(message)
  }
}
