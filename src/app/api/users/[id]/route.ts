import { NextResponse } from 'next/server'
import { eq } from 'drizzle-orm'

import { db } from '@/db/client'
import { users } from '@/db/schema'

export const runtime = 'nodejs'

export async function GET(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params
  const [user] = db.select().from(users).where(eq(users.id, id)).all()

  if (!user) {
    return NextResponse.json({ error: 'not found' }, { status: 404 })
  }

  return NextResponse.json({
    id: user.id,
    name: user.name,
    wallet_xof: user.walletXof,
  })
}
