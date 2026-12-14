import { beforeEach, describe, expect, it } from 'vitest';
import { BookingService } from '@/lib/booking';
import { BookingError } from '@/lib/errors';

const NOW = new Date('2030-01-01T10:00:00Z');

const catalog = {
  movies: [
    { id: 'm1', title: 'Space Run', language: 'English', genre: 'Sci-Fi', durationMin: 120 },
    { id: 'm2', title: 'Monsoon Love', language: 'Hindi', genre: 'Romance', durationMin: 140 },
    { id: 'm3', title: 'No Shows Yet', language: 'English', genre: 'Drama', durationMin: 100 },
  ],
  theatres: [
    { id: 't1', name: 'Grand Cinema', city: 'Mumbai' },
    { id: 't2', name: 'Lake View', city: 'Pune' },
  ],
  shows: [
    { id: 's1', movieId: 'm1', theatreId: 't1', startsAt: '2030-01-01T18:00:00Z' }, // 8h away
    { id: 's2', movieId: 'm1', theatreId: 't2', startsAt: '2030-01-01T11:00:00Z' }, // 1h away
    { id: 's3', movieId: 'm2', theatreId: 't1', startsAt: '2030-01-01T09:00:00Z' }, // started
    { id: 's4', movieId: 'm2', theatreId: 't1', startsAt: '2030-01-01T12:00:00Z' }, // exactly 2h away
  ],
};

const guest = { name: 'Asha Rao', email: 'asha@example.com' };
let svc: BookingService;
let now: Date;

beforeEach(() => {
  now = new Date(NOW);
  svc = new BookingService(catalog, () => now);
});

function codeOf(fn: () => unknown): string | undefined {
  try {
    fn();
  } catch (e) {
    return e instanceof BookingError ? e.code : 'OTHER';
  }
  return undefined;
}

describe('browse', () => {
  it('lists movies that have shows, across all cities', () => {
    expect(svc.listMovies().map((m) => m.id)).toEqual(['m1', 'm2']);
  });
  it('filters movies by city', () => {
    expect(svc.listMovies('Pune').map((m) => m.id)).toEqual(['m1']);
  });
  it('returns an empty list for a city with no shows', () => {
    expect(svc.listMovies('Delhi')).toEqual([]);
  });
  it('lists cities alphabetically', () => {
    expect(svc.listCities()).toEqual(['Mumbai', 'Pune']);
  });
  it('lists shows for a movie with theatre and seats left', () => {
    const shows = svc.listShows('m1');
    expect(shows).toHaveLength(2);
    expect(shows[0]).toMatchObject({ id: 's1', theatreName: 'Grand Cinema', city: 'Mumbai', seatsLeft: 48 });
  });
  it('filters shows by city', () => {
    expect(svc.listShows('m1', 'Pune').map((s) => s.id)).toEqual(['s2']);
  });
  it('unknown movie is NOT_FOUND', () => {
    expect(codeOf(() => svc.listShows('nope'))).toBe('NOT_FOUND');
  });
});

describe('seat map', () => {
  it('has 6 rows of 8 seats with tiered prices', () => {
    const map = svc.getSeatMap('s1');
    expect(map.rows).toHaveLength(6);
    expect(map.rows.every((r) => r.seats.length === 8)).toBe(true);
    expect(map.rows[0].seats[0]).toMatchObject({ id: 'A1', tier: 'Premium', price: 300, booked: false });
    expect(map.rows[2].seats[0]).toMatchObject({ id: 'C1', tier: 'Standard', price: 200 });
  });
  it('unknown show is NOT_FOUND', () => {
    expect(codeOf(() => svc.getSeatMap('zzz'))).toBe('NOT_FOUND');
  });
});

describe('book', () => {
  it('confirms seats and computes prices (subtotal + 5% fee)', () => {
    const b = svc.book({ showId: 's1', seats: ['A1', 'C1'], ...guest });
    expect(b).toMatchObject({ status: 'CONFIRMED', subtotal: 500, fee: 25, total: 525, seats: ['A1', 'C1'] });
  });
  it('issues sequential booking ids', () => {
    expect(svc.book({ showId: 's1', seats: ['A1'], ...guest }).id).toBe('BK0001');
    expect(svc.book({ showId: 's1', seats: ['A2'], ...guest }).id).toBe('BK0002');
  });
  it('marks seats booked and reduces seats left', () => {
    svc.book({ showId: 's1', seats: ['A1', 'A2'], ...guest });
    expect(svc.getSeatMap('s1').rows[0].seats[0].booked).toBe(true);
    expect(svc.listShows('m1')[0].seatsLeft).toBe(46);
  });
  it('normalises lowercase seat ids', () => {
    expect(svc.book({ showId: 's1', seats: ['a1'], ...guest }).seats).toEqual(['A1']);
  });
  it('rejects an already booked seat with CONFLICT', () => {
    svc.book({ showId: 's1', seats: ['A1'], ...guest });
    expect(codeOf(() => svc.book({ showId: 's1', seats: ['A1'], ...guest }))).toBe('CONFLICT');
  });
  it('is all-or-nothing when one of several seats is taken', () => {
    svc.book({ showId: 's1', seats: ['A2'], ...guest });
    expect(codeOf(() => svc.book({ showId: 's1', seats: ['A1', 'A2'], ...guest }))).toBe('CONFLICT');
    expect(svc.getSeatMap('s1').rows[0].seats[0].booked).toBe(false); // A1 untouched
  });
  it('allows the same seat in a different show', () => {
    svc.book({ showId: 's1', seats: ['A1'], ...guest });
    expect(svc.book({ showId: 's2', seats: ['A1'], ...guest }).status).toBe('CONFIRMED');
  });
  it('rejects an empty seat list', () => {
    expect(codeOf(() => svc.book({ showId: 's1', seats: [], ...guest }))).toBe('INVALID');
  });
  it('rejects more than 6 seats', () => {
    const seats = ['A1', 'A2', 'A3', 'A4', 'A5', 'A6', 'A7'];
    expect(codeOf(() => svc.book({ showId: 's1', seats, ...guest }))).toBe('INVALID');
  });
  it('rejects duplicate seats in one request', () => {
    expect(codeOf(() => svc.book({ showId: 's1', seats: ['A1', 'A1'], ...guest }))).toBe('INVALID');
  });
  it('rejects a seat that does not exist', () => {
    expect(codeOf(() => svc.book({ showId: 's1', seats: ['Z9'], ...guest }))).toBe('INVALID');
  });
  it('rejects a blank name', () => {
    expect(codeOf(() => svc.book({ showId: 's1', seats: ['A1'], name: '  ', email: guest.email }))).toBe('INVALID');
  });
  it('rejects a malformed email', () => {
    expect(codeOf(() => svc.book({ showId: 's1', seats: ['A1'], name: 'Asha', email: 'not-an-email' }))).toBe('INVALID');
  });
  it('rejects booking for a show that already started', () => {
    expect(codeOf(() => svc.book({ showId: 's3', seats: ['A1'], ...guest }))).toBe('INVALID');
  });
  it('unknown show is NOT_FOUND', () => {
    expect(codeOf(() => svc.book({ showId: 'zzz', seats: ['A1'], ...guest }))).toBe('NOT_FOUND');
  });
});

describe('cancel', () => {
  it('releases seats and refunds the ticket price (fee is non-refundable)', () => {
    const b = svc.book({ showId: 's1', seats: ['A1', 'C1'], ...guest });
    const c = svc.cancel(b.id);
    expect(c).toMatchObject({ status: 'CANCELLED', refund: 500 });
    expect(svc.getSeatMap('s1').rows[0].seats[0].booked).toBe(false);
  });
  it('lets a released seat be booked again', () => {
    const b = svc.book({ showId: 's1', seats: ['A1'], ...guest });
    svc.cancel(b.id);
    expect(svc.book({ showId: 's1', seats: ['A1'], ...guest }).status).toBe('CONFIRMED');
  });
  it('refuses to cancel less than 2 hours before the show', () => {
    const b = svc.book({ showId: 's2', seats: ['A1'], ...guest });
    expect(codeOf(() => svc.cancel(b.id))).toBe('TOO_LATE');
  });
  it('allows cancelling exactly 2 hours before the show', () => {
    const b = svc.book({ showId: 's4', seats: ['A1'], ...guest });
    expect(svc.cancel(b.id).status).toBe('CANCELLED');
  });
  it('refuses to cancel twice', () => {
    const b = svc.book({ showId: 's1', seats: ['A1'], ...guest });
    svc.cancel(b.id);
    expect(codeOf(() => svc.cancel(b.id))).toBe('CONFLICT');
  });
  it('unknown booking id is NOT_FOUND', () => {
    expect(codeOf(() => svc.cancel('BK9999'))).toBe('NOT_FOUND');
    expect(codeOf(() => svc.getBooking('BK9999'))).toBe('NOT_FOUND');
  });
  it('getBooking returns the stored booking', () => {
    const b = svc.book({ showId: 's1', seats: ['A1'], ...guest });
    expect(svc.getBooking(b.id.toLowerCase())).toMatchObject({ id: b.id, name: 'Asha Rao' });
  });
});
