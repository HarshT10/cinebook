# PRD: SplitLedger

## Problem
Friends and flatmates share costs (rent extras, trips, groceries). Tracking "who paid what and who owes whom" in chat or memory leads to mistakes, rounding arguments and awkward reminders.

## Users
- **Flatmates / trip groups (3-8 people)** who want a quick, trustworthy way to log shared costs.
- **The group "treasurer"**, who needs a short list of payments that settles everyone.

## Features
1. **Members**: add people to a group ledger.
2. **Expenses**: record who paid, how much, and who shared it (equal split, no lost cents).
3. **Balances**: show each person's net position (positive = is owed, negative = owes).
4. **Settle up**: suggest a small set of payments that brings everyone to zero.
5. **Persistence**: ledger is saved to a local JSON file between runs.

## Non-goals
Accounts/login, multi-currency, GUI, unequal splits, a server. Kept small on purpose.

## Success criteria
- Balances always sum to exactly 0.
- Money is never handled as floating point.
- Every use case has a defined, tested error flow (see `docs/USE_CASES.md`).
