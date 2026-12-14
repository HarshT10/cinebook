# CONSTITUTION

Non-negotiable principles for this repo. They outrank `AGENTS.md` and any prompt.

1. **Tests first.** No production code is written without a failing test that demands it.
2. **Money is integer cents.** Never use floats for amounts; parse and format at the edges only.
3. **Fail loudly and clearly.** Invalid input throws a typed `LedgerError` with a human-readable message. Never silently coerce or ignore.
4. **No hidden dependencies.** Prefer the Node standard library. Any new dependency needs an entry in `DECISIONS.md`.
5. **Understand every line.** Nothing is committed that the author cannot explain.
6. **Small steps.** One logical change per commit; `main` is always green.
7. **No secrets, no network.** The tool is offline and stores only a local JSON file.
