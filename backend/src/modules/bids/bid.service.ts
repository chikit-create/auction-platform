import { eq } from 'drizzle-orm';
import { db } from '../../db/client.js';
import { auctions, bids, type Bid } from '../../db/schema.js';
import { newId } from '../../utils/auth.js';
import { HttpError } from '../../utils/http.js';
import { auctionService } from '../auctions/auction.service.js';
import { placeBidSchema } from './bid.schema.js';

export const bidService = {
  /**
   * Places a bid. Rules (all business logic lives here, not in the controller):
   *  - The auction must exist and still be active (expired lots close first).
   *  - Sellers cannot bid on their own auction.
   *  - The bid must strictly exceed the current price.
   * On success the auction's current price updates immediately.
   */
  async place(bidderId: string, rawInput: unknown) {
    const input = placeBidSchema.parse(rawInput);

    // Close the auction first if it has already expired, so we never accept a
    // late bid on a lot that should be closed.
    await auctionService.closeExpiredOne(input.auctionId);

    const rows = await db
      .select()
      .from(auctions)
      .where(eq(auctions.id, input.auctionId))
      .limit(1);
    const auction = rows[0];
    if (!auction) throw new HttpError(404, 'Auction not found');
    if (auction.status !== 'active') {
      throw new HttpError(409, 'This auction has ended');
    }
    if (auction.sellerId === bidderId) {
      throw new HttpError(403, 'You cannot bid on your own auction');
    }
    if (input.amount <= auction.currentPrice) {
      throw new HttpError(400, `Bid must be higher than ${auction.currentPrice}`);
    }

    const bid: Bid = {
      id: newId(),
      auctionId: input.auctionId,
      bidderId,
      amount: input.amount,
      createdAt: Date.now(),
    };
    await db.insert(bids).values(bid);
    await db
      .update(auctions)
      .set({ currentPrice: input.amount })
      .where(eq(auctions.id, input.auctionId));

    // Return the refreshed detail so the client can update instantly.
    return auctionService.getDetail(input.auctionId);
  },
};
