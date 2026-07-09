import path from 'node:path';
import express from 'express';
import cors from 'cors';
import { config } from './config/env.js';
import { errorHandler, notFound } from './middleware/error.js';
import { authRoutes } from './modules/auth/auth.routes.js';
import { auctionRoutes } from './modules/auctions/auction.routes.js';
import { bidRoutes } from './modules/bids/bid.routes.js';
import { userRoutes } from './modules/users/user.routes.js';
import { adminRoutes } from './modules/admin/admin.routes.js';

export function createApp() {
  const app = express();

  app.use(cors({ origin: config.clientOrigin }));
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // Serve uploaded images.
  app.use('/uploads', express.static(path.resolve(process.cwd(), config.uploadsDir)));

  app.get('/api/health', (_req, res) => res.json({ status: 'ok' }));

  app.use('/api/auth', authRoutes);
  app.use('/api/auctions', auctionRoutes);
  app.use('/api/bids', bidRoutes);
  app.use('/api/users', userRoutes);
  app.use('/api/admin', adminRoutes);

  app.use(notFound);
  app.use(errorHandler);

  return app;
}
