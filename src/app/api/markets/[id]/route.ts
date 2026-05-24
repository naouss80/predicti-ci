import { NextResponse } from 'next/server'
import { eq } from 'drizzle-orm'

import { db } from '@/db/client'
import { markets } from '@/db/schema'

export const runtime = 'nodejs'

export async function GET(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params
  const [market] = db.select().from(markets).where(eq(markets.id, id)).all()

  if (!market) {
    return NextResponse.json({ error: 'not found' }, { status: 404 })
  }

  return NextResponse.json(market)
}
