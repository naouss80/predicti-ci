import Database from 'better-sqlite3'
import { drizzle, type BetterSQLite3Database } from 'drizzle-orm/better-sqlite3'
import path from 'node:path'
import fs from 'node:fs'

import * as schema from './schema'
import { SEED_MARKETS } from './seed'

type Schema = typeof schema

declare global {
  // eslint-disable-next-line no-var
  var __predicti_db: BetterSQLite3Database<Schema> | undefined
}

function resolveDbPath(): string {
  const raw = process.env.DATABASE_URL || './data/predicti.db'
  return path.isAbsolute(raw) ? raw : path.resolve(process.cwd(), raw)
}

function createDb(): BetterSQLite3Database<Schema> {
  const dbPath = resolveDbPath()
  fs.mkdirSync(path.dirname(dbPath), { recursive: true })

  const sqlite = new Database(dbPath)
  sqlite.pragma('journal_mode = WAL')
  sqlite.pragma('foreign_keys = ON')
  sqlite.pragma('busy_timeout = 5000')

  sqlite.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id          TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(8)))),
      name        TEXT NOT NULL,
      wallet_xof  INTEGER NOT NULL DEFAULT 10000,
      created_at  TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS markets (
      id              TEXT PRIMARY KEY,
      question        TEXT NOT NULL,
      category        TEXT NOT NULL,
      category_color  TEXT NOT NULL,
      category_icon   TEXT NOT NULL,
      yes_prob        REAL NOT NULL,
      volume_xof      INTEGER DEFAULT 0,
      expires_at      TEXT NOT NULL,
      description     TEXT NOT NULL,
      resolution_src  TEXT NOT NULL,
      is_featured     INTEGER DEFAULT 0,
      is_open         INTEGER DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS bets (
      id           TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(8)))),
      user_id      TEXT NOT NULL REFERENCES users(id),
      market_id    TEXT NOT NULL REFERENCES markets(id),
      side         TEXT NOT NULL,
      amount_xof   INTEGER NOT NULL,
      prob_at_bet  REAL NOT NULL,
      payout_xof   INTEGER NOT NULL,
      created_at   TEXT DEFAULT (datetime('now'))
    );
  `)

  const db = drizzle(sqlite, { schema })

  const insertSeed = sqlite.prepare(`
    INSERT OR IGNORE INTO markets (
      id, question, category, category_color, category_icon, yes_prob,
      volume_xof, expires_at, description, resolution_src, is_featured, is_open
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `)
  const seedTx = sqlite.transaction((rows: typeof SEED_MARKETS) => {
    for (const r of rows) {
      insertSeed.run(
        r.id,
        r.question,
        r.category,
        r.categoryColor,
        r.categoryIcon,
        r.yesProb,
        r.volumeXof ?? 0,
        r.expiresAt,
        r.description,
        r.resolutionSrc,
        r.isFeatured ?? 0,
        r.isOpen ?? 1,
      )
    }
  })
  seedTx(SEED_MARKETS)

  return db
}

export const db: BetterSQLite3Database<Schema> =
  globalThis.__predicti_db ?? (globalThis.__predicti_db = createDb())
