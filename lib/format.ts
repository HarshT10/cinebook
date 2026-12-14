// Pure display helpers for the UI. Kept out of components so they can be unit-tested.

const dayKey = (d: Date) => `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;

export function dayLabel(iso: string, now: Date = new Date()): string {
  const d = new Date(iso);
  const tomorrow = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  if (dayKey(d) === dayKey(now)) return 'Today';
  if (dayKey(d) === dayKey(tomorrow)) return 'Tomorrow';
  return d.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' });
}

export function timeLabel(iso: string): string {
  return new Date(iso).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' });
}

export function groupShowsByDay<T extends { startsAt: string }>(
  shows: T[],
  now: Date = new Date(),
): { key: string; label: string; shows: T[] }[] {
  const sorted = [...shows].sort((a, b) => Date.parse(a.startsAt) - Date.parse(b.startsAt));
  const groups = new Map<string, { key: string; label: string; shows: T[] }>();
  for (const show of sorted) {
    const key = dayKey(new Date(show.startsAt));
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
