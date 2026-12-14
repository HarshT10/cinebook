# 🎬 CineBook

A small movie ticket booking website built with **Next.js** (App Router, TypeScript), **Tailwind CSS** and **shadcn/ui**, written test-first with an AI coding agent.

Browse movies by city → pick a date and showtime → choose seats on a live seat map → pay while the seats are held for you → get a ticket you can add to your calendar or cancel later.

**Live demo: https://cinebook-harsh.vercel.app/**

![tests](https://img.shields.io/badge/tests-113%20passing-brightgreen)

### UI tour

Dark, premium look in the style of big Indian ticketing apps. Every booking step is its own page, so the back button, refresh and shared links all work.

| Page                  | What you see                                                                                                   |
| --------------------- | -------------------------------------------------------------------------------------------------------------- |
| `/`                   | Hero carousel of the most popular films, then search and genre/language filters over illustrated poster cards |
| `/movies/:id`         | Banner, rating, certificate, runtime, synopsis and the next few shows                                          |
| `/movies/:id/tickets` | Date strip, cinemas with amenities, showtimes coloured by availability ("N left")                              |
| `/shows/:id`          | Seat map (screen at the bottom), seat-count chips, "Best available", live refresh, sticky Pay bar              |
| `/checkout/:holdId`   | 5-minute countdown for the held seats, price breakdown, name and email                                         |
| `/bookings/:id`       | The ticket: download a calendar file, copy the ID, cancel with a confirm step                                  |
| `/bookings`           | Bookings made in this browser                                                                                  |

- The posters are **hand-written SVG illustrations** (no image files or stock art).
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

Data is demo data held **in memory**. Showtimes are generated at 10:00, 13:30, 17:00 and 20:30 **India time** over the next 4 days from server start, and bookings reset when the server restarts.

## Run the tests

```bash
npm test             # 113 Vitest tests: domain logic, API route handlers, demo data, display helpers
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
lib/session.ts      selected city (cookie)
app/**/page.tsx     one route per booking step
components/art/     SVG poster and banner illustrations
components/movie/   poster cards, hero carousel, movie browser
components/site/    header with city picker
components/booking/ seat map, seat selection, checkout, ticket actions
components/ui/      shadcn/ui components (generated)
test/               Vitest tests
docs/USE_CASES.md   3 use cases, each with an error flow
```

Process docs: [PRD](PRD.md) · [CONSTITUTION](CONSTITUTION.md) · [AGENTS](AGENTS.md) / [CLAUDE](CLAUDE.md) · [DECISIONS](DECISIONS.md) · [PROMPTS](PROMPTS.md)

## Deploy (Vercel)

1. On [vercel.com](https://vercel.com), choose **Add New → Project** and import this GitHub repo. Vercel detects Next.js; no settings or environment variables are needed.
2. Every pull request gets its own **preview URL**; merging to `main` deploys to production.

Or from a terminal: `npx vercel` (preview) and `npx vercel --prod`.

**Limit of the demo:** data lives in server memory. Vercel runs the app as serverless functions, so a cold start resets bookings and two instances don't share holds. That is fine for a demo but not for real money; see DECISIONS D6.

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
