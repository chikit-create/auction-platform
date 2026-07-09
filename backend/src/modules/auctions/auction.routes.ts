import { Router, type Response } from 'express';
import { asyncHandler } from '../../utils/http.js';
import { requireAuth, type AuthedRequest } from '../../middleware/auth.js';
import { uploadImages, publicUrlFor } from '../../middleware/upload.js';
import { auctionService } from './auction.service.js';

const router = Router();

// Public: list all active auctions (home page).
router.get(
  '/',
  asyncHandler(async (_req, res: Response) => {
    const items = await auctionService.listActive();
    res.json({ auctions: items });
  }),
);

// Public: auction detail with images, seller, and bid history.
router.get(
  '/:id',
  asyncHandler(async (req, res: Response) => {
    const auction = await auctionService.getDetail(req.params.id);
    res.json({ auction });
  }),
);

// Authenticated: create an auction with uploaded images.
router.post(
  '/',
  requireAuth,
  uploadImages,
  asyncHandler(async (req: AuthedRequest, res: Response) => {
    const files = (req.files as Express.Multer.File[] | undefined) ?? [];
    const imageUrls = files.map((f) => publicUrlFor(f.filename));
    const auction = await auctionService.create(req.user!.sub, req.body, imageUrls);
    res.status(201).json({ auction });
  }),
);

export const auctionRoutes = router;
