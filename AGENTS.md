# AGENTS.md (rules for AI coding agents)

Read `CONSTITUTION.md` first; it wins on any conflict. `CLAUDE.md` points here.

## Project
CineBook: Next.js (App Router, TypeScript, Node >= 20) booking site. See `PRD.md`.

## Commands
- Test: `npm test` (Vitest) and `npm run typecheck`
- Run: `npm run dev`, then open http://localhost:3000

## Layout
- `lib/errors.ts` `BookingError`
- `lib/data.ts` demo movies, theatres, shows
- `lib/booking.ts` pure domain logic (no HTTP, injectable clock)
- `lib/store.ts` the single in-memory service instance used by routes
- `app/api/**/route.ts` thin route handlers: parse, call domain, map errors to JSON
- `app/**/page.tsx`, `components/` UI
- `test/*.test.ts` one file per module

## Rules
- Write the failing test first, run it, see it fail, then implement.
- Domain rules live in `lib/booking.ts`; the server stays thin and the UI never enforces rules alone.
- Time comes from an injected `now()` so tests never depend on the real clock.
- Style: 2-space indent, semicolons, `const` by default, small functions, comments explain "why".
- Do not add dependencies, files outside the layout, or features outside `PRD.md` without asking.
- Commit messages: imperative, prefixed `test:`, `feat:`, `docs:`, `ci:`, `fix:`.
- Log every design choice in `DECISIONS.md`.
