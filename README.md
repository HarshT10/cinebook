# 🎬 CineBook

A small movie ticket booking website built with **Next.js** (App Router, TypeScript), written test-first with an AI coding agent.

Browse movies by city → pick a showtime → choose seats on a live seat map → book and get a booking ID → look it up or cancel it later.

![tests](https://img.shields.io/badge/tests-46%20passing-brightgreen)

## Run it

Requires **Node.js 20+**.

```bash
npm install
npm run dev          # http://localhost:3000
```

Production build:
```bash
npm run build
npm start
```

Data is demo data held **in memory**. Showtimes are generated relative to the server start time, and bookings reset when the server restarts.

## Run the tests

```bash
npm test             # 46 Vitest tests: domain logic + API route handlers
npm run typecheck    # TypeScript, no emit
```

- `test/booking.test.ts`: business rules (browse, seat map, booking, cancellation) with a **fixed fake clock**
- `test/api.test.ts`: calls the real Next.js route handlers with `Request` objects and checks status codes and JSON
- `test/fixtures.ts`: the small catalog both test files share

CI (`.github/workflows/test.yml`) runs typecheck, tests and build on every pull request and every push to `main`. Dependabot (`.github/dependabot.yml`) checks npm packages and GitHub Actions weekly.

## Rules of the system
- Seats: rows A-F × 8. Rows A-B are **Premium ₹300**; rows C-F are **Standard ₹200**.
- Up to **6 seats** per booking. Booking is **all-or-nothing**: if any seat is taken, nothing is booked (HTTP 409).
- Price = ticket subtotal + **5% convenience fee**.
- Cancel up to **2 hours** before the show. Ticket price refunded, fee kept.

## API

| Method | Path | Success | Errors |
|---|---|---|---|
| GET | `/api/movies?city=Pune` | `{ movies, cities }` | none |
| GET | `/api/movies/:id/shows?city=` | `{ shows }` | 404 unknown movie |
| GET | `/api/shows/:id/seats` | seat map | 404 unknown show |
| POST | `/api/bookings` `{showId, seats[], name, email}` | 201 `{ booking }` | 400 invalid, 404 show, 409 seat taken |
| GET | `/api/bookings/:id` | `{ booking }` | 404 |
| POST | `/api/bookings/:id/cancel` | `{ booking }` with `refund` | 404, 409 already cancelled, 422 too late |

Errors always look like `{ "error": "readable message", "code": "CONFLICT" }`.

## Project layout

```
lib/booking.ts      domain rules (pure, injectable clock)
lib/errors.ts       BookingError + code → HTTP status
lib/data.ts         demo movies, theatres, showtimes
lib/store.ts        single in-memory service instance
lib/api.ts          JSON/error helpers for route handlers
app/api/**          thin route handlers
app/page.tsx, components/CineBook.tsx   UI
test/               Vitest tests
docs/USE_CASES.md   3 use cases, each with an error flow
```

Process docs: [PRD](PRD.md) · [CONSTITUTION](CONSTITUTION.md) · [AGENTS](AGENTS.md) / [CLAUDE](CLAUDE.md) · [DECISIONS](DECISIONS.md) · [PROMPTS](PROMPTS.md)

## Blue-green deployment plan

Two identical production environments, **Blue** (live) and **Green** (idle), sit behind one load balancer or reverse proxy.

1. **Build once.** CI on `main` runs typecheck, tests and `next build`, then produces one versioned artifact (a Docker image tagged with the commit SHA).
2. **Deploy to Green.** Release the new image to the idle Green environment. Blue keeps serving all users.
3. **Verify Green privately.** Run smoke tests against Green's internal URL: `GET /api/movies` returns 200, a test booking is created and cancelled, and the home page loads.
4. **Switch traffic.** Point the load balancer from Blue to Green. This is a config change, not a redeploy.
5. **Watch.** For about 15 minutes, watch 5xx rate, latency and booking errors (409s are normal; 500s are not).
6. **Roll back if needed.** Point traffic back to Blue, which is still running the previous version, so rollback takes seconds.
7. **Retire.** Once Green is stable, Blue becomes the idle environment for the next release.

**Prerequisite before this is safe for real:** bookings are currently in memory, so each environment has its own data, and switching would "lose" bookings. Before a real blue-green rollout, move bookings to a **shared database** that both environments use (with a unique constraint on show + seat; see DECISIONS D3), and keep schema changes backward-compatible so Blue can still run if you roll back.
