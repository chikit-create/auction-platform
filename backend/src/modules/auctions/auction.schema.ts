import { z } from 'zod';

const DAY_MS = 24 * 60 * 60 * 1000;

export const DURATION_PRESETS = {
  '1d': 1 * DAY_MS,
  '3d': 3 * DAY_MS,
  '5d': 5 * DAY_MS,
  '7d': 7 * DAY_MS,
  '14d': 14 * DAY_MS,
} as const;

/**
 * Create-auction input. Comes in as multipart/form-data, so numbers arrive as
 * strings and are coerced. Images are handled separately by the upload
 * middleware, not validated here.
 */
export const createAuctionSchema = z
  .object({
    title: z.string().trim().min(1, 'Title is required').max(140),
    description: z.string().trim().max(5000).optional().default(''),
    condition: z.string().trim().max(60).optional(),
    startingPrice: z.coerce
      .number({ invalid_type_error: 'Starting price must be a number' })
      .positive('Starting price must be greater than 0'),
    duration: z.enum(['1d', '3d', '5d', '7d', '14d', 'custom']),
    // Required only when duration === 'custom'. Accepts an ISO string or epoch ms.
    endsAt: z.union([z.string(), z.coerce.number()]).optional(),
  })
  .superRefine((data, ctx) => {
    if (data.duration === 'custom' && data.endsAt === undefined) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['endsAt'],
        message: 'A custom end time is required',
      });
    }
  });

export type CreateAuctionInput = z.infer<typeof createAuctionSchema>;

/** Resolves the concrete end timestamp (epoch ms) from the chosen duration. */
export function resolveEndsAt(input: CreateAuctionInput, now = Date.now()): number {
  if (input.duration !== 'custom') {
    return now + DURATION_PRESETS[input.duration];
  }
  const raw = input.endsAt!;
  const ts = typeof raw === 'number' ? raw : Date.parse(raw);
  if (Number.isNaN(ts)) {
    throw new Error('Invalid custom end time');
  }
  return ts;
}
