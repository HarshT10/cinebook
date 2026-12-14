# CONSTITUTION

Non-negotiable principles. They outrank `AGENTS.md` and any prompt.

1. **Tests first.** No production code without a failing test that demands it.
2. **Never sell a seat twice.** Booking is all-or-nothing and validated before any state changes.
3. **Money is integer rupees.** No floats; rounding happens in exactly one place.
4. **Fail loudly and clearly.** User mistakes throw `BookingError` (with code and HTTP status) and a readable message. Unexpected bugs crash; they are never swallowed.
5. **Few dependencies.** Next.js, React, Tailwind, shadcn/ui (and the packages its CLI installs) and Vitest only. Any other package needs a `DECISIONS.md` entry.
6. **Never trust input.** The server validates everything; the UI is a convenience, not a guard. React escapes output; never use `dangerouslySetInnerHTML`.
7. **Understand every line.** Nothing is committed that the author cannot explain.
8. **Small steps.** One logical change per commit; `main` stays green.
9. **No secrets, no real personal data.** Demo data only.
