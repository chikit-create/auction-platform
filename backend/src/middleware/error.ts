import type { Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';
import { HttpError } from '../utils/http.js';

/** Turns thrown errors into consistent JSON: { error: string, details?: unknown }. */
export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction,
) {
  if (err instanceof ZodError) {
    res.status(400).json({
      error: 'Validation failed',
      details: err.flatten().fieldErrors,
    });
    return;
  }

  if (err instanceof HttpError) {
    res.status(err.status).json({ error: err.message });
    return;
  }

  // Unique-constraint and other known SQLite errors surface as generic messages.
  const message = err instanceof Error ? err.message : 'Unexpected error';
  if (message.includes('UNIQUE constraint failed')) {
    res.status(409).json({ error: 'That value is already taken' });
    return;
  }

  console.error('[error]', err);
  res.status(500).json({ error: 'Internal server error' });
}

/** 404 fallback for unmatched routes. */
export function notFound(_req: Request, res: Response) {
  res.status(404).json({ error: 'Not found' });
}
