import type { Request, Response, NextFunction } from 'express';
import { verifyToken, type TokenPayload } from '../utils/auth.js';
import { HttpError } from '../utils/http.js';

/** Authenticated user attached to the request by `requireAuth`. */
export interface AuthedRequest extends Request {
  user?: TokenPayload;
}

/** Reads and verifies the Bearer token; rejects if missing/invalid. */
export function requireAuth(req: AuthedRequest, _res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) {
    throw new HttpError(401, 'Authentication required');
  }
  try {
    req.user = verifyToken(header.slice('Bearer '.length));
    next();
  } catch {
    throw new HttpError(401, 'Invalid or expired token');
  }
}

/** Optional auth: attaches user if a valid token is present, otherwise continues. */
export function optionalAuth(req: AuthedRequest, _res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  if (header?.startsWith('Bearer ')) {
    try {
      req.user = verifyToken(header.slice('Bearer '.length));
    } catch {
      /* ignore invalid token for optional routes */
    }
  }
  next();
}

/** Requires an authenticated admin. Must run after `requireAuth`. */
export function requireAdmin(req: AuthedRequest, _res: Response, next: NextFunction) {
  if (req.user?.role !== 'admin') {
    throw new HttpError(403, 'Administrator access required');
  }
  next();
}
