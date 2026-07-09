import { Router, type Response } from 'express';
import { asyncHandler } from '../../utils/http.js';
import { requireAuth, type AuthedRequest } from '../../middleware/auth.js';
import { auctionService } from '../auctions/auction.service.js';

const router = Router();

// Auctions the current user created.
router.get(
  '/me/auctions',
  requireAuth,
  asyncHandler(async (req: AuthedRequest, res: Response) => {
    const auctions = await auctionService.listBySeller(req.user!.sub);
    res.json({ auctions });
  }),
);

// Auctions the current user has bid on.
router.get(
  '/me/bids',
  requireAuth,
  asyncHandler(async (req: AuthedRequest, res: Response) => {
    const auctions = await auctionService.listBidOn(req.user!.sub);
    res.json({ auctions });
  }),
);

export const userRoutes = router;
