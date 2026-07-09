import { desc, eq } from 'drizzle-orm';
import { db } from '../../db/client.js';
import { auctions, bids, users } from '../../db/schema.js';

export const adminService = {
  async listUsers() {
    const rows = await db.select().from(users).orderBy(desc(users.createdAt));
    return rows.map(({ passwordHash: _omit, ...rest }) => rest);
  },

  async listAuctions() {
    return db
      .select({
        id: auctions.id,
        title: auctions.title,
        status: auctions.status,
        startingPrice: auctions.startingPrice,
        currentPrice: auctions.currentPrice,
        endsAt: auctions.endsAt,
        createdAt: auctions.createdAt,
        winnerId: auctions.winnerId,
        sellerName: users.name,
      })
      .from(auctions)
      .innerJoin(users, eq(auctions.sellerId, users.id))
      .orderBy(desc(auctions.createdAt));
  },

  async listBids() {
    return db
      .select({
        id: bids.id,
        amount: bids.amount,
        createdAt: bids.createdAt,
        auctionId: bids.auctionId,
        auctionTitle: auctions.title,
        bidderName: users.name,
      })
      .from(bids)
      .innerJoin(auctions, eq(bids.auctionId, auctions.id))
      .innerJoin(users, eq(bids.bidderId, users.id))
      .orderBy(desc(bids.createdAt));
  },
};
