import type {
  AuctionDetail,
  AuctionListItem,
  AdminAuction,
  AdminBid,
  User,
} from '../types';

/**
 * Fully client-side mock of the backend API. Enabled when VITE_USE_MOCK==='true'
 * (see api/client.ts). Lets the app run as a static site with no server or DB —
 * ideal for previewing the product on a phone via GitHub Pages.
 *
 * Data lives in memory: seeded lots persist (remote image URLs), while items you
 * create during a session last until reload. Swapping back to the real backend
 * is a one-line flag change; no page code depends on this file directly.
 */

const HOUR = 60 * 60 * 1000;
const DAY = 24 * HOUR;
const TOKEN_KEY = 'hammer.token'; // mirrors tokenStore in client.ts

const newId = (): string =>
  typeof crypto !== 'undefined' && crypto.randomUUID
    ? crypto.randomUUID()
    : Math.random().toString(36).slice(2);

const wait = <T>(value: T, ms = 220): Promise<T> =>
  new Promise((resolve) => setTimeout(() => resolve(value), ms));

class MockError extends Error {}

// ---- data model ----
interface MockUser extends User {
  password: string;
}
interface MockAuction {
  id: string;
  title: string;
  description: string;
  condition: string | null;
  startingPrice: number;
  currentPrice: number;
  sellerId: string;
  status: 'active' | 'ended';
  mode: string;
  endsAt: number;
  winnerId: string | null;
  createdAt: number;
  images: string[];
}
interface MockBid {
  id: string;
  auctionId: string;
  bidderId: string;
  amount: number;
  createdAt: number;
}

const now = Date.now();
const img = (id: string) =>
  `https://images.unsplash.com/photo-${id}?w=1400&q=80&auto=format&fit=crop`;

// Stable IDs so demo logins and deep links survive reloads.
const users: MockUser[] = [
  { id: 'user-admin', email: 'admin@auction.test', password: 'admin123', name: 'Platform Admin', role: 'admin', createdAt: now },
  { id: 'user-alice', email: 'alice@auction.test', password: 'password123', name: 'Alice Chen', role: 'user', createdAt: now },
  { id: 'user-bob', email: 'bob@auction.test', password: 'password123', name: 'Bob Martins', role: 'user', createdAt: now },
  { id: 'user-nadia', email: 'nadia@auction.test', password: 'password123', name: 'Nadia Rossi', role: 'user', createdAt: now },
  { id: 'user-kenji', email: 'kenji@auction.test', password: 'password123', name: 'Kenji Watanabe', role: 'user', createdAt: now },
];

const auctions: MockAuction[] = [
  { id: 'lot-1', title: 'Rolex Submariner Date — 2021', description: 'Full set, box and papers. Oyster Perpetual, 41mm, unpolished case. A benchmark diver in exceptional condition.', condition: 'Excellent', startingPrice: 8500, currentPrice: 9200, sellerId: 'user-alice', status: 'active', mode: 'public', endsAt: now + 3 * DAY, winnerId: null, createdAt: now - 4 * DAY, images: [img('1523170335258-f5ed11844a49'), img('1587836374828-4dbafa94cf0e')] },
  { id: 'lot-2', title: 'Air Jordan 1 Retro High "Chicago"', description: 'US 10. Deadstock, never worn, original box. One of the most iconic colorways ever produced.', condition: 'Brand new', startingPrice: 600, currentPrice: 780, sellerId: 'user-bob', status: 'active', mode: 'public', endsAt: now + 6 * HOUR, winnerId: null, createdAt: now - 6 * HOUR, images: [img('1552346154-21d32810aba3'), img('1600185365483-26d7a4cc7519')] },
  { id: 'lot-3', title: 'Hermès Kelly 28 — Togo Leather', description: 'Gold hardware, Etoupe. Excellent condition with dust bag. A timeless collector\u2019s piece.', condition: 'Very good', startingPrice: 12000, currentPrice: 12000, sellerId: 'user-nadia', status: 'active', mode: 'public', endsAt: now + 7 * DAY, winnerId: null, createdAt: now - 2 * DAY, images: [img('1584917865442-de89df76afd3')] },
  { id: 'lot-4', title: 'Omega Speedmaster Professional "Moonwatch"', description: 'Hesalite crystal, manual wind caliber 3861. Serviced 2023. The watch worn on the Moon.', condition: 'Excellent', startingPrice: 4200, currentPrice: 5100, sellerId: 'user-bob', status: 'active', mode: 'public', endsAt: now + 2 * DAY, winnerId: null, createdAt: now - 3 * DAY, images: [img('1548171915-e79a380a2a4b')] },
  { id: 'lot-5', title: 'Nike Dunk Low "Panda"', description: 'US 9.5. Worn twice, near-mint. Black and white, the everyday grail.', condition: 'Like new', startingPrice: 180, currentPrice: 240, sellerId: 'user-kenji', status: 'active', mode: 'public', endsAt: now + 10 * HOUR, winnerId: null, createdAt: now - 10 * HOUR, images: [img('1595950653106-6c9ebd614d3a'), img('1608231387042-66d1773070a5')] },
  { id: 'lot-6', title: 'Chanel Classic Flap Medium — Caviar', description: 'Black caviar leather, gold hardware. Full set with authenticity card. Light, even patina.', condition: 'Good', startingPrice: 6500, currentPrice: 7300, sellerId: 'user-alice', status: 'active', mode: 'public', endsAt: now + 1 * DAY, winnerId: null, createdAt: now - 5 * DAY, images: [img('1591561954557-26941169b49e'), img('1566150905458-1bf1fc113f0d')] },
  { id: 'lot-7', title: 'Patek Philippe Nautilus 5711 — Blue Dial', description: 'The holy grail of steel sports watches. Complete set, 2019. Investment-grade condition.', condition: 'Excellent', startingPrice: 90000, currentPrice: 104000, sellerId: 'user-nadia', status: 'active', mode: 'public', endsAt: now + 5 * DAY, winnerId: null, createdAt: now - 1 * DAY, images: [img('1524592094714-0f0654e20314'), img('1533139502658-0198f920d8e8')] },
  { id: 'lot-8', title: 'New Balance 990v3 — Made in USA', description: 'US 10.5. Grey suede, worn a handful of times. The quiet-luxury sneaker.', condition: 'Very good', startingPrice: 150, currentPrice: 195, sellerId: 'user-kenji', status: 'active', mode: 'public', endsAt: now + 3 * DAY, winnerId: null, createdAt: now - 2 * HOUR, images: [img('1600269452121-4f2416e55c28')] },
  { id: 'lot-9', title: 'Louis Vuitton Neverfull MM — Monogram', description: 'Classic monogram canvas, beige interior. Everyday tote in very good condition with minor wear.', condition: 'Good', startingPrice: 900, currentPrice: 1150, sellerId: 'user-bob', status: 'active', mode: 'public', endsAt: now + 4 * HOUR, winnerId: null, createdAt: now - 18 * HOUR, images: [img('1548036328-c9fa89d128fa')] },
  { id: 'lot-10', title: 'Vintage Leica M3 — 1957', description: 'Double stroke, working meter-less body. A grail for film photographers and collectors.', condition: 'Good', startingPrice: 2000, currentPrice: 2350, sellerId: 'user-alice', status: 'ended', mode: 'public', endsAt: now - 1 * DAY, winnerId: 'user-bob', createdAt: now - 12 * DAY, images: [img('1516724562728-afc824a36e84')] },
];

const bids: MockBid[] = [
  { id: newId(), auctionId: 'lot-1', bidderId: 'user-bob', amount: 8800, createdAt: now - 2 * HOUR },
  { id: newId(), auctionId: 'lot-1', bidderId: 'user-nadia', amount: 9200, createdAt: now - 1 * HOUR },
  { id: newId(), auctionId: 'lot-2', bidderId: 'user-alice', amount: 700, createdAt: now - 5 * HOUR },
  { id: newId(), auctionId: 'lot-2', bidderId: 'user-kenji', amount: 780, createdAt: now - 30 * 60 * 1000 },
  { id: newId(), auctionId: 'lot-4', bidderId: 'user-alice', amount: 4600, createdAt: now - 8 * HOUR },
  { id: newId(), auctionId: 'lot-4', bidderId: 'user-nadia', amount: 5100, createdAt: now - 2 * HOUR },
  { id: newId(), auctionId: 'lot-5', bidderId: 'user-bob', amount: 240, createdAt: now - 3 * HOUR },
  { id: newId(), auctionId: 'lot-6', bidderId: 'user-nadia', amount: 6900, createdAt: now - 20 * HOUR },
  { id: newId(), auctionId: 'lot-6', bidderId: 'user-kenji', amount: 7300, createdAt: now - 5 * HOUR },
  { id: newId(), auctionId: 'lot-7', bidderId: 'user-alice', amount: 98000, createdAt: now - 12 * HOUR },
  { id: newId(), auctionId: 'lot-7', bidderId: 'user-bob', amount: 104000, createdAt: now - 3 * HOUR },
  { id: newId(), auctionId: 'lot-9', bidderId: 'user-nadia', amount: 1000, createdAt: now - 10 * HOUR },
  { id: newId(), auctionId: 'lot-9', bidderId: 'user-kenji', amount: 1150, createdAt: now - 2 * HOUR },
  { id: newId(), auctionId: 'lot-10', bidderId: 'user-bob', amount: 2350, createdAt: now - 2 * DAY },
];

// ---- helpers ----
const publicUser = (u: MockUser): User => {
  const { password: _pw, ...rest } = u;
  return rest;
};
const findUser = (id: string) => users.find((u) => u.id === id);
const userName = (id: string) => findUser(id)?.name ?? 'Unknown';
const currentUserId = (): string | null => {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
};
const requireUserId = (): string => {
  const id = currentUserId();
  if (!id || !findUser(id)) throw new MockError('Authentication required');
  return id;
};

/** Close any expired auctions and assign winners (mirrors the backend job). */
function closeExpired() {
  const t = Date.now();
  for (const a of auctions) {
    if (a.status === 'active' && a.endsAt < t) {
      const top = bids
        .filter((b) => b.auctionId === a.id)
        .sort((x, y) => y.amount - x.amount)[0];
      a.status = 'ended';
      a.winnerId = top?.bidderId ?? null;
    }
  }
}

const bidsFor = (id: string) => bids.filter((b) => b.auctionId === id).length;

function toListItem(a: MockAuction): AuctionListItem {
  return {
    id: a.id, title: a.title, description: a.description,
    startingPrice: a.startingPrice, currentPrice: a.currentPrice,
    sellerId: a.sellerId, sellerName: userName(a.sellerId),
    status: a.status, mode: a.mode, endsAt: a.endsAt, winnerId: a.winnerId,
    createdAt: a.createdAt, image: a.images[0] ?? null, bidCount: bidsFor(a.id),
  };
}

function toDetail(a: MockAuction): AuctionDetail {
  const history = bids
    .filter((b) => b.auctionId === a.id)
    .sort((x, y) => y.amount - x.amount)
    .map((b) => ({ id: b.id, amount: b.amount, bidderName: userName(b.bidderId), createdAt: b.createdAt }));
  return {
    id: a.id, title: a.title, description: a.description, condition: a.condition,
    startingPrice: a.startingPrice, currentPrice: a.currentPrice,
    sellerId: a.sellerId, sellerName: userName(a.sellerId),
    status: a.status, mode: a.mode, endsAt: a.endsAt, winnerId: a.winnerId,
    createdAt: a.createdAt, images: a.images, bidCount: history.length, bids: history,
  };
}

const findAuction = (id: string) => {
  const a = auctions.find((x) => x.id === id);
  if (!a) throw new MockError('Auction not found');
  return a;
};

// ---- API surface (mirrors client.ts) ----
export const mockAuthApi = {
  async register(body: { name: string; email: string; password: string }) {
    const email = body.email.trim().toLowerCase();
    if (users.some((u) => u.email === email)) {
      throw new MockError('An account with that email already exists');
    }
    const user: MockUser = { id: newId(), email, password: body.password, name: body.name.trim(), role: 'user', createdAt: Date.now() };
    users.push(user);
    return wait({ token: user.id, user: publicUser(user) });
  },
  async login(body: { email: string; password: string }) {
    const email = body.email.trim().toLowerCase();
    const existing = users.find((u) => u.email === email);
    if (existing) {
      if (existing.password !== body.password) throw new MockError('Invalid email or password');
      return wait({ token: existing.id, user: publicUser(existing) });
    }
    // Frictionless demo: unknown emails create a guest account on the fly.
    const user: MockUser = { id: newId(), email, password: body.password, name: email.split('@')[0], role: 'user', createdAt: Date.now() };
    users.push(user);
    return wait({ token: user.id, user: publicUser(user) });
  },
  async logout() {
    return wait({ success: true });
  },
  async me() {
    const u = findUser(requireUserId());
    if (!u) throw new MockError('User not found');
    return wait(publicUser(u));
  },
};

export const mockAuctionApi = {
  async listActive(): Promise<AuctionListItem[]> {
    closeExpired();
    return wait(
      auctions.filter((a) => a.status === 'active').sort((x, y) => x.endsAt - y.endsAt).map(toListItem),
    );
  },
  async detail(id: string): Promise<AuctionDetail> {
    closeExpired();
    return wait(toDetail(findAuction(id)));
  },
  async create(form: FormData): Promise<AuctionDetail> {
    const uid = requireUserId();
    const duration = String(form.get('duration') ?? '3d');
    const presets: Record<string, number> = { '1d': 1, '3d': 3, '5d': 5, '7d': 7, '14d': 14 };
    const endsAt =
      duration === 'custom'
        ? Number(form.get('endsAt'))
        : Date.now() + (presets[duration] ?? 3) * DAY;
    const files = form.getAll('images').filter((f): f is File => f instanceof File);
    const images = files.map((f) => URL.createObjectURL(f));
    const startingPrice = Number(form.get('startingPrice') ?? 0);
    const a: MockAuction = {
      id: newId(), title: String(form.get('title') ?? ''), description: String(form.get('description') ?? ''),
      condition: form.get('condition') ? String(form.get('condition')) : null,
      startingPrice, currentPrice: startingPrice, sellerId: uid,
      status: 'active', mode: 'public', endsAt, winnerId: null, createdAt: Date.now(), images,
    };
    auctions.unshift(a);
    return wait(toDetail(a));
  },
  async myCreated(): Promise<AuctionListItem[]> {
    const uid = requireUserId();
    closeExpired();
    return wait(auctions.filter((a) => a.sellerId === uid).sort((x, y) => y.createdAt - x.createdAt).map(toListItem));
  },
  async myBids(): Promise<AuctionListItem[]> {
    const uid = requireUserId();
    closeExpired();
    const ids = new Set(bids.filter((b) => b.bidderId === uid).map((b) => b.auctionId));
    return wait(auctions.filter((a) => ids.has(a.id)).sort((x, y) => y.endsAt - x.endsAt).map(toListItem));
  },
};

export const mockBidApi = {
  async place(auctionId: string, amount: number): Promise<AuctionDetail> {
    const uid = requireUserId();
    closeExpired();
    const a = findAuction(auctionId);
    if (a.status !== 'active') throw new MockError('This auction has ended');
    if (a.sellerId === uid) throw new MockError('You cannot bid on your own auction');
    if (amount <= a.currentPrice) throw new MockError(`Bid must be higher than ${a.currentPrice}`);
    bids.push({ id: newId(), auctionId, bidderId: uid, amount, createdAt: Date.now() });
    a.currentPrice = amount;
    return wait(toDetail(a));
  },
};

export const mockAdminApi = {
  async users(): Promise<User[]> {
    return wait(users.map(publicUser));
  },
  async auctions(): Promise<AdminAuction[]> {
    closeExpired();
    return wait(
      auctions.map((a) => ({
        id: a.id, title: a.title, status: a.status, startingPrice: a.startingPrice,
        currentPrice: a.currentPrice, endsAt: a.endsAt, createdAt: a.createdAt,
        winnerId: a.winnerId, sellerName: userName(a.sellerId),
      })),
    );
  },
  async bids(): Promise<AdminBid[]> {
    return wait(
      [...bids].sort((x, y) => y.createdAt - x.createdAt).map((b) => ({
        id: b.id, amount: b.amount, createdAt: b.createdAt, auctionId: b.auctionId,
        auctionTitle: auctions.find((a) => a.id === b.auctionId)?.title ?? '—',
        bidderName: userName(b.bidderId),
      })),
    );
  },
};
