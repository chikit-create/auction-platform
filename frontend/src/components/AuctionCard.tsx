import { Link } from 'react-router-dom';
import type { AuctionListItem } from '../types';
import { formatPrice } from '../lib/format';
import { Countdown } from './Countdown';

export function AuctionCard({ auction }: { auction: AuctionListItem }) {
  const ended = auction.status === 'ended';

  return (
    <Link
      to={`/auctions/${auction.id}`}
      className="group flex flex-col overflow-hidden rounded-lg border border-line bg-surface shadow-card transition-shadow hover:shadow-[0_2px_4px_rgba(26,23,18,0.06),0_16px_40px_-16px_rgba(26,23,18,0.24)]"
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-ink/5">
        {auction.image ? (
          <img
            src={auction.image}
            alt={auction.title}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-muted">
            No image
          </div>
        )}
        <span className={`absolute left-3 top-3 ${ended ? 'pill-ended' : 'pill-live'}`}>
          {ended ? 'Ended' : 'Live'}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <h3 className="line-clamp-2 font-display text-lg leading-snug text-ink">
          {auction.title}
        </h3>
        <p className="mt-1 text-xs text-muted">{auction.sellerName}</p>

        <div className="mt-4 flex items-end justify-between border-t border-line pt-3">
          <div>
            <div className="eyebrow">{ended ? 'Final bid' : 'Current bid'}</div>
            <div className="tnum mt-0.5 font-mono text-lg text-ink">
              {formatPrice(auction.currentPrice)}
            </div>
          </div>
          <div className="text-right">
            <div className="eyebrow">{ended ? 'Closed' : 'Ends in'}</div>
            <div className="mt-0.5 font-mono text-sm">
              <Countdown endsAt={auction.endsAt} />
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
}
