import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { auctionApi, apiError } from '../api/client';
import type { AuctionListItem } from '../types';
import { AuctionCard } from '../components/AuctionCard';
import { EmptyState, ErrorNote, FullPageSpinner } from '../components/ui';
import { useAuth } from '../context/AuthContext';

export function HomePage() {
  const { user } = useAuth();
  const [auctions, setAuctions] = useState<AuctionListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    auctionApi
      .listActive()
      .then(setAuctions)
      .catch((e) => setError(apiError(e)))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      {/* Hero: the thesis of an auction house is the promise of the exceptional. */}
      <section className="border-b border-line">
        <div className="container-page grid gap-8 py-14 sm:py-20 md:grid-cols-[1.2fr_1fr] md:items-end">
          <div>
            <p className="eyebrow">Live auctions · watches · sneakers · collectibles</p>
            <h1 className="mt-4 font-display text-4xl leading-[1.05] text-ink sm:text-6xl">
              Bid on the
              <br />
              exceptional.
            </h1>
            <p className="mt-5 max-w-md text-muted">
              A curated marketplace for luxury goods and rare finds. Every lot is
              timed — when the clock hits zero, the highest bid wins.
            </p>
            <div className="mt-7 flex gap-3">
              <a href="#lots" className="btn-dark">
                Browse lots
              </a>
              <Link to={user ? '/create' : '/register'} className="btn-outline">
                {user ? 'Sell an item' : 'Start selling'}
              </Link>
            </div>
          </div>
          <div className="hidden border-l border-line pl-8 md:block">
            <dl className="space-y-5">
              <div>
                <dt className="eyebrow">Open lots</dt>
                <dd className="tnum font-mono text-3xl text-ink">
                  {loading ? '—' : String(auctions.length).padStart(2, '0')}
                </dd>
              </div>
              <div>
                <dt className="eyebrow">Format</dt>
                <dd className="font-display text-2xl text-ink">Public ascending</dd>
              </div>
            </dl>
          </div>
        </div>
      </section>

      <section id="lots" className="container-page py-10 sm:py-14">
        <div className="mb-6 flex items-center justify-between">
          <h2 className="font-display text-2xl text-ink">Live now</h2>
        </div>

        {loading ? (
          <FullPageSpinner />
        ) : error ? (
          <ErrorNote message={error} />
        ) : auctions.length === 0 ? (
          <EmptyState
            title="No live auctions right now"
            hint="Be the first to list a lot — it takes less than a minute."
            action={
              <Link to={user ? '/create' : '/register'} className="btn-primary">
                {user ? 'Create an auction' : 'Sign up to sell'}
              </Link>
            }
          />
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {auctions.map((a) => (
              <AuctionCard key={a.id} auction={a} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
