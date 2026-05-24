import { sql } from 'drizzle-orm'
import { integer, real, sqliteTable, text } from 'drizzle-orm/sqlite-core'

export const users = sqliteTable('users', {
  id: text('id').primaryKey().default(sql`(lower(hex(randomblob(8))))`),
  name: text('name').notNull(),
  walletXof: integer('wallet_xof').notNull().default(10000),
  createdAt: text('created_at').default(sql`(datetime('now'))`),
})

export const markets = sqliteTable('markets', {
  id: text('id').primaryKey(),
  question: text('question').notNull(),
  category: text('category').notNull(),
  categoryColor: text('category_color').notNull(),
  categoryIcon: text('category_icon').notNull(),
  yesProb: real('yes_prob').notNull(),
  volumeXof: integer('volume_xof').default(0),
  expiresAt: text('expires_at').notNull(),
  description: text('description').notNull(),
  resolutionSrc: text('resolution_src').notNull(),
  isFeatured: integer('is_featured').default(0),
  isOpen: integer('is_open').default(1),
})

export const bets = sqliteTable('bets', {
  id: text('id').primaryKey().default(sql`(lower(hex(randomblob(8))))`),
  userId: text('user_id').notNull().references(() => users.id),
  marketId: text('market_id').notNull().references(() => markets.id),
  side: text('side', { enum: ['YES', 'NO'] }).notNull(),
  amountXof: integer('amount_xof').notNull(),
  probAtBet: real('prob_at_bet').notNull(),
  payoutXof: integer('payout_xof').notNull(),
  createdAt: text('created_at').default(sql`(datetime('now'))`),
})

export type User = typeof users.$inferSelect
export type Market = typeof markets.$inferSelect
export type Bet = typeof bets.$inferSelect
export type NewUser = typeof users.$inferInsert
export type NewMarket = typeof markets.$inferInsert
export type NewBet = typeof bets.$inferInsert
