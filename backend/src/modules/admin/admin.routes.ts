import { Router, type Response } from 'express';
import { asyncHandler } from '../../utils/http.js';
import { requireAuth, requireAdmin } from '../../middleware/auth.js';
import { adminService } from './admin.service.js';

const router = Router();

// Every admin route requires an authenticated administrator.
router.use(requireAuth, requireAdmin);

router.get(
  '/users',
  asyncHandler(async (_req, res: Response) => {
    res.json({ users: await adminService.listUsers() });
  }),
);

router.get(
  '/auctions',
  asyncHandler(async (_req, res: Response) => {
    res.json({ auctions: await adminService.listAuctions() });
  }),
);

router.get(
  '/bids',
  asyncHandler(async (_req, res: Response) => {
    res.json({ bids: await adminService.listBids() });
  }),
);

export const adminRoutes = router;
