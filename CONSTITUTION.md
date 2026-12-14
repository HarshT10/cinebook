# CONSTITUTION

Non-negotiable principles. They outrank `AGENTS.md` and any prompt.

1. **Tests first.** No production code without a failing test that demands it.
2. **Never sell a seat twice.** Booking is all-or-nothing and validated before any state changes.
3. **Money is integer rupees.** No floats; rounding happens in exactly one place.
4. **Fail loudly and clearly.** User mistakes throw `BookingError` (with code and HTTP status) and a readable message. Unexpected bugs crash; they are never swallowed.
5. **No hidden dependencies.** Standard library only unless `DECISIONS.md` justifies otherwise.
6. **Never trust input.** The server validates everything; the browser UI is a convenience, not a guard. UI renders user data with `textContent`, never `innerHTML`.
7. **Understand every line.** Nothing is committed that the author cannot explain.
8. **Small steps.** One logical change per commit; `main` stays green.
9. **No secrets, no real personal data.** Demo data only.
