# PROMPTS

## 1. A weak prompt and its improved version

**Weak** (what I actually typed, over two messages):
> Can we make a Movie Ticket Booking Website like District?
>
> Build it in NextJS

Why it is weak:
- "Like District" points at a large real product with no scope. Does that mean payments, login, events, dining, offers?
- No users, features, limits or definition of done, so the agent has to guess, and it can easily build too much.
- The stack came as a second message after work had started, which forced a rebuild.
- It says nothing about the rules that matter (no double booking, cancellation policy, pricing) or how to test them.

**Improved:**
> Build a small movie ticket booking website in **Next.js (App Router, TypeScript)**, inspired by booking sites like District but with its own name and look.
>
> **Scope (only these):** browse movies by city → pick a showtime → pick up to 6 seats on a seat map (rows A-B Premium ₹300, C-F Standard ₹200) → enter name and email → get a booking ID with subtotal + 5% convenience fee. Users can look up a booking by ID and cancel it until 2 hours before the show; refund the ticket price but not the fee.
>
> **Hard rules:** a seat must never be sold twice, and multi-seat bookings are all-or-nothing. Money is whole rupees, never floats. Use in-memory demo data: no database, login or real payments.
>
> **Process:** follow `AGENTS.md` and `CONSTITUTION.md`. Write failing Vitest tests first (domain logic and API routes, at least 20 tests), then implement. Keep the domain logic in `lib/` with an injectable clock, and keep the route handlers thin. Commit in small steps. Stop and ask before adding any dependency beyond Next, React and Vitest.
>
> **Done when:** `npm test`, `npm run typecheck` and `npm run build` all pass, and each of the 3 use cases in `docs/USE_CASES.md` has a tested error flow.

## 2. Mistakes the AI made, and how I caught them

### Mistake A: a test script that could never run
In the first version of the project, the agent wrote this test script:
```json
"test": "node --test test/"
```
On Node 24 this fails with `Cannot find module '...\MHL Assignment\test'`, because Node treats the directory as a module to run, not a folder of tests.

**How it was caught:** the TDD rule in `CONSTITUTION.md` says to *run the tests and watch them fail before implementing*. The failure was supposed to be "cannot find `src/money.js`" (the code didn't exist yet). Instead the error was about the test folder itself, which showed the test runner was broken rather than the code. Fixed by passing a glob (`node --test "test/*.test.js"`), see commit `fix: use glob in test script`.
**Lesson:** "the tests fail" is not enough. Check that they fail **for the reason you expect**.

### Mistake B: a config change slipped into an unrelated commit
The agent wrote `tsconfig.json` with `"jsx": "preserve"`. Running `next build` silently rewrote it to `"jsx": "react-jsx"` and added `"allowJs": true`, and that change was swept into the commit `feat: add booking UI`.
**How it was caught:** by reading the commit diff (`git show HEAD -- tsconfig.json`) before moving on. The change itself is correct (it is what Next.js 16 requires), but it belonged in its own commit with an explanation.
**Lesson:** review `git status` and the diff before every commit, especially after running tools that generate or rewrite files.

### Mistake C: a tool quietly rewrote the agent rules file
The first time the agent ran `npm run dev`, Next.js 16 appended two sections to **our** `AGENTS.md`: "This is NOT the Next.js you know" and "Next.js upgrade reminders". Nobody asked for that. Because `AGENTS.md` is the file AI agents treat as instructions, any tool that writes to it is effectively changing the agent's rules without review. The agent should have expected this side effect when it chose to run a framework dev server.

**How it was caught:** the dev server's startup log said `Generated AGENTS.md for AI agents`. The agent ran `git status` and `git diff AGENTS.md` before handing over, found 18 new lines, and asked instead of committing them.
**Fix:** `next.config.ts` now sets `agentRules: false` and `experimental.agentUpgrade: false` (names confirmed in `node_modules/next/dist/server/lib/start-server.js`, not guessed). `AGENTS.md` was restored with `git checkout`. Running `next dev` again left `AGENTS.md` unchanged.
**Lesson:** treat rules files like code. Check `git status` after running any generator or dev server, and don't let tools edit agent instructions behind your back.
