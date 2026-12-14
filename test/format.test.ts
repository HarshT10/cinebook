import { describe, expect, it } from 'vitest';
import { availability, compactCount, dateKey, dayLabel, groupShowsByDay, timeLabel } from '@/lib/format';
import { priceBreakdown } from '@/lib/booking';

// Showtimes are displayed in cinema time (India, UTC+05:30) whatever the server's or viewer's timezone.
const NOW = new Date('2030-01-01T10:00:00+05:30');
const at = (day: number, hour: number) =>
  new Date(`2030-01-${String(day).padStart(2, '0')}T${String(hour).padStart(2, '0')}:00:00+05:30`).toISOString();

describe('dayLabel', () => {
  it('labels today', () => expect(dayLabel(at(1, 20), NOW)).toBe('Today'));
  it('labels tomorrow', () => expect(dayLabel(at(2, 9), NOW)).toBe('Tomorrow'));
  it('labels later days with weekday and date', () => {
    expect(dayLabel(at(4, 9), NOW)).toMatch(/Fri.*4/);
  });
});

describe('cinema time (IST)', () => {
  it('decides the day in IST, not UTC', () => {
    // 01:00 IST on Jan 2 is still Jan 1 in UTC
    expect(dayLabel('2030-01-02T01:00:00+05:30', NOW)).toBe('Tomorrow');
  });
  it('formats times in IST', () => {
    expect(timeLabel('2030-01-01T12:30:00Z')).toMatch(/^6:00\spm$/i);
  });
  it('gives an IST calendar date key', () => {
    expect(dateKey('2030-01-01T20:00:00Z')).toBe('2030-01-02'); // 01:30 IST next day
  });
});

describe('groupShowsByDay', () => {
  const shows = [
    { id: 'c', startsAt: at(2, 9) },
    { id: 'b', startsAt: at(1, 18) },
    { id: 'a', startsAt: at(1, 13) },
  ];
  it('groups by calendar day in date order', () => {
    const groups = groupShowsByDay(shows, NOW);
    expect(groups.map((g) => g.label)).toEqual(['Today', 'Tomorrow']);
    expect(groups.map((g) => g.key)).toEqual(['2030-01-01', '2030-01-02']);
  });
  it('sorts shows by time within a day', () => {
    expect(groupShowsByDay(shows, NOW)[0].shows.map((s) => s.id)).toEqual(['a', 'b']);
  });
  it('returns no groups for no shows', () => expect(groupShowsByDay([], NOW)).toEqual([]));
});

describe('availability', () => {
  it('is sold out at 0 seats', () => expect(availability(0, 48)).toBe('soldout'));
  it('is filling fast under 25% left', () => expect(availability(11, 48)).toBe('filling'));
  it('is available otherwise', () => expect(availability(12, 48)).toBe('available'));
});

describe('priceBreakdown', () => {
  it('adds a 5% fee', () => expect(priceBreakdown(500)).toEqual({ subtotal: 500, fee: 25, total: 525 }));
  it('rounds the fee to whole rupees', () => expect(priceBreakdown(210).fee).toBe(11)); // 10.5 -> 11
  it('is zero for nothing selected', () => expect(priceBreakdown(0)).toEqual({ subtotal: 0, fee: 0, total: 0 }));
});

describe('compactCount', () => {
  it('keeps small numbers as they are', () => expect(compactCount(980)).toBe('980'));
  it('shortens thousands to one decimal', () => expect(compactCount(24600)).toBe('24.6K'));
  it('drops a trailing .0', () => expect(compactCount(18000)).toBe('18K'));
});
