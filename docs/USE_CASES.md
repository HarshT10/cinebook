# Use cases

Each has a happy flow and one error flow. Test names in brackets.

## UC1: Book seats
**Flow:** user opens a movie, picks a show, selects seats A1 and A2, enters name and email, and confirms. They get a booking ID, seats show as booked for everyone else. [`book: confirms seats and prices`, `api: POST /api/bookings creates booking`]

**Error flow:** a selected seat was taken by someone else in the meantime (or a seat id is invalid). The server answers 409 (or 400), lists the problem seats, and **no** seat in the request is booked. [`book: rejects an already booked seat`, `book: is all-or-nothing`, `api: double booking returns 409`]

## UC2: Cancel a booking
**Flow:** user enters their booking ID and cancels more than 2 hours before the show. Seats are released and the ticket price (not the fee) is refunded. [`cancel: releases seats and refunds`, `api: cancel returns refund`]

**Error flow:** the show starts in under 2 hours, the booking is already cancelled, or the ID does not exist. The request is refused with a clear message and nothing changes. [`cancel: too late`, `cancel: twice`, `cancel: unknown id`]

## UC3: Browse movies and showtimes
**Flow:** user picks a city, sees the movies playing there, opens one and sees showtimes with theatre and seats left. [`browse: lists movies by city`, `api: GET /api/movies/:id/shows`]

**Error flow:** the movie id does not exist, or the show has already started. The API answers 404 / refuses the seat map for booking with a clear message. [`browse: unknown movie`, `book: show already started`]
