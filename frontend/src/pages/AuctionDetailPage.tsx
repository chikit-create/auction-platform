import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { auctionApi, bidApi, apiError } from '../api/client';
import type { AuctionDetail } from '../types';
import { useAuth } from '../context/AuthContext';
import { Countdown } from '../components/Countdown';
import { ErrorNote, FullPageSpinner, Spinner } from '../components/ui';
import { formatPrice, formatDate } from '../lib/format';

export function AuctionDetailPage() {
  const { id = '' } = useParams();
  const { user } = useAuth();

  const [auction, setAuction] = useState<AuctionDetail | null>(null);
  const [activeImage, setActiveImage] = useState(0);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  const [amount, setAmount] = useState('');
  const [bidError, setBidError] = useState('');
  const [bidBusy, setBidBusy] = useState(false);

  const load = () =>
    auctionApi
      .detail(id)
      .then((a) => {
        setAuction(a);
        setActiveImage(0);
      })
      .catch((e) => setLoadError(apiError(e)))
      .finally(() => setLoading(false));

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const placeBid = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auction) return;
    setBidError('');
    setBidBusy(true);
    try {
      const updated = await bidApi.place(auction.id, Number(amount));
      setAuction(updated); // current price + history update immediately
      setAmount('');
    } catch (err) {
      setBidError(apiError(err));
    } finally {
      setBidBusy(false);
    }
  };

  if (loading) return <FullPageSpinner />;
  if (loadError) return <div className="container-page py-14"><ErrorNote message={loadError} /></div>;
  if (!auction) return null;

  const ended = auction.status === 'ended';
  const isSeller = user?.id === auction.sellerId;
  const minNext = auction.currentPrice + 1;
  const wonByMe = ended && auction.winnerId && auction.winnerId === user?.id;

  return (
    <div className="container-page py-8 sm:py-12">
      <Link to="/" className="btn-ghost mb-4 -ml-3">← All auctions</Link>

      <div className="grid gap-8 lg:grid-cols-2">
        {/* Gallery */}
        <div>
          <div className="aspect-[4/3] overflow-hidden rounded-lg border border-line bg-ink/5">
            {auction.images[activeImage] ? (
              <img src={auction.images[activeImage]} alt={auction.title}
                className="h-full w-full object-cover" />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-muted">No image</div>
            )}
          </div>
          {auction.images.length > 1 && (
            <div className="mt-3 flex gap-2">
              {auction.images.map((img, i) => (
                <button key={img} onClick={() => setActiveImage(i)}
                  className={`h-16 w-16 overflow-hidden rounded border ${
                    i === activeImage ? 'border-ink' : 'border-line'
                  }`}>
                  <img src={img} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Details + bidding */}
        <div>
          <span className={ended ? 'pill-ended' : 'pill-live'}>{ended ? 'Ended' : 'Live'}</span>
          <h1 className="mt-3 font-display text-3xl leading-tight text-ink">{auction.title}</h1>
          <p className="mt-1.5 text-sm text-muted">
            Sold by <span className="text-ink">{auction.sellerName}</span>
            {auction.condition && (
              <span className="ml-2 rounded-full border border-line px-2 py-0.5 text-xs text-ink">
                {auction.condition}
              </span>
            )}
          </p>

          <div className="mt-6 rounded-lg border border-line bg-surface p-5">
            <div className="flex items-end justify-between">
              <div>
                <div className="eyebrow">{ended ? 'Winning bid' : 'Current bid'}</div>
                <div className="tnum mt-1 font-mono text-3xl text-ink">
                  {formatPrice(auction.currentPrice)}
                </div>
                <div className="mt-1 text-xs text-muted">
                  {auction.bidCount} {auction.bidCount === 1 ? 'bid' : 'bids'} · started at{' '}
                  {formatPrice(auction.startingPrice)}
                </div>
              </div>
              <div className="text-right">
                <div className="eyebrow">{ended ? 'Closed' : 'Ends in'}</div>
                <div className="mt-1 font-mono text-lg"><Countdown endsAt={auction.endsAt} /></div>
              </div>
            </div>

            <div className="mt-5 border-t border-line pt-5">
              {ended ? (
                <div className="text-sm">
                  {wonByMe ? (
                    <p className="font-medium text-accent">You won this auction. Congratulations.</p>
                  ) : auction.winnerId ? (
                    <p className="text-muted">This auction has ended.</p>
                  ) : (
                    <p className="text-muted">This auction ended with no bids.</p>
                  )}
                </div>
              ) : !user ? (
                <div className="text-sm text-muted">
                  <Link to="/login" className="text-accent hover:underline">Log in</Link> to place a bid.
                </div>
              ) : isSeller ? (
                <p className="text-sm text-muted">You can't bid on your own auction.</p>
              ) : (
                <form onSubmit={placeBid} className="space-y-3">
                  {bidError && <ErrorNote message={bidError} />}
                  <label className="label" htmlFor="bid">Your bid (min {formatPrice(minNext)})</label>
                  <div className="flex gap-2">
                    <input id="bid" className="input tnum font-mono" type="number"
                      min={minNext} step="1" value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      placeholder={String(minNext)} required />
                    <button className="btn-primary shrink-0" disabled={bidBusy}>
                      {bidBusy ? <Spinner /> : 'Place bid'}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>

          {auction.description && (
            <div className="mt-6">
              <h2 className="eyebrow mb-2">Description</h2>
              <p className="whitespace-pre-line text-sm leading-relaxed text-ink/80">
                {auction.description}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Bid history */}
      <div className="mt-10">
        <h2 className="mb-3 font-display text-xl text-ink">Bid history</h2>
        {auction.bids.length === 0 ? (
          <p className="text-sm text-muted">No bids yet — be the first.</p>
        ) : (
          <div className="overflow-hidden rounded-lg border border-line">
            <table className="w-full text-sm">
              <thead className="bg-bone text-left text-xs uppercase tracking-wide text-muted">
                <tr>
                  <th className="px-4 py-2.5 font-medium">Bidder</th>
                  <th className="px-4 py-2.5 font-medium">Amount</th>
                  <th className="hidden px-4 py-2.5 font-medium sm:table-cell">Time</th>
                </tr>
              </thead>
              <tbody>
                {auction.bids.map((b, i) => (
                  <tr key={b.id} className="border-t border-line">
                    <td className="px-4 py-2.5 text-ink">
                      {b.bidderName}
                      {i === 0 && !ended && <span className="ml-2 pill-live">Highest</span>}
                    </td>
                    <td className="tnum px-4 py-2.5 font-mono text-ink">{formatPrice(b.amount)}</td>
                    <td className="hidden px-4 py-2.5 text-muted sm:table-cell">{formatDate(b.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
