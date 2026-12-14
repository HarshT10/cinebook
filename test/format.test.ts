import { describe, expect, it } from 'vitest';
import { availability, dayLabel, groupShowsByDay } from '@/lib/format';
import { priceBreakdown } from '@/lib/booking';

// Local-time dates so the tests pass in any timezone (CI runs in UTC).
const NOW = new Date(2030, 0, 1, 10, 0);
const at = (day: number, hour: number) => new Date(2030, 0, day, hour, 0).toISOString();

describe('dayLabel', () => {
  it('labels today', () => expect(dayLabel(at(1, 20), NOW)).toBe('Today'));
  it('labels tomorrow', () => expect(dayLabel(at(2, 9), NOW)).toBe('Tomorrow'));
  it('labels later days with weekday and date', () => {
    expect(dayLabel(at(4, 9), NOW)).toMatch(/Fri.*4/);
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
