# Use cases

Each use case has a happy flow and one error flow. Every flow maps to tests (test name in brackets).

## UC1: Record a shared expense
**Actor:** group member. **Flow:** add members, then `add-expense --payer Asha --amount 90.00 --with Asha,Ben,Chen --desc Dinner`. The expense is stored; cents are split fairly. [`ledger: records an expense`, `cli: add-expense stores expense`]

**Error flow:** payer or participant is not a member, or amount is not a positive number with <= 2 decimals. The command exits with code 1, prints `Error: ...`, and nothing is saved. [`ledger: rejects unknown payer`, `money: rejects 'abc'`, `cli: add-expense unknown payer exits 1`]

## UC2: View balances
**Actor:** group member. **Flow:** `balances` prints each member's net amount; they always sum to 0. [`ledger: balances sum to zero`, `cli: balances prints net per member`]

**Error flow:** the ledger has no members yet. The command exits with code 1 and says to add members first. [`ledger: balances on empty ledger throws`, `cli: balances on empty ledger exits 1`]

## UC3: Settle up
**Actor:** treasurer. **Flow:** `settle` prints a minimal-ish list of "X pays Y amount" transfers that zero everyone out. [`ledger: settlements zero out balances`, `cli: settle prints payments`]

**Error flow:** the saved data file is corrupt or not valid JSON. The command exits with code 1 with a clear message instead of a stack trace; the file is left untouched. [`storage: corrupt file throws LedgerError`, `cli: settle with corrupt file exits 1`]
