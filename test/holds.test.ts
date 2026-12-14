import { beforeEach, describe, expect, it } from 'vitest';
import { BookingService, HOLD_MS } from '@/lib/booking';
import { BookingError } from '@/lib/errors';
import { NOW, catalog } from './fixtures';

const guest = { name: 'Asha Rao', email: 'asha@example.com' };
let svc: BookingService;
let now: Date;

beforeEach(() => {
  now = new Date(NOW);
  svc = new BookingService(catalog, () => now);
});

const advance = (ms: number) => (now = new Date(now.getTime() + ms));
const seat = (id: string) => svc.getSeatMap('s1').rows.flatMap((r) => r.seats).find((s) => s.id === id)!;

function codeOf(fn: () => unknown): string | undefined {
  try {
    fn();
  } catch (e) {
    return e instanceof BookingError ? e.code : 'OTHER';
  }
  return undefined;
}

describe('hold', () => {
  it('holds seats for 5 minutes and returns an unguessable id', () => {
    const h = svc.hold({ showId: 's1', seats: ['a1', 'A2'] });
    expect(HOLD_MS).toBe(5 * 60 * 1000);
    expect(h.seats).toEqual(['A1', 'A2']);
    expect(h.expiresAt).toBe(new Date(NOW.getTime() + HOLD_MS).toISOString());
    expect(h.id).toMatch(/^[0-9a-f-]{36}$/);
  });
  it('shows held seats as held and reduces seats left', () => {
    svc.hold({ showId: 's1', seats: ['A1'] });
    expect(seat('A1')).toMatchObject({ held: true, booked: false });
    expect(svc.listShows('m1')[0].seatsLeft).toBe(47);
  });
  it('rejects holding a seat someone else is holding', () => {
    svc.hold({ showId: 's1', seats: ['A1'] });
    expect(codeOf(() => svc.hold({ showId: 's1', seats: ['A1', 'A2'] }))).toBe('CONFLICT');
  });
  it('rejects holding an already booked seat', () => {
    svc.book({ showId: 's1', seats: ['A1'], ...guest });
    expect(codeOf(() => svc.hold({ showId: 's1', seats: ['A1'] }))).toBe('CONFLICT');
  });
  it('validates seats like a booking', () => {
    expect(codeOf(() => svc.hold({ showId: 's1', seats: ['Z9'] }))).toBe('INVALID');
    expect(codeOf(() => svc.hold({ showId: 's1', seats: [] }))).toBe('INVALID');
    expect(codeOf(() => svc.hold({ showId: 's3', seats: ['A1'] }))).toBe('INVALID'); // started
    expect(codeOf(() => svc.hold({ showId: 'zzz', seats: ['A1'] }))).toBe('NOT_FOUND');
  });
  it('blocks a direct booking of a held seat', () => {
    svc.hold({ showId: 's1', seats: ['A1'] });
    expect(codeOf(() => svc.book({ showId: 's1', seats: ['A1'], ...guest }))).toBe('CONFLICT');
  });
  it('frees the seats once the hold expires', () => {
    svc.hold({ showId: 's1', seats: ['A1'] });
    advance(HOLD_MS);
    expect(seat('A1').held).toBe(false);
    expect(svc.hold({ showId: 's1', seats: ['A1'] }).seats).toEqual(['A1']);
  });
  it('keeps the hold just before it expires', () => {
    svc.hold({ showId: 's1', seats: ['A1'] });
    advance(HOLD_MS - 1);
    expect(seat('A1').held).toBe(true);
  });
});

describe('book with a hold', () => {
  it('turns the hold into a booking and clears the hold', () => {
    const h = svc.hold({ showId: 's1', seats: ['A1', 'C1'] });
    const b = svc.book({ showId: 's1', seats: ['A1', 'C1'], holdId: h.id, ...guest });
    expect(b).toMatchObject({ status: 'CONFIRMED', total: 525 });
    expect(seat('A1')).toMatchObject({ booked: true, held: false });
    expect(codeOf(() => svc.releaseHold(h.id))).toBe('NOT_FOUND'); // hold is used up
  });
  it('rejects an expired hold with EXPIRED and books nothing', () => {
    const h = svc.hold({ showId: 's1', seats: ['A1'] });
    advance(HOLD_MS + 1);
    expect(codeOf(() => svc.book({ showId: 's1', seats: ['A1'], holdId: h.id, ...guest }))).toBe('EXPIRED');
    expect(seat('A1').booked).toBe(false);
  });
  it('rejects a hold whose seats do not match the request', () => {
    const h = svc.hold({ showId: 's1', seats: ['A1'] });
    expect(codeOf(() => svc.book({ showId: 's1', seats: ['A1', 'A2'], holdId: h.id, ...guest }))).toBe('INVALID');
  });
  it('rejects a hold for a different show', () => {
    const h = svc.hold({ showId: 's1', seats: ['A1'] });
    expect(codeOf(() => svc.book({ showId: 's2', seats: ['A1'], holdId: h.id, ...guest }))).toBe('INVALID');
  });
  it('rejects an unknown hold id with EXPIRED', () => {
    // Unknown and expired look the same to the client: the hold is gone.
    expect(codeOf(() => svc.book({ showId: 's1', seats: ['A1'], holdId: 'nope', ...guest }))).toBe('EXPIRED');
  });
});

describe('releaseHold', () => {
  it('frees the seats immediately', () => {
    const h = svc.hold({ showId: 's1', seats: ['A1'] });
    svc.releaseHold(h.id);
    expect(seat('A1').held).toBe(false);
  });
  it('unknown hold is NOT_FOUND', () => {
    expect(codeOf(() => svc.releaseHold('nope'))).toBe('NOT_FOUND');
  });
});

describe('getHold', () => {
  it('returns an active hold', () => {
    const h = svc.hold({ showId: 's1', seats: ['A1'] });
    expect(svc.getHold(h.id)).toMatchObject({ id: h.id, seats: ['A1'], showId: 's1' });
  });
  it('treats an expired hold as EXPIRED', () => {
    const h = svc.hold({ showId: 's1', seats: ['A1'] });
    advance(HOLD_MS);
    expect(codeOf(() => svc.getHold(h.id))).toBe('EXPIRED');
  });
  it('treats an unknown hold as EXPIRED', () => {
    expect(codeOf(() => svc.getHold('nope'))).toBe('EXPIRED');
  });
});
