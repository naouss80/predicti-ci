import { cookies } from 'next/headers'
import { eq } from 'drizzle-orm'

import { db } from '@/db/client'
import { users, type User } from '@/db/schema'

export const SESSION_COOKIE = 'predicti_uid'
export const SESSION_MAX_AGE = 60 * 60 * 24 * 30 // 30 days

export async function getCurrentUser(): Promise<User | null> {
  const jar = await cookies()
  const uid = jar.get(SESSION_COOKIE)?.value
  if (!uid) return null

  const [user] = db.select().from(users).where(eq(users.id, uid)).all()
  return user ?? null
}

export async function setSessionCookie(userId: string) {
  const jar = await cookies()
  jar.set(SESSION_COOKIE, userId, {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    maxAge: SESSION_MAX_AGE,
  })
}

export async function clearSessionCookie() {
  const jar = await cookies()
  jar.delete(SESSION_COOKIE)
}
