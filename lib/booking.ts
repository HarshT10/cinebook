import { BookingError } from './errors';

export interface Movie { id: string; title: string; language: string; genre: string; durationMin: number }
export interface Theatre { id: string; name: string; city: string }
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

export interface SeatView { id: string; tier: 'Premium' | 'Standard'; price: number; booked: boolean }

export const ROWS = ['A', 'B', 'C', 'D', 'E', 'F'];
export const SEATS_PER_ROW = 8;
export const MAX_SEATS_PER_BOOKING = 6;
export const FEE_PERCENT = 5;
export const CANCEL_CUTOFF_MS = 2 * 60 * 60 * 1000;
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
          theatreName: theatre.name,
          city: theatre.city,
          seatsLeft: TOTAL_SEATS - this.takenSet(s.id).size,
        };
      });
  }

  getSeatMap(showId: string) {
    const show = this.showOrThrow(showId);
    const taken = this.takenSet(show.id);
    const rows = ROWS.map((row) => ({
      row,
      seats: Array.from({ length: SEATS_PER_ROW }, (_, i): SeatView => {
        const id = `${row}${i + 1}`;
        return { id, ...seatInfo(id)!, booked: taken.has(id) };
      }),
    }));
    return { showId: show.id, startsAt: show.startsAt, rows };
  }

  book(input: { showId: string; seats: string[]; name: string; email: string }): Booking {
    const show = this.showOrThrow(input.showId);
    const name = (input.name ?? '').trim();
    const email = (input.email ?? '').trim();
    if (!name) throw new BookingError('INVALID', 'Name is required');
    if (!EMAIL.test(email)) throw new BookingError('INVALID', 'A valid email is required');
    if (this.startMs(show) <= this.now().getTime()) {
      throw new BookingError('INVALID', 'This show has already started');
    }

    const seats = (input.seats ?? []).map((s) => String(s).trim().toUpperCase());
    if (seats.length === 0) throw new BookingError('INVALID', 'Select at least one seat');
    if (seats.length > MAX_SEATS_PER_BOOKING) {
      throw new BookingError('INVALID', `You can book at most ${MAX_SEATS_PER_BOOKING} seats at once`);
    }
    if (new Set(seats).size !== seats.length) throw new BookingError('INVALID', 'Duplicate seats in request');
    const infos = seats.map((s) => seatInfo(s));
    const bad = seats.filter((_, i) => !infos[i]);
    if (bad.length) throw new BookingError('INVALID', `Unknown seat(s): ${bad.join(', ')}`);

    // Validate everything before changing state, so a failure books nothing.
    const taken = this.takenSet(show.id);
    const clash = seats.filter((s) => taken.has(s));
    if (clash.length) throw new BookingError('CONFLICT', `Seat(s) already booked: ${clash.join(', ')}`);

    const subtotal = infos.reduce((sum, i) => sum + i!.price, 0);
    const { fee, total } = priceBreakdown(subtotal);
    seats.forEach((s) => taken.add(s));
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
    return { showId: show.id, movieTitle: movie.title, theatreName: theatre.name, city: theatre.city, startsAt: show.startsAt };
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
