import { Star } from 'lucide-react';
import type { Movie } from '@/lib/booking';
import { compactCount } from '@/lib/format';
import { cn } from '@/lib/utils';

export const formatRuntime = (min: number) => `${Math.floor(min / 60)}h ${min % 60}m`;

export function Rating({ movie, className, size = 'sm' }: { movie: Movie; className?: string; size?: 'sm' | 'lg' }) {
  if (movie.rating === undefined) return null;
  return (
    <span className={cn('inline-flex items-center gap-1.5', size === 'lg' ? 'text-base' : 'text-sm', className)}>
      <Star className={cn('fill-primary text-primary', size === 'lg' ? 'size-5' : 'size-3.5')} />
      <span className="font-semibold text-foreground">{movie.rating.toFixed(1)}/10</span>
      {movie.votes !== undefined && <span className="text-muted-foreground">({compactCount(movie.votes)} votes)</span>}
    </span>
  );
}

/** "2h 8m · Sci-Fi · English" */
export function MetaLine({ movie, className }: { movie: Movie; className?: string }) {
  return (
    <p className={cn('text-sm text-muted-foreground', className)}>
      {[formatRuntime(movie.durationMin), movie.genre, movie.language].join(' · ')}
    </p>
  );
}
