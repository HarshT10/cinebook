# DECISIONS

Options the AI agent suggested, the choice made, and why.

## D1: Stack

| Option                                                         | Pros                                                                                    | Cons                                               |
| -------------------------------------------------------------- | --------------------------------------------------------------------------------------- | -------------------------------------------------- |
| Plain Node `http` + vanilla JS + `node:test` (AI's first pick) | Zero dependencies                                                                       | Manual routing and static serving; less realistic  |
| Express API + React (Vite) SPA                                 | Familiar split                                                                          | Two apps, two builds, CORS                         |
| **Next.js App Router + TypeScript + Vitest**                   | One app for UI and API, typed, route handlers are plain functions that are easy to test | More dependencies (so Dependabot actually matters) |

**Chosen: Next.js.** Why: one project serves both the pages and the `/api` routes, and route handlers take a `Request` and return a `Response`, so tests can call them directly without starting a server. Vitest was chosen over Jest because it runs TypeScript and the `@/` path alias with almost no config.

## D2: How to prevent double booking

| Option                                                                  | Notes                                                                                                        |
| ----------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| Validate everything, then commit, in one synchronous in-memory call     | Simple. Safe in one Node process because `book()` never awaits, so two requests cannot interleave inside it. |
| **Temporary seat "holds" that expire after N minutes (like real sites)** | Better UX: your seats can't be taken while you fill in checkout. Adds expiry logic and two endpoints.       |
| Database with a unique constraint on (show, seat)                       | Correct across many server instances, but a database is a non-goal in `PRD.md`.                              |

**First chosen: validate-then-commit in memory**, because it met the "never sell a seat twice" rule with the least code.

**Changed to: 5-minute seat holds, on top of validate-then-commit.** Why: without holds, someone could take your seat while you were typing your email, and you would only find out when you clicked Confirm. With holds, clicking **Pay** reserves the seats, checkout shows a countdown, and others see the seats as "On hold".

How it works:
- **Lazy expiry instead of timers:** every request first drops holds whose time is up, using the injected clock. There are no `setTimeout`s to leak, and tests can jump the clock past 5 minutes instantly.
- **Unguessable hold ids** (`crypto.randomUUID()`), so nobody can release or use someone else's hold.
- **410 Gone** for an expired (or unknown) hold: the hold no longer exists, which is different from 409 (the seat is taken).
- **The UI counts down on its own clock from when the hold arrived, 1 second early**, so a slightly wrong computer clock can't make the timer outlive the server's hold.
- **Releasing:** closing checkout releases the hold right away; closing the tab sends a `keepalive` DELETE.
- **Direct booking without a hold still works for API clients,** and it still respects other people's holds.

**Known limits:** there are no accounts, so one person could keep re-holding seats to block them. Real sites tie holds to a logged-in user and cap holds per user. Everything is still in memory. **Known limit:** bookings live in memory, so they are lost on restart and not shared between instances. A real deployment (see the blue-green plan in the README) needs the database option.

## D3: Money

Options: floats in rupees, integer paise, **integer rupees**. **Chosen: integer rupees.** All prices are whole rupees, so the only fractional value is the 5% fee, which is rounded once with `Math.round` in `lib/booking.ts`.

## D4: UI toolkit and animations

Requested: "Use shadcn for UI, make it more UI/UX friendly, modern, with animations."

| Option                                                        | Notes                                                                                                                                  |
| ------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| **shadcn/ui + Tailwind v4 + tw-animate-css (CSS animations)** | Components are copied into `components/ui/`, so we own and can read the code. Animations are plain CSS classes, with no extra runtime. |
| shadcn/ui + Framer Motion (`motion`)                          | Richer layout and spring animations, but another dependency of about 30 KB for effects CSS can already do here.                        |
| MUI / Chakra                                                  | Complete kits, but a heavy runtime and a "template" look that's harder to make feel like a cinema app.                                 |

**Chosen: shadcn/ui with CSS-only animations.** shadcn was the requirement, and every effect used here can be done in CSS: staggered fade-ins, the seat "pop", the screen glow, sliding sheets and dialogs. That keeps the dependency list small and honours `prefers-reduced-motion` in one place (`app/globals.css`).

## D5: Pages and poster art

Requested: "The UI looks very cheap compared with District, Zomato, Swiggy, BookMyShow", then "use routing for booking steps".

| Option                                   | Notes                                                                                      |
| ---------------------------------------- | ------------------------------------------------------------------------------------------ |
| Keep one page with dialogs               | Least code, but back and refresh lose your place, and no step can be linked                |
| **A route per step**                     | Movie → tickets → seats → checkout → ticket; every URL survives a refresh and can be shared |
| Client-side wizard state in the URL hash | Linkable, but one big component still holds every step                                     |

**Chosen: a route per step.** Server components call the booking service directly (no fetch to our own API), so pages arrive already filled in. The checkout URL contains the hold id, so an expired hold shows a clear "seats released" page instead of a broken form.

**Posters:** the options were stock images (licensing problems, look-alikes of real films), generated gradients (looked cheap) or **hand-written SVG scenes**. Chosen: SVG. There are no image files, it stays sharp at any size, and it is fully fictional. A seeded random generator keeps the server and browser markup identical.

**Cinema time zone:** every time is generated and shown in India time (`Asia/Kolkata`). Without this, a server running in UTC (like CI or Vercel) showed shows at the wrong hours, and the server and browser rendered different text. Running the tests with `TZ=UTC` caught it.

## D6: Hosting

Options: **Vercel**, a Docker container on a VM, Render/Railway.

**Chosen: Vercel.** It is made by the Next.js team, needs no configuration, and gives every pull request a preview URL (a cheap version of the "verify Green privately" step in the blue-green plan).

**Known limit:** Vercel runs serverless functions, so the in-memory store can reset on a cold start and is not shared between instances. Under real load that breaks "never sell a seat twice". That is accepted for a demo; a real launch needs a shared database (see D2).
