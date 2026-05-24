import { NextResponse } from 'next/server'

import { db } from '@/db/client'
import { users } from '@/db/schema'
import { setSessionCookie } from '@/lib/session'

export const runtime = 'nodejs'

export async function POST(req: Request) {
  const body = await req.json().catch(() => null) as { name?: unknown } | null
  const name = typeof body?.name === 'string' ? body.name.trim() : ''

  if (!name) {
    return NextResponse.json({ error: 'name is required' }, { status: 400 })
  }
  if (name.length > 60) {
    return NextResponse.json({ error: 'name too long' }, { status: 400 })
  }

  const [user] = db
    .insert(users)
    .values({ name })
    .returning()
    .all()

  await setSessionCookie(user.id)

  return NextResponse.json(
    { id: user.id, name: user.name, wallet_xof: user.walletXof },
    { status: 201 },
  )
}
