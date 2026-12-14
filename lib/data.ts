import type { Catalog, Show } from './booking';

// Realistic cinema slots (server local time).
export const SHOW_SLOTS = ['10:00', '13:30', '17:00', '20:30'];
const DAYS = 4;

// Demo data. Showtimes are generated from "base" so there are always upcoming shows.
export function createCatalog(base: Date = new Date()): Catalog {
  const movies = [
    { id: 'm1', title: 'Neon Horizon', language: 'English', genre: 'Sci-Fi', durationMin: 128, certificate: 'UA' as const,
      synopsis: 'A courier racing across a flooded megacity discovers the signal she carries could switch off its lights for good.' },
    { id: 'm2', title: 'Monsoon Letters', language: 'Hindi', genre: 'Romance', durationMin: 142, certificate: 'U' as const,
      synopsis: 'Two strangers in Kerala fall for each other through letters left in a library book, one rainy season at a time.' },
    { id: 'm3', title: 'The Last Chai Stall', language: 'Hindi', genre: 'Comedy', durationMin: 115, certificate: 'U' as const,
      synopsis: 'When a coffee chain opens across the road, a stubborn chaiwala and his family plot a gloriously chaotic comeback.' },
    { id: 'm4', title: 'Dragon Ridge', language: 'English', genre: 'Action', durationMin: 135, certificate: 'A' as const,
      synopsis: 'A retired mountain rescuer is pulled back for one last climb when a hijacked cable car stalls above Dragon Ridge.' },
  ];
  const theatres = [
    { id: 't1', name: 'Regal Screens', city: 'Mumbai' },
    { id: 't2', name: 'Sky Cinema', city: 'Mumbai' },
    { id: 't3', name: 'Lakeside Multiplex', city: 'Pune' },
  ];

  const shows: Show[] = [];
  for (let day = 0; day < DAYS; day++) {
    movies.forEach((movie, mi) => {
      theatres.forEach((theatre, ti) => {
        if ((mi + ti) % 3 === 2) return; // not every theatre plays every movie
        // Each movie/theatre pair gets 2 of the 4 daily slots, rotating so listings look varied.
        [0, 2].forEach((offset) => {
          const [h, m] = SHOW_SLOTS[(mi + ti + offset) % SHOW_SLOTS.length].split(':').map(Number);
          const start = new Date(base.getFullYear(), base.getMonth(), base.getDate() + day, h, m);
          if (start <= base) return; // never list a show that has already started
          shows.push({ id: '', movieId: movie.id, theatreId: theatre.id, startsAt: start.toISOString() });
        });
      });
    });
  }
  shows.forEach((s, i) => (s.id = `s${i + 1}`));
  return { movies, theatres, shows };
}
