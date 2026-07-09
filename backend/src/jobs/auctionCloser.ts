import { auctionService } from '../modules/auctions/auction.service.js';

const INTERVAL_MS = 30_000; // check every 30 seconds

/**
 * Periodically closes auctions whose end time has passed. This is a safety net;
 * auctions are also closed lazily whenever they are read or bid on, so expiry
 * is handled correctly even if the process was down at the exact end time.
 */
export function startAuctionCloser() {
  const tick = async () => {
    try {
      const closed = await auctionService.closeExpired();
      if (closed > 0) console.log(`[auction-closer] closed ${closed} auction(s)`);
    } catch (err) {
      console.error('[auction-closer] error', err);
    }
  };

  void tick(); // run once at startup
  const timer = setInterval(tick, INTERVAL_MS);
  timer.unref?.(); // don't keep the process alive solely for this timer
  return () => clearInterval(timer);
}
