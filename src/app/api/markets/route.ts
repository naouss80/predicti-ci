import { NextResponse } from 'next/server'
import { desc, eq } from 'drizzle-orm'

import { db } from '@/db/client'
import { markets } from '@/db/schema'

export const runtime = 'nodejs'

export async function GET() {
  const rows = db
    .select()
    .from(markets)
    .where(eq(markets.isOpen, 1))
    .orderBy(desc(markets.isFeatured), desc(markets.volumeXof))
    .all()

  return NextResponse.json(rows)
}
