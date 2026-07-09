import { z } from 'zod';

export const placeBidSchema = z.object({
  auctionId: z.string().min(1, 'Auction is required'),
  amount: z.coerce
    .number({ invalid_type_error: 'Bid amount must be a number' })
    .positive('Bid amount must be greater than 0'),
});

export type PlaceBidInput = z.infer<typeof placeBidSchema>;
