'use client';

import { Clock } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import type { Movie } from '@/lib/client';
import { cn } from '@/lib/utils';
import { MoviePoster } from './MoviePoster';

const hours = (min: number) => `${Math.floor(min / 60)}h ${min % 60}m`;

export function MovieGrid({ movies, selectedId, loading, onSelect }: {
  movies: Movie[]; selectedId?: string; loading: boolean; onSelect: (m: Movie) => void;
}) {
  if (loading) {
    return (
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {Array.from({ length: 4 }, (_, i) => (
          <div key={i} className="space-y-3">
            <Skeleton className="aspect-[2/3] w-full rounded-xl" />
            <Skeleton className="h-4 w-2/3" />
          </div>
        ))}
      </div>
    );
  }
  if (movies.length === 0) {
    return <p className="rounded-xl border border-dashed p-10 text-center text-muted-foreground">No movies playing in this city yet. Try another city.</p>;
  }
  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
      {movies.map((m, i) => {
        const selected = m.id === selectedId;
        return (
          <button
            key={m.id}
            onClick={() => onSelect(m)}
            aria-pressed={selected}
            style={{ animationDelay: `${i * 70}ms` }}
            className={cn(
              'group animate-in fade-in slide-in-from-bottom-6 rounded-2xl p-1.5 text-left duration-700 [animation-fill-mode:both]',
              'outline-none transition-all hover:-translate-y-1.5 focus-visible:ring-3 focus-visible:ring-ring/60',
              selected ? 'bg-primary/15 ring-2 ring-primary' : 'hover:bg-card',
            )}
          >
            <div className="overflow-hidden rounded-xl shadow-lg shadow-black/40">
              <MoviePoster
                title={m.title}
                genre={m.genre}
                className="aspect-[2/3] w-full transition-transform duration-500 ease-out group-hover:scale-105"
              />
            </div>
            <div className="space-y-1.5 px-1 pt-3 pb-1">
              <div className="flex flex-wrap gap-1.5">
                <Badge variant="secondary">{m.genre}</Badge>
                <Badge variant="outline">{m.language}</Badge>
              </div>
              <p className="flex items-center gap-1 text-xs text-muted-foreground">
                <Clock className="size-3" /> {hours(m.durationMin)}
              </p>
            </div>
          </button>
        );
      })}
    </div>
  );
}
