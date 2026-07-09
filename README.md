# Hammer — Auction Platform

A modern auction platform for luxury goods, sneakers, watches, and
collectibles. Public ascending auctions with live bidding, automatic closing,
user dashboards, and an admin overview.

This is a working MVP, not a prototype — every feature below is functional.

---

## Quick start (macOS)

Requires **Node.js 18+** (built and tested on Node 22). No database server to
install — data lives in a local SQLite file.

```bash
# 1. Install everything (root, backend, frontend) and set up the database
npm run setup

# 2. Start the backend and frontend together
npm run dev
```

Then open **http://localhost:5173**.

`npm run setup` does three things: installs all dependencies, creates the
SQLite schema, and seeds demo data (an admin account plus five sample lots).

### Demo accounts

| Role  | Email                | Password    |
| ----- | -------------------- | ----------- |
| Admin | admin@auction.test   | admin123    |
| User  | alice@auction.test   | password123 |
| User  | bob@auction.test     | password123 |

You can also register a fresh account from the UI.

### Useful individual commands

```bash
npm run install:all           # install deps only
npm run db:setup              # (re)create schema + reseed demo data
npm --prefix backend run dev  # backend only (http://localhost:4000)
npm --prefix frontend run dev # frontend only (http://localhost:5173)
npm --prefix frontend run build   # production build / full type-check
```

To reset all data at any time, run `npm run db:setup` again.

---

## Environment variables

Development works with the defaults — a ready-to-use `backend/.env` is already
included. The available settings (see `backend/.env.example`) are:

| Variable         | Default                     | Purpose                                   |
| ---------------- | --------------------------- | ----------------------------------------- |
| `PORT`           | `4000`                      | Backend port                              |
| `CLIENT_ORIGIN`  | `http://localhost:5173`     | Allowed CORS origin (the frontend)        |
| `JWT_SECRET`     | `dev-secret-change-me`      | **Change this in any real deployment**    |
| `JWT_EXPIRES_IN` | `7d`                        | Access-token lifetime                     |
| `DATABASE_URL`   | `./data/auction.db`         | SQLite file location                      |

The frontend needs no environment variables: in development it reaches the
backend through Vite's dev proxy (`/api` and `/uploads`), so there are no CORS
concerns and no hardcoded URLs.

---

## What was built

**Stack.** React + TypeScript + Vite + Tailwind on the frontend; Express +
TypeScript on the backend, layered `routes → controllers → services → data
access`; SQLite via Drizzle ORM (through the prebuilt `@libsql/client` driver);
stateless JWT auth with bcrypt password hashing; image uploads to local disk via
Multer. The API-first split means future native mobile apps can reuse the same
backend unchanged.

**Features (all working):**

1. **Auth** — register, login, logout. No email verification.
2. **Home** — grid of active auctions; each card shows image, title, current
   price, a live countdown, and links to detail.
3. **Create auction** — any signed-in user can list a lot with title,
   description, multiple images, starting price, and a duration (1 / 3 / 7 days
   or a custom end time).
4. **Auction detail** — image gallery, description, seller, current highest
   bid, full bid history, live countdown, and a place-bid form.
5. **Bidding** — only bids above the current highest are accepted; the price
   and history update immediately. Public auction mode only (v1).
6. **Automatic completion** — expired auctions close automatically (a 30s
   background job plus lazy close-on-read), the highest bidder is marked as
   winner, and the status flips to `ended`.
7. **User dashboard** — auctions you created and auctions you've bid on.
8. **Admin dashboard** — admin-only views of all users, auctions, and bids;
   never exposed to regular users (enforced server-side).

**Design.** A restrained "auction house" identity: warm paper background, an
oxblood paddle-red accent used sparingly, a Fraunces display serif over Inter
body text, and prices/countdowns set in tabular monospace like a lot ticker.
Responsive down to mobile, with visible keyboard focus.

---

## Project structure

```
auction-platform/
├── CLAUDE.md            # project constitution — governs all development
├── package.json         # root scripts (setup, dev via concurrently)
├── backend/
│   └── src/
│       ├── config/      # validated env
│       ├── db/          # Drizzle schema, client, seed
│       ├── middleware/  # auth, error handling, uploads
│       ├── modules/     # auth · auctions · bids · users · admin
│       │                #   each: routes → controller → service (→ schema)
│       ├── jobs/        # background auction closer
│       └── utils/       # ids, tokens, http helpers
└── frontend/
    └── src/
        ├── api/         # axios client + typed endpoints
        ├── context/     # AuthContext
        ├── components/  # Navbar, AuctionCard, Countdown, UI states
        ├── pages/       # Home, Auth, Create, Detail, Dashboard, Admin
        └── lib/         # formatting helpers
```

## Notes for future versions

See `CLAUDE.md` for the governing rules and extension guidance (hidden/sealed
auction mode, native clients, payments, real-time updates). Prices are stored
as plain numbers for MVP simplicity; switch to integer minor units if exact
currency math becomes important. Moving off SQLite (e.g. to Postgres) only
touches `backend/src/db/client.ts` and the Drizzle driver import.
