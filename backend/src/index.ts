import { createApp } from './app.js';
import { config } from './config/env.js';
import { startAuctionCloser } from './jobs/auctionCloser.js';

const app = createApp();

app.listen(config.port, () => {
  console.log(`API listening on http://localhost:${config.port}`);
  startAuctionCloser();
});
