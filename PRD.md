# PRD: CineBook (movie ticket booking website)

## Problem
Booking cinema seats by phone or at the counter is slow, and people end up in bad seats or find out too late that a show is full. Simple booking sites often let two people grab the same seat or make cancelling confusing.

## Users
- **Moviegoers** who want to pick a movie, choose exact seats and get a booking ID in under a minute.
- **Theatre staff** (indirectly) who need zero double-booked seats and clear cancellation rules.

## Features
1. **Browse**: list movies and filter by city; see showtimes per movie and theatre.
2. **Seat map**: live map per show with price tiers (Premium rows A-B, Standard rows C-F) and booked seats disabled.
3. **Book seats**: choose up to 6 seats; clicking Pay holds them for 5 minutes (with a visible countdown) while you enter name and email; get a price breakdown (subtotal + 5% convenience fee) and a booking ID. No double booking, ever.
4. **Look up a booking**: retrieve a booking by ID.
5. **Cancel**: cancel until 2 hours before showtime; seats are released and the ticket price is refunded (fee is non-refundable).

## Non-goals
Real payments, login, real movie data feeds, email delivery, a database. Data is in memory and resets on restart. Kept small on purpose.

## Success criteria
- A seat can never be sold twice, including a multi-seat request where only one seat is taken (all-or-nothing).
- Money is whole rupees (integers); no floating point.
- Every use case has a defined, tested error flow (`docs/USE_CASES.md`).
