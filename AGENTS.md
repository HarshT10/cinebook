# AGENTS.md (rules for AI coding agents)

Read `CONSTITUTION.md` first; it wins on any conflict. `CLAUDE.md` points here.

## Project
SplitLedger: Node.js (ESM, Node >= 20) CLI for splitting shared expenses. See `PRD.md`.

## Commands
- Test: `npm test` (uses built-in `node:test`)
- Run: `node src/cli.js <command>` (see README)

## Layout
- `src/money.js` parse/format cents
- `src/ledger.js` pure domain logic (no I/O)
- `src/storage.js` load/save JSON
- `src/cli.js` argument handling and output only
- `test/*.test.js` one test file per module

## Rules
- Write the failing test first, run it, show it fails, then implement.
- Keep domain logic in `ledger.js`; the CLI must stay thin.
- Throw `LedgerError` for user mistakes; let unexpected bugs crash.
- Amounts are integer cents everywhere inside the code.
- Style: 2-space indent, semicolons, `const` by default, small functions, comment only the "why".
- Do not add dependencies, files outside the layout, or features outside `PRD.md` without asking.
- Commit messages: imperative, prefixed `test:`, `feat:`, `docs:`, `ci:`, `fix:`.
- When you make a design choice, log it in `DECISIONS.md`.
