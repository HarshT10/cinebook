# Use cases

Each use case has a happy flow and one error flow. The test names that cover them are shown in brackets (`file > describe > test`).

## UC1: Book seats
**Flow:** the user picks a movie and a show, selects seats (for example A1 and C1) and clicks **Pay**. The seats are **held for 5 minutes** (checkout shows a countdown, and other customers see them as "On hold"). They enter a name and email and confirm. They get a booking ID and a price breakdown, and those seats now show as booked for everyone.
- [`booking > book > confirms seats and computes prices (subtotal + 5% fee)`]
- [`booking > book > marks seats booked and reduces seats left`]
- [`api > api: bookings > POST /api/bookings creates a booking (201)`]

**Error flow: seat already taken.** Someone else booked one of the seats in the meantime. The server answers **409** and names the taken seats. **None** of the requested seats are booked (all-or-nothing). The UI closes checkout, shows an error toast, refreshes the seat map and keeps the user's seats that are still free, so they only re-pick the lost one.
- [`booking > book > rejects an already booked seat with CONFLICT`]
- [`booking > book > is all-or-nothing when one of several seats is taken`]
- [`api > api: bookings > double booking returns 409 and books nothing extra`]

**Error flow: the hold runs out.** The user waits more than 5 minutes in checkout. The seats are released for others, the UI closes checkout with a warning, and confirming with the old hold returns **410 Gone** without booking anything.
- [`holds > hold > frees the seats once the hold expires`], [`holds > hold > keeps the hold just before it expires`] (boundary)
- [`holds > book with a hold > rejects an expired hold with EXPIRED and books nothing`]
- [`api > api: holds > booking with an unknown hold returns 410`]

## UC2: Cancel a booking
**Flow:** the user enters a booking ID, sees the booking and cancels it more than 2 hours before the show. The seats are released and the ticket price is refunded (the 5% fee is not).
- [`booking > cancel > releases seats and refunds the ticket price (fee is non-refundable)`]
- [`booking > cancel > lets a released seat be booked again`]
- [`api > api: cancel > cancel returns the refund`]

**Error flow: too late to cancel.** The show starts in less than 2 hours. The server answers **422** with "Bookings can only be cancelled up to 2 hours before the show", and nothing changes. Related refusals: already cancelled (409) and unknown ID (404).
- [`booking > cancel > refuses to cancel less than 2 hours before the show`]
- [`booking > cancel > allows cancelling exactly 2 hours before the show`] (boundary)
- [`booking > cancel > refuses to cancel twice`], [`booking > cancel > unknown booking id is NOT_FOUND`]
- [`api > api: cancel > cancel within 2 hours returns 422`]

## UC3: Browse movies and showtimes
**Flow:** the user picks a city, sees the movies playing there, opens one and sees showtimes with theatre and seats left.
- [`booking > browse > filters movies by city`], [`booking > browse > lists shows for a movie with theatre and seats left`]
- [`api > api: browse > GET /api/movies/:id/shows returns shows`]

**Error flow: unknown movie.** A stale or typed link asks for a movie that does not exist. The server answers **404** with a readable message instead of crashing or returning an empty 200.
- [`booking > browse > unknown movie is NOT_FOUND`]
- [`api > api: browse > unknown movie returns 404 with a message`]

## Input errors (shared by all use cases)
Malformed JSON, a non-object body, `seats` that is not an array, an empty seat list, more than 6 seats, duplicate seats, nonexistent seats, a blank name, a bad email, or a show that has already started all return **400** with a clear message.
