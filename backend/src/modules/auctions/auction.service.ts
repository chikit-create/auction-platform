import { and, desc, eq, inArray, lt } from 'drizzle-orm';
import { db } from '../../db/client.js';
import {
  auctions,
  auctionImages,
  bids,
  users,
  type Auction,
} from '../../db/schema.js';
import { newId } from '../../utils/auth.js';
import { HttpError } from '../../utils/http.js';
import {
  createAuctionSchema,
  resolveEndsAt,
  type CreateAuctionInput,
} from './auction.schema.js';

export interface AuctionListItem extends Auction {
  image: string | null;
  bidCount: number;
  sellerName: string;
}

export interface AuctionDetail extends Auction {
  images: string[];
  sellerName: string;
  bidCount: number;
  bids: Array<{ id: string; amount: number; bidderName: string; createdAt: number }>;
}

async function imagesFor(auctionId: string): Promise<string[]> {
  const rows = await db
    .select()
    .from(auctionImages)
    .where(eq(auctionImages.auctionId, auctionId))
    .orderBy(auctionImages.position);
  return rows.map((r) => r.url);
}

async function bidCountFor(auctionId: string): Promise<number> {
  const rows = await db.select().from(bids).where(eq(bids.auctionId, auctionId));
  return rows.length;
}

export const auctionService = {
  /** Creates an auction owned by `sellerId` with the given image URLs. */
  async create(sellerId: string, rawInput: unknown, imageUrls: string[]) {
    const input: CreateAuctionInput = createAuctionSchema.parse(rawInput);
    const endsAt = resolveEndsAt(input);
    if (endsAt <= Date.now()) {
      throw new HttpError(400, 'Auction end time must be in the future');
    }

    const auction: Auction = {
      id: newId(),
      title: input.title,
      description: input.description ?? '',
      condition: input.condition ?? null,
      startingPrice: input.startingPrice,
      currentPrice: input.startingPrice,
      sellerId,
      status: 'active',
      mode: 'public',
      endsAt,
      winnerId: null,
      createdAt: Date.now(),
    };

    await db.insert(auctions).values(auction);

    if (imageUrls.length > 0) {
      await db.insert(auctionImages).values(
        imageUrls.map((url, index) => ({
          id: newId(),
          auctionId: auction.id,
          url,
          position: index,
        })),
      );
    }

    return this.getDetail(auction.id);
  },

  /** All currently active auctions (closes any that have expired first). */
  async listActive(): Promise<AuctionListItem[]> {
    await this.closeExpired();
    const rows = await db
      .select()
      .from(auctions)
      .where(eq(auctions.status, 'active'))
      .orderBy(auctions.endsAt);
    return this.decorateList(rows);
  },

  async getDetail(id: string): Promise<AuctionDetail> {
    await this.closeExpiredOne(id);

    const rows = await db.select().from(auctions).where(eq(auctions.id, id)).limit(1);
    const auction = rows[0];
    if (!auction) throw new HttpError(404, 'Auction not found');

    const [images, seller, bidRows] = await Promise.all([
      imagesFor(id),
      db.select().from(users).where(eq(users.id, auction.sellerId)).limit(1),
      db
        .select({
          id: bids.id,
          amount: bids.amount,
          createdAt: bids.createdAt,
          bidderName: users.name,
        })
        .from(bids)
        .innerJoin(users, eq(bids.bidderId, users.id))
        .where(eq(bids.auctionId, id))
        .orderBy(desc(bids.amount)),
    ]);

    return {
      ...auction,
      images,
      sellerName: seller[0]?.name ?? 'Unknown',
      bidCount: bidRows.length,
      bids: bidRows,
    };
  },

  async listBySeller(sellerId: string): Promise<AuctionListItem[]> {
    await this.closeExpired();
    const rows = await db
      .select()
      .from(auctions)
      .where(eq(auctions.sellerId, sellerId))
      .orderBy(desc(auctions.createdAt));
    return this.decorateList(rows);
  },

  /** Auctions a user has placed at least one bid on. */
  async listBidOn(userId: string): Promise<AuctionListItem[]> {
    await this.closeExpired();
    const bidRows = await db
      .select({ auctionId: bids.auctionId })
      .from(bids)
      .where(eq(bids.bidderId, userId));
    const ids = [...new Set(bidRows.map((b) => b.auctionId))];
    if (ids.length === 0) return [];
    const rows = await db
      .select()
      .from(auctions)
      .where(inArray(auctions.id, ids))
      .orderBy(desc(auctions.endsAt));
    return this.decorateList(rows);
  },

  /** Adds primary image, bid count, and seller name to a set of auctions. */
  async decorateList(rows: Auction[]): Promise<AuctionListItem[]> {
    return Promise.all(
      rows.map(async (auction) => {
        const [images, count, seller] = await Promise.all([
          imagesFor(auction.id),
          bidCountFor(auction.id),
          db.select().from(users).where(eq(users.id, auction.sellerId)).limit(1),
        ]);
        return {
          ...auction,
          image: images[0] ?? null,
          bidCount: count,
          sellerName: seller[0]?.name ?? 'Unknown',
        };
      }),
    );
  },

  /**
   * Closes every active auction whose end time has passed: sets status 'ended'
   * and records the highest bidder (if any) as the winner. Idempotent.
   */
  async closeExpired(now = Date.now()): Promise<number> {
    const expired = await db
      .select()
      .from(auctions)
      .where(and(eq(auctions.status, 'active'), lt(auctions.endsAt, now)));
    for (const auction of expired) {
      await this.finalize(auction);
    }
    return expired.length;
  },

  async closeExpiredOne(id: string, now = Date.now()): Promise<void> {
    const rows = await db
      .select()
      .from(auctions)
      .where(and(eq(auctions.id, id), eq(auctions.status, 'active'), lt(auctions.endsAt, now)))
      .limit(1);
    if (rows[0]) await this.finalize(rows[0]);
  },

  async finalize(auction: Auction): Promise<void> {
    const top = await db
      .select()
      .from(bids)
      .where(eq(bids.auctionId, auction.id))
      .orderBy(desc(bids.amount))
      .limit(1);
    await db
      .update(auctions)
      .set({ status: 'ended', winnerId: top[0]?.bidderId ?? null })
      .where(eq(auctions.id, auction.id));
  },
};
