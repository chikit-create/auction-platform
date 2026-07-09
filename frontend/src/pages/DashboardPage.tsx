import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { auctionApi, apiError } from '../api/client';
import type { AuctionListItem } from '../types';
import { AuctionCard } from '../components/AuctionCard';
import { EmptyState, ErrorNote, FullPageSpinner } from '../components/ui';
import { useAuth } from '../context/AuthContext';

type Tab = 'created' | 'bids';

export function DashboardPage() {
  const { user } = useAuth();
  const [tab, setTab] = useState<Tab>('created');
  const [created, setCreated] = useState<AuctionListItem[]>([]);
  const [bidOn, setBidOn] = useState<AuctionListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([auctionApi.myCreated(), auctionApi.myBids()])
      .then(([c, b]) => {
        setCreated(c);
        setBidOn(b);
      })
      .catch((e) => setError(apiError(e)))
      .finally(() => setLoading(false));
  }, []);

  const list = tab === 'created' ? created : bidOn;

  const tabClass = (t: Tab) =>
    `border-b-2 pb-2 text-sm transition-colors ${
      tab === t ? 'border-accent text-ink' : 'border-transparent text-muted hover:text-ink'
    }`;

  return (
    <div className="container-page py-10 sm:py-14">
      <p className="eyebrow">Dashboard</p>
      <h1 className="mt-2 font-display text-3xl text-ink">Hello, {user?.name}</h1>

      <div className="mt-8 flex gap-6 border-b border-line">
        <button className={tabClass('created')} onClick={() => setTab('created')}>
          My auctions ({created.length})
        </button>
        <button className={tabClass('bids')} onClick={() => setTab('bids')}>
          Bids I've placed ({bidOn.length})
        </button>
      </div>

      <div className="mt-6">
        {loading ? (
          <FullPageSpinner />
        ) : error ? (
          <ErrorNote message={error} />
        ) : list.length === 0 ? (
          tab === 'created' ? (
            <EmptyState
              title="You haven't listed anything yet"
              hint="List your first lot and start receiving bids."
              action={<Link to="/create" className="btn-primary">Create an auction</Link>}
            />
          ) : (
            <EmptyState
              title="No bids yet"
              hint="Find something you like and place your first bid."
              action={<Link to="/" className="btn-primary">Browse auctions</Link>}
            />
          )
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {list.map((a) => (
              <AuctionCard key={a.id} auction={a} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
