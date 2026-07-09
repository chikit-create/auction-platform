import { sql } from 'drizzle-orm';
import { sqliteTable, text, real, integer } from 'drizzle-orm/sqlite-core';

/**
 * Database schema (single source of truth for table structure).
 *
 * Design notes:
 * - IDs are UUID strings (stable, client-friendly, no auto-increment coupling).
 * - Timestamps are stored as Unix epoch milliseconds (integers) so expiry
 *   comparisons and JSON serialization are trivial.
 * - `mode` exists now but only 'public' is used in v1; 'sealed' is reserved for
 *   the future hidden-auction mode so no migration is needed to add it.
 */

export const users = sqliteTable('users', {
  id: text('id').primaryKey(),
  email: text('email').notNull().unique(),
  passwordHash: text('password_hash').notNull(),
  name: text('name').notNull(),
  role: text('role', { enum: ['user', 'admin'] }).notNull().default('user'),
  createdAt: integer('created_at').notNull().default(sql`(unixepoch() * 1000)`),
});

export const auctions = sqliteTable('auctions', {
  id: text('id').primaryKey(),
  title: text('title').notNull(),
  description: text('description').notNull().default(''),
  condition: text('condition'),
  startingPrice: real('starting_price').notNull(),
  currentPrice: real('current_price').notNull(),
  sellerId: text('seller_id')
    .notNull()
    .references(() => users.id),
  status: text('status', { enum: ['active', 'ended'] }).notNull().default('active'),
  mode: text('mode', { enum: ['public', 'sealed'] }).notNull().default('public'),
  endsAt: integer('ends_at').notNull(),
  winnerId: text('winner_id').references(() => users.id),
  createdAt: integer('created_at').notNull().default(sql`(unixepoch() * 1000)`),
});

export const auctionImages = sqliteTable('auction_images', {
  id: text('id').primaryKey(),
  auctionId: text('auction_id')
    .notNull()
    .references(() => auctions.id),
  url: text('url').notNull(),
  position: integer('position').notNull().default(0),
});

export const bids = sqliteTable('bids', {
  id: text('id').primaryKey(),
  auctionId: text('auction_id')
    .notNull()
    .references(() => auctions.id),
  bidderId: text('bidder_id')
    .notNull()
    .references(() => users.id),
  amount: real('amount').notNull(),
  createdAt: integer('created_at').notNull().default(sql`(unixepoch() * 1000)`),
});

export type User = typeof users.$inferSelect;
export type Auction = typeof auctions.$inferSelect;
export type AuctionImage = typeof auctionImages.$inferSelect;
export type Bid = typeof bids.$inferSelect;
