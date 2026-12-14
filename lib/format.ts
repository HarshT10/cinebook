// Pure display helpers for the UI. Kept out of components so they can be unit-tested.

// Showtimes are shown in the cinema's timezone (India), not the server's or the viewer's.
// This also keeps server-rendered HTML identical to what the browser renders (no hydration mismatch).
export const CINEMA_TZ = 'Asia/Kolkata';
const KEY = new Intl.DateTimeFormat('en-CA', { timeZone: CINEMA_TZ, year: 'numeric', month: '2-digit', day: '2-digit' });
const DAY = 24 * 60 * 60 * 1000;

/** Calendar date in cinema time, as YYYY-MM-DD. */
export const dateKey = (when: string | Date): string => KEY.format(new Date(when));

export function dayLabel(iso: string, now: Date = new Date()): string {
  const key = dateKey(iso);
  if (key === dateKey(now)) return 'Today';
  if (key === dateKey(new Date(now.getTime() + DAY))) return 'Tomorrow'; // India has no DST, so +24h is safe
  return new Date(iso).toLocaleDateString('en-IN', { timeZone: CINEMA_TZ, weekday: 'short', day: 'numeric', month: 'short' });
}

export function timeLabel(iso: string): string {
  return new Date(iso).toLocaleTimeString('en-IN', { timeZone: CINEMA_TZ, hour: 'numeric', minute: '2-digit' });
}

/** Pieces for a date-strip pill, from a YYYY-MM-DD cinema date. */
export function dateParts(key: string): { weekday: string; day: string; month: string } {
  const noon = new Date(`${key}T12:00:00+05:30`);
  const part = (o: Intl.DateTimeFormatOptions) => noon.toLocaleDateString('en-IN', { timeZone: CINEMA_TZ, ...o });
  return { weekday: part({ weekday: 'short' }), day: part({ day: 'numeric' }), month: part({ month: 'short' }) };
}

export function groupShowsByDay<T extends { startsAt: string }>(
  shows: T[],
  now: Date = new Date(),
): { key: string; label: string; shows: T[] }[] {
  const sorted = [...shows].sort((a, b) => Date.parse(a.startsAt) - Date.parse(b.startsAt));
  const groups = new Map<string, { key: string; label: string; shows: T[] }>();
  for (const show of sorted) {
    const key = dateKey(show.startsAt);
    if (!groups.has(key)) groups.set(key, { key, label: dayLabel(show.startsAt, now), shows: [] });
    groups.get(key)!.shows.push(show);
  }
  return [...groups.values()];
}

export type Availability = 'available' | 'filling' | 'soldout';

export function availability(seatsLeft: number, totalSeats: number): Availability {
  if (seatsLeft <= 0) return 'soldout';
  return seatsLeft / totalSeats < 0.25 ? 'filling' : 'available';
}

export function filterMovies<T extends { title: string; genre: string; language: string }>(
  movies: T[],
  f: { query?: string; genre?: string; language?: string },
): T[] {
  const q = (f.query ?? '').trim().toLowerCase();
  return movies.filter(
    (m) =>
      (!q || m.title.toLowerCase().includes(q)) &&
      (!f.genre || m.genre === f.genre) &&
      (!f.language || m.language === f.language),
  );
}

/** 24600 -> "24.6K", like vote counts on ticketing apps. */
export function compactCount(n: number): string {
  if (n < 1000) return String(n);
  return `${(Math.round(n / 100) / 10).toString()}K`;
}
