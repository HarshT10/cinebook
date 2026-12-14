import { describe, expect, it } from 'vitest';
import { createCatalog, SHOW_SLOTS } from '@/lib/data';

const BASE = new Date('2030-01-01T22:20:00+05:30'); // late evening in India: today's slots are over
const catalog = createCatalog(BASE);
// Slot times are cinema (IST) times, so check them in IST whatever timezone the tests run in.
const hhmm = (iso: string) =>
  new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(new Date(iso));

describe('demo data', () => {
  it('only creates shows in the future', () => {
    expect(catalog.shows.every((s) => Date.parse(s.startsAt) > BASE.getTime())).toBe(true);
  });
  it('uses realistic cinema slot times', () => {
    expect(catalog.shows.every((s) => SHOW_SLOTS.includes(hhmm(s.startsAt)))).toBe(true);
  });
  it('gives every movie and every city at least one show', () => {
    const theatreCity = new Map(catalog.theatres.map((t) => [t.id, t.city]));
    for (const m of catalog.movies) expect(catalog.shows.some((s) => s.movieId === m.id)).toBe(true);
    for (const city of new Set(theatreCity.values())) {
      expect(catalog.shows.some((s) => theatreCity.get(s.theatreId) === city)).toBe(true);
    }
  });
  it('has unique show ids', () => {
    expect(new Set(catalog.shows.map((s) => s.id)).size).toBe(catalog.shows.length);
  });
});

describe('demo movie details', () => {
  it('gives every movie an age certificate and a synopsis', () => {
    for (const m of catalog.movies) {
      expect(['U', 'UA', 'A']).toContain(m.certificate);
      expect(m.synopsis?.length ?? 0).toBeGreaterThan(20);
    }
  });
  it('gives every movie a rating out of 10, a vote count and a tagline', () => {
    for (const m of catalog.movies) {
      expect(m.rating).toBeGreaterThan(0);
      expect(m.rating).toBeLessThanOrEqual(10);
      expect(m.votes).toBeGreaterThan(0);
      expect(m.tagline?.length ?? 0).toBeGreaterThan(5);
    }
  });
  it('starts the first slot of the next day at 10:00 IST', () => {
    const first = catalog.shows.map((s) => s.startsAt).sort()[0];
    expect(first).toBe('2030-01-02T04:30:00.000Z');
  });
});

describe('demo theatres', () => {
  it('lists amenities for every theatre', () => {
    for (const t of catalog.theatres) expect(t.amenities?.length ?? 0).toBeGreaterThan(0);
  });
});
