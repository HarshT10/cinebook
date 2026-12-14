import { describe, expect, it } from 'vitest';
import { filterMovies } from '@/lib/format';
import { bestSeats } from '@/lib/seats';
import { toICS } from '@/lib/ics';
import { addRecent } from '@/lib/recent';
import type { Movie } from '@/lib/booking';

const movies: Movie[] = [
  { id: 'm1', title: 'Neon Horizon', language: 'English', genre: 'Sci-Fi', durationMin: 128 },
  { id: 'm2', title: 'Monsoon Letters', language: 'Hindi', genre: 'Romance', durationMin: 142 },
  { id: 'm3', title: 'Dragon Ridge', language: 'English', genre: 'Action', durationMin: 135 },
];

describe('filterMovies', () => {
  it('returns everything with no filters', () => expect(filterMovies(movies, {})).toHaveLength(3));
  it('searches titles case-insensitively', () => {
    expect(filterMovies(movies, { query: 'NEON' }).map((m) => m.id)).toEqual(['m1']);
  });
  it('ignores surrounding spaces in the query', () => {
    expect(filterMovies(movies, { query: '  dragon ' }).map((m) => m.id)).toEqual(['m3']);
  });
  it('filters by genre and language together', () => {
    expect(filterMovies(movies, { language: 'English', genre: 'Action' }).map((m) => m.id)).toEqual(['m3']);
  });
  it('returns nothing when no movie matches', () => expect(filterMovies(movies, { query: 'zzz' })).toEqual([]));
});

// Seat map helper: rows A-F x 8 seats, with optional booked/held seats.
const map = (taken: string[] = []) => ({
  rows: ['A', 'B', 'C', 'D', 'E', 'F'].map((row) => ({
    row,
    seats: Array.from({ length: 8 }, (_, i) => {
      const id = `${row}${i + 1}`;
      return { id, tier: (row < 'C' ? 'Premium' : 'Standard') as 'Premium' | 'Standard', price: row < 'C' ? 300 : 200, booked: taken.includes(id), held: false };
    }),
  })),
});

describe('bestSeats', () => {
  it('picks adjacent seats in the best row, next to the centre aisle', () => {
    expect(bestSeats(map(), 2)).toEqual(['C3', 'C4']);
  });
  it('never splits a small group across the aisle', () => {
    const seats = bestSeats(map(), 3)!;
    const nums = seats.map((s) => Number(s.slice(1)));
    expect(nums.every((n) => n <= 4) || nums.every((n) => n >= 5)).toBe(true);
  });
  it('skips booked and held seats', () => {
    const m = map(['C3', 'C4']);
    m.rows[2].seats[4].held = true; // C5
    expect(bestSeats(m, 2)).toEqual(['C6', 'C7']);
  });
  it('can stay within one tier', () => {
    expect(bestSeats(map(), 2, 'Premium')).toEqual(['B3', 'B4']);
  });
  it('crosses the aisle only when the group cannot fit on one side', () => {
    const seats = bestSeats(map(), 6)!;
    expect(seats).toHaveLength(6);
    expect(new Set(seats.map((s) => s[0])).size).toBe(1); // still one row
  });
  it('returns null when no block fits', () => {
    const everything = ['A', 'B', 'C', 'D', 'E', 'F'].flatMap((r) => [1, 3, 5, 7].map((n) => `${r}${n}`));
    expect(bestSeats(map(everything), 2)).toBeNull();
  });
});

describe('toICS', () => {
  const ics = toICS({
    uid: 'BK0001@cinebook',
    title: 'Neon Horizon',
    startsAt: '2030-01-01T18:00:00Z',
    durationMin: 128,
    location: 'Regal Screens, Mumbai',
    description: 'Seats A1, A2; booking BK0001',
  });
  it('is a calendar event with CRLF line endings', () => {
    expect(ics.startsWith('BEGIN:VCALENDAR\r\n')).toBe(true);
    expect(ics).toContain('BEGIN:VEVENT\r\n');
    expect(ics.trimEnd().endsWith('END:VCALENDAR')).toBe(true);
  });
  it('uses UTC start and end times from the duration', () => {
    expect(ics).toContain('DTSTART:20300101T180000Z');
    expect(ics).toContain('DTEND:20300101T200800Z');
  });
  it('escapes commas and semicolons in text', () => {
    expect(ics).toContain('LOCATION:Regal Screens\\, Mumbai');
    expect(ics).toContain('DESCRIPTION:Seats A1\\, A2\\; booking BK0001');
  });
});

describe('addRecent', () => {
  it('puts the newest id first without duplicates', () => {
    expect(addRecent(['BK0001', 'BK0002'], 'BK0002')).toEqual(['BK0002', 'BK0001']);
  });
  it('keeps at most 5', () => {
    expect(addRecent(['5', '4', '3', '2', '1'], '6')).toEqual(['6', '5', '4', '3', '2']);
  });
});
