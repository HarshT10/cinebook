# 🎬 CineBook

A small movie ticket booking website built with **Next.js** (App Router, TypeScript), **Tailwind CSS** and **shadcn/ui**, written test-first with an AI coding agent.

Browse movies by city → pick a showtime → choose seats on a live seat map → book and get a booking ID → look it up or cancel it later.

![tests](https://img.shields.io/badge/tests-83%20passing-brightgreen)

### UI tour

- **Dark cinema theme** with a drifting gradient hero and a 4-step progress stepper (Movie → Showtime → Seats → Checkout) that animates as you go.
- **Movie cards** with generated genre "posters" that fade in one after another and lift on hover.
- **Showtimes** in day tabs (Today / Tomorrow / …), grouped by theatre, with colour-coded availability (green, "Filling fast" in amber, "Sold out").
- **Seat map** with a curved glowing screen, Premium and Standard sections, a centre aisle and a "pop" animation when you pick a seat.
- A **sticky booking bar** slides up with your seats and total. **Checkout**, the **success ticket** (tap the ID to copy it) and **My booking** (find and cancel, with a confirm step) open as dialogs, and errors appear as toasts.
- Animations are CSS-only and switch off for users with **reduced motion** enabled.

## Run it

Requires **Node.js 20+**.

```bash
npm install
npm run dev         # http://localhost:3000
```

Production build:

```bash
npm run build
npm start
```

Data is demo data held **in memory**. Showtimes are generated at 10:00, 13:30, 17:00 and 20:30 over the next 4 days from server start, and bookings reset when the server restarts.

## Run the tests

```bash
npm test             # 83 Vitest tests: domain logic, API route handlers, demo data, display helpers
npm run typecheck    # TypeScript, no emit
```

- `test/booking.test.ts`: business rules (browse, seat map, booking, cancellation) with a **fixed fake clock**
- `test/holds.test.ts`: seat holds: creating, blocking others, expiring after 5 minutes (fake clock), booking with and releasing a hold
- `test/api.test.ts`: calls the real Next.js route handlers with `Request` objects and checks status codes and JSON
- `test/data.test.ts`: demo showtimes are in the future, at real slot times, and cover every movie and city
- `test/format.test.ts`: UI helpers (Today/Tomorrow labels, grouping, availability) and the shared `priceBreakdown`
- `test/fixtures.ts`: the small catalog the domain and API tests share

CI (`.github/workflows/test.yml`) runs typecheck, tests and build on every pull request and every push to `main`. Dependabot (`.github/dependabot.yml`) checks npm packages and GitHub Actions weekly.

## Rules of the system

- Seats: rows A-F × 8. Rows A-B are **Premium ₹300**; rows C-F are **Standard ₹200**.
- Up to **6 seats** per booking. Booking is **all-or-nothing**: if any seat is taken, nothing is booked (HTTP 409).
- Clicking **Pay** places a **5-minute hold** on your seats. Other customers see them as "On hold" and can't pick them. Closing checkout (or the tab) releases the hold; if the timer runs out the seats are freed and booking with that hold returns **410 Gone**.
- Price = ticket subtotal + **5% convenience fee**.
- Cancel up to **2 hours** before the show. Ticket price refunded, fee kept.

## API

| Method | Path                                                      | Success                        | Errors                                                          |
| ------ | --------------------------------------------------------- | ------------------------------ | --------------------------------------------------------------- |
| GET    | `/api/movies?city=Pune`                                   | `{ movies, cities }`           | none                                                            |
| GET    | `/api/movies/:id/shows?city=`                             | `{ shows }`                    | 404 unknown movie                                               |
| GET    | `/api/shows/:id/seats`                                    | seat map                       | 404 unknown show                                                |
| POST   | `/api/holds` `{showId, seats[]}`                          | 201 `{ hold }` (id, expiresAt) | 400 invalid, 404 show, 409 seat taken or held                   |
| DELETE | `/api/holds/:id`                                          | `{ released: true }`           | 404 unknown or expired                                          |
| POST   | `/api/bookings` `{showId, seats[], name, email, holdId?}` | 201 `{ booking }`              | 400 invalid, 404 show, 409 seat taken or held, 410 hold expired |
| GET    | `/api/bookings/:id`                                       | `{ booking }`                  | 404                                                             |
| POST   | `/api/bookings/:id/cancel`                                | `{ booking }` with `refund`    | 404, 409 already cancelled, 422 too late                        |

Errors always look like `{ "error": "readable message", "code": "CONFLICT" }`.

## Project layout

```
lib/booking.ts      domain rules (pure, injectable clock)
lib/errors.ts       BookingError + code → HTTP status
lib/data.ts         demo movies, theatres, showtimes
lib/store.ts        single in-memory service instance
lib/api.ts          JSON/error helpers for route handlers
lib/format.ts       pure display helpers (dates, grouping, availability)
lib/client.ts       browser fetch helper + shared types
app/api/**          thin route handlers
app/page.tsx        page → components/CineBook.tsx (flow state)
components/booking/ seat map, pickers, dialogs, ticket
components/ui/      shadcn/ui components (generated)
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

**Prerequisite before this is safe for real:** bookings are currently in memory, so each environment has its own data, and switching would "lose" bookings. Before a real blue-green rollout, move bookings to a **shared database** that both environments use (with a unique constraint on show + seat, and holds stored there too; see DECISIONS D2), and keep schema changes backward-compatible so Blue can still run if you roll back.
