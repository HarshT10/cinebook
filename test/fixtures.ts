import type { Catalog } from '@/lib/booking';

export const NOW = new Date('2030-01-01T10:00:00Z');

export const catalog: Catalog = {
  movies: [
    { id: 'm1', title: 'Space Run', language: 'English', genre: 'Sci-Fi', durationMin: 120 },
    { id: 'm2', title: 'Monsoon Love', language: 'Hindi', genre: 'Romance', durationMin: 140 },
    { id: 'm3', title: 'No Shows Yet', language: 'English', genre: 'Drama', durationMin: 100 },
  ],
  theatres: [
    { id: 't1', name: 'Grand Cinema', city: 'Mumbai' },
    { id: 't2', name: 'Lake View', city: 'Pune' },
  ],
  shows: [
    { id: 's1', movieId: 'm1', theatreId: 't1', startsAt: '2030-01-01T18:00:00Z' }, // 8h away
    { id: 's2', movieId: 'm1', theatreId: 't2', startsAt: '2030-01-01T11:00:00Z' }, // 1h away
    { id: 's3', movieId: 'm2', theatreId: 't1', startsAt: '2030-01-01T09:00:00Z' }, // started
    { id: 's4', movieId: 'm2', theatreId: 't1', startsAt: '2030-01-01T12:00:00Z' }, // exactly 2h away
  ],
};
