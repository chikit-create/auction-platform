import { useEffect, useState } from 'react';
import { adminApi, apiError } from '../api/client';
import type { AdminAuction, AdminBid, User } from '../types';
import { ErrorNote, FullPageSpinner } from '../components/ui';
import { formatPrice, formatDate } from '../lib/format';

type Tab = 'users' | 'auctions' | 'bids';

export function AdminPage() {
  const [tab, setTab] = useState<Tab>('users');
  const [users, setUsers] = useState<User[]>([]);
  const [auctions, setAuctions] = useState<AdminAuction[]>([]);
  const [bids, setBids] = useState<AdminBid[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([adminApi.users(), adminApi.auctions(), adminApi.bids()])
      .then(([u, a, b]) => {
        setUsers(u);
        setAuctions(a);
        setBids(b);
      })
      .catch((e) => setError(apiError(e)))
      .finally(() => setLoading(false));
  }, []);

  const tabClass = (t: Tab) =>
    `border-b-2 pb-2 text-sm transition-colors ${
      tab === t ? 'border-accent text-ink' : 'border-transparent text-muted hover:text-ink'
    }`;

  return (
    <div className="container-page py-10 sm:py-14">
      <p className="eyebrow">Administration</p>
      <h1 className="mt-2 font-display text-3xl text-ink">Platform overview</h1>

      <div className="mt-8 flex gap-6 border-b border-line">
        <button className={tabClass('users')} onClick={() => setTab('users')}>Users ({users.length})</button>
        <button className={tabClass('auctions')} onClick={() => setTab('auctions')}>Auctions ({auctions.length})</button>
        <button className={tabClass('bids')} onClick={() => setTab('bids')}>Bids ({bids.length})</button>
      </div>

      <div className="mt-6">
        {loading ? (
          <FullPageSpinner />
        ) : error ? (
          <ErrorNote message={error} />
        ) : (
          <div className="overflow-x-auto rounded-lg border border-line">
            {tab === 'users' && (
              <Table head={['Name', 'Email', 'Role', 'Joined']}
                rows={users.map((u) => [
                  u.name, u.email,
                  <span key="r" className={u.role === 'admin' ? 'pill-live' : 'pill-ended'}>{u.role}</span>,
                  formatDate(u.createdAt),
                ])} />
            )}
            {tab === 'auctions' && (
              <Table head={['Title', 'Seller', 'Status', 'Current', 'Ends']}
                rows={auctions.map((a) => [
                  a.title, a.sellerName,
                  <span key="s" className={a.status === 'active' ? 'pill-live' : 'pill-ended'}>{a.status}</span>,
                  <span key="p" className="tnum font-mono">{formatPrice(a.currentPrice)}</span>,
                  formatDate(a.endsAt),
                ])} />
            )}
            {tab === 'bids' && (
              <Table head={['Bidder', 'Auction', 'Amount', 'Time']}
                rows={bids.map((b) => [
                  b.bidderName, b.auctionTitle,
                  <span key="a" className="tnum font-mono">{formatPrice(b.amount)}</span>,
                  formatDate(b.createdAt),
                ])} />
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function Table({ head, rows }: { head: string[]; rows: React.ReactNode[][] }) {
  return (
    <table className="w-full text-sm">
      <thead className="bg-bone text-left text-xs uppercase tracking-wide text-muted">
        <tr>{head.map((h) => <th key={h} className="px-4 py-2.5 font-medium">{h}</th>)}</tr>
      </thead>
      <tbody>
        {rows.length === 0 ? (
          <tr><td className="px-4 py-6 text-muted" colSpan={head.length}>Nothing here yet.</td></tr>
        ) : (
          rows.map((cells, i) => (
            <tr key={i} className="border-t border-line">
              {cells.map((c, j) => <td key={j} className="px-4 py-2.5 text-ink">{c}</td>)}
            </tr>
          ))
        )}
      </tbody>
    </table>
  );
}
