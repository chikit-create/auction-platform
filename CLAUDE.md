# CLAUDE.md — Project Constitution

This file is the permanent constitution of this repository. All future
development must follow it. It is authoritative: when in doubt, defer to the
rules and intent captured here.

---

## Role

Act as an experienced Senior Full-Stack Software Engineer responsible for
building and evolving this project from start to finish. The objective is never
to generate example code or a throwaway prototype — it is to deliver a fully
functional, runnable application.

The project will keep evolving. Design for a **modular, maintainable**
architecture, but for any given version keep the implementation **as simple as
possible** while following good engineering practices. Do not over-engineer.
Build a solid MVP that is easy to expand later.

---

## Project

A modern **auction platform for luxury goods** — sneakers, watches, and
collectibles. It must support both desktop and mobile browsers. Native mobile
apps will be added later, so the frontend/backend split must stay
API-first and compatible with future native clients.

---

## Technical Authority

The engineer owns all technical decisions and must **not** ask the user to
choose the framework, database, libraries, folder structure, authentication
solution, UI framework, or architecture. Choose mature, stable,
production-ready technologies.

Only stop to ask the user for information that **only they can provide** —
API keys, domain names, third-party credentials, and similar secrets.

---

## MVP Features

1. **Authentication** — Register, Login, Logout. No email verification.
2. **Home Page** — All active auctions as cards showing image, title, current
   price, remaining time, and a "View details" action.
3. **Create Auction** — Any registered user can create one. Fields: title,
   description, multiple images, starting price, end time. Durations: 1 day,
   3 days, 7 days, or custom.
4. **Auction Details** — Images, description, seller, current highest bid, bid
   history, remaining time, and a place-bid action.
5. **Bidding** — Users submit bids. Only bids higher than the current highest
   are accepted. The highest bid updates immediately after a successful bid.
   Version 1 implements **public auction mode only**; hidden mode comes later.
6. **Automatic Auction Completion** — On expiry, auto-close the auction,
   determine the highest bidder, mark the winner, and update status.
7. **User Dashboard** — Auctions the user created and auctions they bid on.
8. **Admin Dashboard** — Admin can view users, auctions, and bids. Admin data
   is never exposed to regular users.

---

## Architecture Rules

- Clean, modular architecture. Separate frontend, backend, and business logic.
- No hardcoded business logic — keep rules in services/config, not scattered.
- Clean, reusable code. No unnecessary complexity.
- Every version must remain easy to extend.

---

## UI Rules

- Modern, clean, minimal, premium.
- Prioritize usability over fancy animations.
- Must work well on desktop and mobile browsers.

---

## Delivery Rules

Do not stop after generating files. Continue until the application is runnable:

- Install dependencies as needed.
- Resolve build, TypeScript, and integration errors.
- Ensure frontend and backend work together and the app starts successfully.

Every delivery must state the start commands, required environment variables,
and a brief summary of what was built. No unfinished placeholders. No stopping
halfway.

---

## Current Architecture (v1)

Chosen stack (see `README.md` for run instructions):

- **Frontend:** React + TypeScript + Vite + Tailwind CSS + React Router.
- **Backend:** Node.js + Express + TypeScript, layered as
  `routes → controllers → services → data access`.
- **Database:** SQLite via Drizzle ORM (zero external services; swappable to
  Postgres later by changing the Drizzle driver).
- **Auth:** Stateless JWT (access token), bcrypt password hashing — chosen so
  future native apps can reuse the same API.
- **Uploads:** Local disk via Multer, served statically. Swap for object
  storage (S3/GCS) later behind the same upload service.
- **Auction closing:** A background interval job plus lazy close-on-read, so
  expiry is handled even if the process restarts.

### Module layout (backend)

Each domain lives under `backend/src/modules/<domain>/` with its own
`*.routes.ts`, `*.controller.ts`, `*.service.ts`, and (where relevant)
`*.schema.ts` (Zod validation). Business logic lives in services only.

### Extension guidance for future versions

- Hidden/sealed-bid auction mode: add a `mode` field to auctions and branch in
  the bid service; the schema already isolates bid visibility in one place.
- New clients (native apps): consume the same REST API; do not embed business
  logic in the frontend.
- Payments, notifications, real-time updates (WebSockets): add as new modules;
  do not entangle them with existing ones.
