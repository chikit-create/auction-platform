import bcrypt from 'bcryptjs';
import { db, libsql } from './client.js';
import { users, auctions, auctionImages, bids } from './schema.js';
import { newId } from '../utils/auth.js';

const DAY = 24 * 60 * 60 * 1000;
const HOUR = 60 * 60 * 1000;
const now = Date.now();

async function reset() {
  // Clear in FK-safe order.
  await db.delete(bids);
  await db.delete(auctionImages);
  await db.delete(auctions);
  await db.delete(users);
}

async function main() {
  await reset();

  const hash = (pw: string) => bcrypt.hashSync(pw, 10);

  const admin = { id: newId(), email: 'admin@auction.test', passwordHash: hash('admin123'), name: 'Platform Admin', role: 'admin' as const, createdAt: now };
  const alice = { id: newId(), email: 'alice@auction.test', passwordHash: hash('password123'), name: 'Alice Chen', role: 'user' as const, createdAt: now };
  const bob = { id: newId(), email: 'bob@auction.test', passwordHash: hash('password123'), name: 'Bob Martins', role: 'user' as const, createdAt: now };
  const nadia = { id: newId(), email: 'nadia@auction.test', passwordHash: hash('password123'), name: 'Nadia Rossi', role: 'user' as const, createdAt: now };
  const kenji = { id: newId(), email: 'kenji@auction.test', passwordHash: hash('password123'), name: 'Kenji Watanabe', role: 'user' as const, createdAt: now };

  await db.insert(users).values([admin, alice, bob, nadia, kenji]);

  const img = (id: string) => `https://images.unsplash.com/photo-${id}?w=1400&q=80&auto=format&fit=crop`;

  type Seed = {
    title: string; description: string; condition?: string; start: number; current: number;
    seller: string; createdAt: number; endsAt: number; status?: 'active' | 'ended'; winner?: string | null;
    images: string[];
    bids?: Array<{ bidder: string; amount: number; at: number }>;
  };

  // A curated, realistic catalogue across the three v1 categories.
  const seeds: Seed[] = [
    {
      title: 'Rolex Submariner Date — 2021',
      description: 'Full set, box and papers. Oyster Perpetual, 41mm, unpolished case. A benchmark diver in exceptional condition.',
      condition: 'Excellent', start: 8500, current: 9200, seller: alice.id, createdAt: now - 4 * DAY, endsAt: now + 3 * DAY,
      images: [img('1523170335258-f5ed11844a49'), img('1587836374828-4dbafa94cf0e')],
      bids: [{ bidder: bob.id, amount: 8800, at: now - 2 * HOUR }, { bidder: nadia.id, amount: 9200, at: now - 1 * HOUR }],
    },
    {
      title: 'Air Jordan 1 Retro High "Chicago"',
      description: 'US 10. Deadstock, never worn, original box. One of the most iconic colorways ever produced.',
      condition: 'Brand new', start: 600, current: 780, seller: bob.id, createdAt: now - 6 * HOUR, endsAt: now + 6 * HOUR,
      images: [img('1552346154-21d32810aba3'), img('1600185365483-26d7a4cc7519')],
      bids: [{ bidder: alice.id, amount: 700, at: now - 5 * HOUR }, { bidder: kenji.id, amount: 780, at: now - 30 * 60 * 1000 }],
    },
    {
      title: 'Hermès Kelly 28 — Togo Leather',
      description: 'Gold hardware, Etoupe. Excellent condition with dust bag. A timeless collector\u2019s piece.',
      condition: 'Very good', start: 12000, current: 12000, seller: nadia.id, createdAt: now - 2 * DAY, endsAt: now + 7 * DAY,
      images: [img('1584917865442-de89df76afd3')],
    },
    {
      title: 'Omega Speedmaster Professional "Moonwatch"',
      description: 'Hesalite crystal, manual wind caliber 3861. Serviced 2023. The watch worn on the Moon.',
      condition: 'Excellent', start: 4200, current: 5100, seller: bob.id, createdAt: now - 3 * DAY, endsAt: now + 2 * DAY,
      images: [img('1548171915-e79a380a2a4b')],
      bids: [{ bidder: alice.id, amount: 4600, at: now - 8 * HOUR }, { bidder: nadia.id, amount: 5100, at: now - 2 * HOUR }],
    },
    {
      title: 'Nike Dunk Low "Panda"',
      description: 'US 9.5. Worn twice, near-mint. Black and white, the everyday grail.',
      condition: 'Like new', start: 180, current: 240, seller: kenji.id, createdAt: now - 10 * HOUR, endsAt: now + 10 * HOUR,
      images: [img('1595950653106-6c9ebd614d3a'), img('1608231387042-66d1773070a5')],
      bids: [{ bidder: bob.id, amount: 240, at: now - 3 * HOUR }],
    },
    {
      title: 'Chanel Classic Flap Medium — Caviar',
      description: 'Black caviar leather, gold hardware. Full set with authenticity card. Light, even patina.',
      condition: 'Good', start: 6500, current: 7300, seller: alice.id, createdAt: now - 5 * DAY, endsAt: now + 1 * DAY,
      images: [img('1591561954557-26941169b49e'), img('1566150905458-1bf1fc113f0d')],
      bids: [{ bidder: nadia.id, amount: 6900, at: now - 20 * HOUR }, { bidder: kenji.id, amount: 7300, at: now - 5 * HOUR }],
    },
    {
      title: 'Patek Philippe Nautilus 5711 — Blue Dial',
      description: 'The holy grail of steel sports watches. Complete set, 2019. Investment-grade condition.',
      condition: 'Excellent', start: 90000, current: 104000, seller: nadia.id, createdAt: now - 1 * DAY, endsAt: now + 5 * DAY,
      images: [img('1524592094714-0f0654e20314'), img('1533139502658-0198f920d8e8')],
      bids: [{ bidder: alice.id, amount: 98000, at: now - 12 * HOUR }, { bidder: bob.id, amount: 104000, at: now - 3 * HOUR }],
    },
    {
      title: 'New Balance 990v3 — Made in USA',
      description: 'US 10.5. Grey suede, worn a handful of times. The quiet-luxury sneaker.',
      condition: 'Very good', start: 150, current: 195, seller: kenji.id, createdAt: now - 2 * HOUR, endsAt: now + 3 * DAY,
      images: [img('1600269452121-4f2416e55c28')],
      bids: [{ bidder: alice.id, amount: 195, at: now - 1 * HOUR }],
    },
    {
      title: 'Louis Vuitton Neverfull MM — Monogram',
      description: 'Classic monogram canvas, beige interior. Everyday tote in very good condition with minor wear.',
      condition: 'Good', start: 900, current: 1150, seller: bob.id, createdAt: now - 18 * HOUR, endsAt: now + 4 * HOUR,
      images: [img('1548036328-c9fa89d128fa')],
      bids: [{ bidder: nadia.id, amount: 1000, at: now - 10 * HOUR }, { bidder: kenji.id, amount: 1150, at: now - 2 * HOUR }],
    },
    {
      title: 'Cartier Tank Must — Large',
      description: 'Steel case, quartz. Timeless dress watch with box. Recently serviced.',
      condition: 'Like new', start: 2600, current: 2950, seller: alice.id, createdAt: now - 8 * HOUR, endsAt: now + 2 * DAY,
      images: [img('1614164185128-e4ec99c436d7')],
      bids: [{ bidder: kenji.id, amount: 2950, at: now - 4 * HOUR }],
    },
    {
      title: 'Yeezy Boost 350 V2 "Zebra"',
      description: 'US 11. Deadstock with tags. White/black striped primeknit.',
      condition: 'Brand new', start: 220, current: 300, seller: kenji.id, createdAt: now - 30 * 60 * 1000, endsAt: now + 8 * HOUR,
      images: [img('1600185365483-26d7a4cc7519')],
      bids: [{ bidder: bob.id, amount: 300, at: now - 10 * 60 * 1000 }],
    },
    {
      title: 'Gucci Dionysus Small — GG Supreme',
      description: 'Beige/ebony canvas, antique-brass tiger closure. Very good condition with dust bag.',
      condition: 'Very good', start: 1100, current: 1100, seller: nadia.id, createdAt: now - 3 * HOUR, endsAt: now + 6 * DAY,
      images: [img('1566150905458-1bf1fc113f0d')],
    },
    // Ended lots — show a complete lifecycle in dashboards / detail.
    {
      title: 'Vintage Leica M3 — 1957',
      description: 'Double stroke, working meter-less body. A grail for film photographers and collectors.',
      condition: 'Good', start: 2000, current: 2350, seller: alice.id, createdAt: now - 12 * DAY, endsAt: now - 1 * DAY, status: 'ended', winner: bob.id,
      images: [img('1516724562728-afc824a36e84')],
      bids: [{ bidder: bob.id, amount: 2100, at: now - 3 * DAY }, { bidder: bob.id, amount: 2350, at: now - 2 * DAY }],
    },
    {
      title: 'Audemars Piguet Royal Oak 15400 — Silver',
      description: 'Steel, 41mm, "Grande Tapisserie" dial. Box and papers. A modern icon.',
      condition: 'Excellent', start: 40000, current: 47500, seller: nadia.id, createdAt: now - 15 * DAY, endsAt: now - 2 * DAY, status: 'ended', winner: kenji.id,
      images: [img('1533139502658-0198f920d8e8')],
      bids: [{ bidder: alice.id, amount: 44000, at: now - 5 * DAY }, { bidder: kenji.id, amount: 47500, at: now - 3 * DAY }],
    },
  ];

  for (const s of seeds) {
    const id = newId();
    await db.insert(auctions).values({
      id, title: s.title, description: s.description, condition: s.condition ?? null,
      startingPrice: s.start, currentPrice: s.current, sellerId: s.seller,
      status: s.status ?? 'active', mode: 'public', endsAt: s.endsAt,
      winnerId: s.winner ?? null, createdAt: s.createdAt,
    });
    await db.insert(auctionImages).values(
      s.images.map((url, i) => ({ id: newId(), auctionId: id, url, position: i })),
    );
    if (s.bids) {
      await db.insert(bids).values(
        s.bids.map((b) => ({ id: newId(), auctionId: id, bidderId: b.bidder, amount: b.amount, createdAt: b.at })),
      );
    }
  }

  console.log('Seed complete.');
  console.log(`  ${seeds.length} auctions across sneakers, handbags and watches.`);
  console.log('  Admin:  admin@auction.test / admin123');
  console.log('  User:   alice@auction.test / password123');
  console.log('  User:   bob@auction.test   / password123');
}

main()
  .then(() => libsql.close())
  .catch((err) => {
    console.error(err);
    libsql.close();
    process.exit(1);
  });
