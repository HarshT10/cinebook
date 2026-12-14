import { BookingError } from './errors';

export interface Movie {
  id: string;
  title: string;
  language: string;
  genre: string;
  durationMin: number;
  certificate?: 'U' | 'UA' | 'A'; // Indian film certification
  synopsis?: string;
  tagline?: string;
  rating?: number; // out of 10
  votes?: number;
}
export interface Theatre { id: string; name: string; city: string; amenities?: string[] }
export interface Show { id: string; movieId: string; theatreId: string; startsAt: string }
export interface Catalog { movies: Movie[]; theatres: Theatre[]; shows: Show[] }

export interface Booking {
  id: string;
  showId: string;
  seats: string[];
  name: string;
  email: string;
  subtotal: number;
  fee: number;
  total: number;
  status: 'CONFIRMED' | 'CANCELLED';
  refund: number;
}

export interface SeatView { id: string; tier: 'Premium' | 'Standard'; price: number; booked: boolean; held: boolean }

// Seats reserved for one customer while they check out. Expires after HOLD_MS.
export interface Hold { id: string; showId: string; seats: string[]; expiresAt: string }

export const ROWS = ['A', 'B', 'C', 'D', 'E', 'F'];
export const SEATS_PER_ROW = 8;
export const MAX_SEATS_PER_BOOKING = 6;
export const FEE_PERCENT = 5;
export const CANCEL_CUTOFF_MS = 2 * 60 * 60 * 1000;
export const HOLD_MS = 5 * 60 * 1000;
const PREMIUM_ROWS = ['A', 'B'];
const PREMIUM_PRICE = 300;
const STANDARD_PRICE = 200;
export const TOTAL_SEATS = ROWS.length * SEATS_PER_ROW;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function seatInfo(id: string): { tier: 'Premium' | 'Standard'; price: number } | null {
  const m = /^([A-Z])(\d+)$/.exec(id);
  if (!m || !ROWS.includes(m[1])) return null;
  const n = Number(m[2]);
  if (n < 1 || n > SEATS_PER_ROW) return null;
  return PREMIUM_ROWS.includes(m[1])
    ? { tier: 'Premium', price: PREMIUM_PRICE }
    : { tier: 'Standard', price: STANDARD_PRICE };
}

// The only place money is rounded. Used by the server and the UI preview.
export function priceBreakdown(subtotal: number): { subtotal: number; fee: number; total: number } {
  const fee = Math.round((subtotal * FEE_PERCENT) / 100);
  return { subtotal, fee, total: subtotal + fee };
}

export class BookingService {
  private bookings = new Map<string, Booking>();
  private taken = new Map<string, Set<string>>(); // showId -> booked seat ids
  private holds = new Map<string, Hold>(); // holdId -> active hold
  private counter = 0;

  constructor(
    private catalog: Catalog,
    private now: () => Date = () => new Date(),
  ) {}

  listCities(): string[] {
    return [...new Set(this.catalog.theatres.map((t) => t.city))].sort();
  }

  listMovies(city?: string): Movie[] {
    return this.catalog.movies.filter((m) =>
      this.catalog.shows.some((s) => s.movieId === m.id && this.inCity(s, city)),
    );
  }

  getMovie(id: string): Movie {
    const movie = this.catalog.movies.find((m) => m.id === id);
    if (!movie) throw new BookingError('NOT_FOUND', `Movie "${id}" not found`);
    return { ...movie };
  }

  listShows(movieId: string, city?: string) {
    const movie = this.catalog.movies.find((m) => m.id === movieId);
    if (!movie) throw new BookingError('NOT_FOUND', `Movie "${movieId}" not found`);
    return this.catalog.shows
      .filter((s) => s.movieId === movieId && this.inCity(s, city))
      .map((s) => {
        const theatre = this.theatreOf(s);
        return {
          id: s.id,
          movieId,
          startsAt: s.startsAt,
          theatreId: theatre.id,
          theatreName: theatre.name,
          city: theatre.city,
          amenities: theatre.amenities ?? [],
          seatsLeft: TOTAL_SEATS - this.takenSet(s.id).size - this.heldSet(s.id).size,
        };
      });
  }

  getSeatMap(showId: string) {
    const show = this.showOrThrow(showId);
    const taken = this.takenSet(show.id);
    const held = this.heldSet(show.id);
    const rows = ROWS.map((row) => ({
      row,
      seats: Array.from({ length: SEATS_PER_ROW }, (_, i): SeatView => {
        const id = `${row}${i + 1}`;
        return { id, ...seatInfo(id)!, booked: taken.has(id), held: held.has(id) };
      }),
    }));
    return { showId: show.id, startsAt: show.startsAt, rows };
  }

  // Reserve seats for HOLD_MS while the customer checks out. Others see them as unavailable.
  hold(input: { showId: string; seats: string[] }): Hold {
    const show = this.showOrThrow(input.showId);
    const { seats } = this.validateSeats(show, input.seats);
    this.assertFree(show.id, seats);
    const hold: Hold = {
      id: crypto.randomUUID(), // unguessable, so nobody can release someone else's hold
      showId: show.id,
      seats,
      expiresAt: new Date(this.now().getTime() + HOLD_MS).toISOString(),
    };
    this.holds.set(hold.id, hold);
    return { ...hold, seats: [...seats] };
  }

  getHold(holdId: string): Hold {
    this.purgeExpiredHolds();
    const hold = this.holds.get(holdId);
    if (!hold) throw new BookingError('EXPIRED', 'Your seat hold has expired. Please pick your seats again.');
    return { ...hold, seats: [...hold.seats] };
  }

  releaseHold(holdId: string): void {
    this.purgeExpiredHolds();
    if (!this.holds.delete(holdId)) throw new BookingError('NOT_FOUND', 'Hold not found or already expired');
  }

  book(input: { showId: string; seats: string[]; name: string; email: string; holdId?: string }): Booking {
    const show = this.showOrThrow(input.showId);
    const name = (input.name ?? '').trim();
    const email = (input.email ?? '').trim();
    if (!name) throw new BookingError('INVALID', 'Name is required');
    if (!EMAIL.test(email)) throw new BookingError('INVALID', 'A valid email is required');
    const { seats, infos } = this.validateSeats(show, input.seats);

    if (input.holdId !== undefined) {
      const hold = this.holds.get(input.holdId); // purged in validateSeats, so expired holds are gone
      if (!hold) throw new BookingError('EXPIRED', 'Your seat hold has expired. Please pick your seats again.');
      const sameSeats = hold.seats.length === seats.length && seats.every((s) => hold.seats.includes(s));
      if (hold.showId !== show.id || !sameSeats) throw new BookingError('INVALID', 'Seats do not match your hold');
    }
    // Validate everything before changing state, so a failure books nothing.
    this.assertFree(show.id, seats, input.holdId);

    const taken = this.takenSet(show.id);
    const subtotal = infos.reduce((sum, i) => sum + i!.price, 0);
    const { fee, total } = priceBreakdown(subtotal);
    seats.forEach((s) => taken.add(s));
    if (input.holdId !== undefined) this.holds.delete(input.holdId);
    this.counter += 1;
    const booking: Booking = {
      id: `BK${String(this.counter).padStart(4, '0')}`,
      showId: show.id,
      seats,
      name,
      email,
      subtotal,
      fee,
      total,
      status: 'CONFIRMED',
      refund: 0,
    };
    this.bookings.set(booking.id, booking);
    return { ...booking };
  }

  // Human-readable context for a show, used when displaying a looked-up booking.
  describeShow(showId: string) {
    const show = this.showOrThrow(showId);
    const movie = this.catalog.movies.find((m) => m.id === show.movieId)!;
    const theatre = this.theatreOf(show);
    return {
      showId: show.id, movieId: movie.id, movieTitle: movie.title, durationMin: movie.durationMin,
      theatreName: theatre.name, city: theatre.city, startsAt: show.startsAt,
    };
  }

  getBooking(id: string): Booking {
    const b = this.bookings.get(String(id).trim().toUpperCase());
    if (!b) throw new BookingError('NOT_FOUND', `Booking "${id}" not found`);
    return { ...b };
  }

  cancel(id: string): Booking {
    const key = String(id).trim().toUpperCase();
    const b = this.bookings.get(key);
    if (!b) throw new BookingError('NOT_FOUND', `Booking "${id}" not found`);
    if (b.status === 'CANCELLED') throw new BookingError('CONFLICT', 'Booking is already cancelled');
    const show = this.showOrThrow(b.showId);
    if (this.startMs(show) - this.now().getTime() < CANCEL_CUTOFF_MS) {
      throw new BookingError('TOO_LATE', 'Bookings can only be cancelled up to 2 hours before the show');
    }
    const taken = this.takenSet(show.id);
    b.seats.forEach((s) => taken.delete(s));
    b.status = 'CANCELLED';
    b.refund = b.subtotal; // the convenience fee is non-refundable
    return { ...b };
  }

  // Shared by hold() and book(): normalise and check the requested seats. Also clears expired holds.
  private validateSeats(show: Show, rawSeats: string[]) {
    this.purgeExpiredHolds();
    if (this.startMs(show) <= this.now().getTime()) {
      throw new BookingError('INVALID', 'This show has already started');
    }
    const seats = (rawSeats ?? []).map((s) => String(s).trim().toUpperCase());
    if (seats.length === 0) throw new BookingError('INVALID', 'Select at least one seat');
    if (seats.length > MAX_SEATS_PER_BOOKING) {
      throw new BookingError('INVALID', `You can book at most ${MAX_SEATS_PER_BOOKING} seats at once`);
    }
    if (new Set(seats).size !== seats.length) throw new BookingError('INVALID', 'Duplicate seats in request');
    const infos = seats.map((s) => seatInfo(s));
    const bad = seats.filter((_, i) => !infos[i]);
    if (bad.length) throw new BookingError('INVALID', `Unknown seat(s): ${bad.join(', ')}`);
    return { seats, infos };
  }

  // Seats must be neither booked nor held by anyone else (the caller's own hold is allowed).
  private assertFree(showId: string, seats: string[], ownHoldId?: string): void {
    const taken = this.takenSet(showId);
    const booked = seats.filter((s) => taken.has(s));
    if (booked.length) throw new BookingError('CONFLICT', `Seat(s) already booked: ${booked.join(', ')}`);
    const held = this.heldSet(showId, ownHoldId);
    const busy = seats.filter((s) => held.has(s));
    if (busy.length) throw new BookingError('CONFLICT', `Seat(s) being held by another customer: ${busy.join(', ')}`);
  }

  // Holds expire lazily: every read/write first drops holds whose time is up.
  private purgeExpiredHolds(): void {
    const nowMs = this.now().getTime();
    for (const [id, h] of this.holds) if (Date.parse(h.expiresAt) <= nowMs) this.holds.delete(id);
  }

  private heldSet(showId: string, exceptHoldId?: string): Set<string> {
    this.purgeExpiredHolds();
    const set = new Set<string>();
    for (const h of this.holds.values()) {
      if (h.showId === showId && h.id !== exceptHoldId) h.seats.forEach((s) => set.add(s));
    }
    return set;
  }

  private inCity(show: Show, city?: string): boolean {
    return !city || this.theatreOf(show).city === city;
  }
  private theatreOf(show: Show): Theatre {
    return this.catalog.theatres.find((t) => t.id === show.theatreId)!;
  }
  private startMs(show: Show): number {
    return new Date(show.startsAt).getTime();
  }
  private showOrThrow(id: string): Show {
    const show = this.catalog.shows.find((s) => s.id === id);
    if (!show) throw new BookingError('NOT_FOUND', `Show "${id}" not found`);
    return show;
  }
  private takenSet(showId: string): Set<string> {
    let set = this.taken.get(showId);
    if (!set) this.taken.set(showId, (set = new Set()));
    return set;
  }
}
