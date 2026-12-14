import type { Catalog } from './booking';

const HOUR = 3600 * 1000;
const DAY = 24 * HOUR;

// Demo data. Showtimes are generated relative to "now" so there are always upcoming shows.
export function createCatalog(base: Date = new Date()): Catalog {
  const movies = [
    { id: 'm1', title: 'Neon Horizon', language: 'English', genre: 'Sci-Fi', durationMin: 128 },
    { id: 'm2', title: 'Monsoon Letters', language: 'Hindi', genre: 'Romance', durationMin: 142 },
    { id: 'm3', title: 'The Last Chai Stall', language: 'Hindi', genre: 'Comedy', durationMin: 115 },
    { id: 'm4', title: 'Dragon Ridge', language: 'English', genre: 'Action', durationMin: 135 },
  ];
  const theatres = [
    { id: 't1', name: 'Regal Screens', city: 'Mumbai' },
    { id: 't2', name: 'Sky Cinema', city: 'Mumbai' },
    { id: 't3', name: 'Lakeside Multiplex', city: 'Pune' },
  ];
  // First slot starts 3h from now (so cancellation is possible), then every 4h.
  const shows = [];
  let n = 0;
  for (let day = 0; day < 3; day++) {
    for (const [i, movie] of movies.entries()) {
      for (const theatre of theatres) {
        if ((i + Number(theatre.id.slice(1))) % 2 === 0) continue; // vary who plays where
        const startsAt = new Date(base.getTime() + day * DAY + (3 + (i % 3) * 4) * HOUR).toISOString();
        shows.push({ id: `s${++n}`, movieId: movie.id, theatreId: theatre.id, startsAt });
      }
    }
  }
  return { movies, theatres, shows };
}
