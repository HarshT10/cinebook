import { describe, expect, it } from 'vitest';
import { createCatalog, SHOW_SLOTS } from '@/lib/data';

const BASE = new Date(2030, 0, 1, 22, 20); // late evening: today's slots are over
const catalog = createCatalog(BASE);
const hhmm = (iso: string) => {
  const d = new Date(iso);
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
};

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
});
