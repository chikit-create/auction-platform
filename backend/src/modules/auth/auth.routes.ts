import { Router, type Response } from 'express';
import { asyncHandler, HttpError } from '../../utils/http.js';
import { requireAuth, type AuthedRequest } from '../../middleware/auth.js';
import { registerSchema, loginSchema } from './auth.schema.js';
import { authService } from './auth.service.js';

const router = Router();

router.post(
  '/register',
  asyncHandler(async (req, res: Response) => {
    const input = registerSchema.parse(req.body);
    const result = await authService.register(input);
    res.status(201).json(result);
  }),
);

router.post(
  '/login',
  asyncHandler(async (req, res: Response) => {
    const input = loginSchema.parse(req.body);
    const result = await authService.login(input);
    res.json(result);
  }),
);

// Stateless JWT: logout is client-side (drop the token). Endpoint provided so
// the client has one place to call, and for future token-revocation support.
router.post('/logout', (_req, res: Response) => {
  res.json({ success: true });
});

router.get(
  '/me',
  requireAuth,
  asyncHandler(async (req: AuthedRequest, res: Response) => {
    const user = await authService.getById(req.user!.sub);
    if (!user) throw new HttpError(404, 'User not found');
    res.json({ user });
  }),
);

export const authRoutes = router;
