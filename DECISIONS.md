# DECISIONS

Options the AI agent suggested, the choice made, and why.

## D1: What to build
| Option (suggested by AI) | Notes |
|---|---|
| Expense splitter CLI | First thing built. Correct, but plain. |
| Habit-streak web app | Lots of date edge cases. |
| AI prompt linter CLI | Fits the course theme. |
| Markdown flashcard generator | Spaced-repetition logic. |

**Chosen: none of these. A movie ticket booking website (in the spirit of District), proposed by me.**
Why: it is more interesting to demo, everyone understands it, and it has a real core rule worth testing (never sell a seat twice). The expense-splitter commits are still in the history, followed by the pivot commit.

## D2: Stack
| Option | Pros | Cons |
|---|---|---|
| Plain Node `http` + vanilla JS + `node:test` (AI's first pick) | Zero dependencies | Manual routing and static serving; less realistic |
| Express API + React (Vite) SPA | Familiar split | Two apps, two builds, CORS |
| **Next.js App Router + TypeScript + Vitest** | One app for UI and API, typed, route handlers are plain functions that are easy to test | More dependencies (so Dependabot actually matters) |

**Chosen: Next.js.** Why: one project serves both the pages and the `/api` routes, and route handlers take a `Request` and return a `Response`, so tests can call them directly without starting a server. Vitest was chosen over Jest because it runs TypeScript and the `@/` path alias with almost no config.

## D3: How to prevent double booking
| Option | Notes |
|---|---|
| **Validate everything, then commit, in one synchronous in-memory call** | Simple. Safe in one Node process because `book()` never awaits, so two requests cannot interleave inside it. |
| Temporary seat "holds" that expire after N minutes (like real sites) | Better UX during payment, but adds timers and state. Out of scope with no real payment step. |
| Database with a unique constraint on (show, seat) | Correct across many server instances, but a database is a non-goal in `PRD.md`. |

**Chosen: validate-then-commit in memory.** Why: it meets the "never sell a seat twice" rule for a single instance with the least code, and the all-or-nothing behaviour is covered by tests. **Known limit:** bookings live in memory, so they are lost on restart and not shared between instances. A real deployment (see the blue-green plan in the README) needs the database option.

## D4: Money
Options: floats in rupees, integer paise, **integer rupees**. **Chosen: integer rupees.** All prices are whole rupees, so the only fractional value is the 5% fee, which is rounded once with `Math.round` in `lib/booking.ts`.
