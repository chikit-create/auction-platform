import { Router, type Response } from 'express';
import { asyncHandler } from '../../utils/http.js';
import { requireAuth, type AuthedRequest } from '../../middleware/auth.js';
import { bidService } from './bid.service.js';

const router = Router();

// Authenticated: place a bid. Body: { auctionId, amount }.
router.post(
  '/',
  requireAuth,
  asyncHandler(async (req: AuthedRequest, res: Response) => {
    const auction = await bidService.place(req.user!.sub, req.body);
    res.status(201).json({ auction });
  }),
);

export const bidRoutes = router;
