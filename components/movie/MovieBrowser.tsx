'use client';

import { useMemo, useState } from 'react';
import { SearchX } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { MovieFilters, NO_FILTERS, type Filters } from '@/components/booking/MovieFilters';
import type { Movie } from '@/lib/booking';
import { filterMovies } from '@/lib/format';
import { PosterCard } from './PosterCard';

export function MovieBrowser({ movies }: { movies: Movie[] }) {
  const [filters, setFilters] = useState<Filters>(NO_FILTERS);
  const genres = useMemo(() => [...new Set(movies.map((m) => m.genre))].sort(), [movies]);
  const languages = useMemo(() => [...new Set(movies.map((m) => m.language))].sort(), [movies]);
  const shown = filterMovies(movies, filters);

  return (
    <>
      <MovieFilters filters={filters} onChange={setFilters} genres={genres} languages={languages} shown={shown.length} total={movies.length} />
      {shown.length === 0 ? (
        <div className="flex animate-in flex-col items-center gap-3 rounded-2xl border border-dashed border-white/10 py-16 text-center fade-in">
          <SearchX className="size-8 text-muted-foreground" />
          <p className="font-medium">No movies match your filters</p>
          <Button variant="outline" onClick={() => setFilters(NO_FILTERS)}>Clear filters</Button>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-x-5 gap-y-10 sm:grid-cols-3 lg:grid-cols-4">
          {shown.map((m, i) => <PosterCard key={m.id} movie={m} index={i} />)}
        </div>
      )}
    </>
  );
}
