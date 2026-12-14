import { Film } from 'lucide-react';
import { HeroCarousel } from '@/components/movie/HeroCarousel';
import { MovieBrowser } from '@/components/movie/MovieBrowser';
import { getCity } from '@/lib/session';
import { getService } from '@/lib/store';

export const dynamic = 'force-dynamic'; // bookings and the city cookie change between requests

export default async function HomePage() {
  const city = await getCity();
  const movies = getService().listMovies(city || undefined);
  const featured = [...movies].sort((a, b) => (b.votes ?? 0) - (a.votes ?? 0));

  return (
    <main>
      <HeroCarousel movies={featured} />
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="mb-6 flex items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold tracking-tight">Now showing</h2>
            <p className="text-sm text-muted-foreground">{city ? `In cinemas across ${city}` : 'In cinemas across all cities'}</p>
          </div>
        </div>
        {movies.length === 0 ? (
          <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-white/10 py-16 text-center">
            <Film className="size-8 text-muted-foreground" />
            <p className="font-medium">Nothing playing in {city} right now</p>
            <p className="text-sm text-muted-foreground">Try another city from the menu at the top.</p>
          </div>
        ) : (
          <MovieBrowser movies={movies} />
        )}
      </section>
    </main>
  );
}
