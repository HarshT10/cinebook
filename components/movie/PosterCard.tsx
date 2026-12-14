import Link from 'next/link';
import { Star } from 'lucide-react';
import { PosterArt } from '@/components/art/PosterArt';
import { CertificateBadge } from '@/components/booking/CertificateBadge';
import type { Movie } from '@/lib/booking';
import { compactCount } from '@/lib/format';

export function PosterCard({ movie, index = 0 }: { movie: Movie; index?: number }) {
  return (
    <Link
      href={`/movies/${movie.id}`}
      className="group block animate-in rounded-2xl outline-none fade-in slide-in-from-bottom-4 duration-500 [animation-fill-mode:both] focus-visible:ring-3 focus-visible:ring-ring/60"
      style={{ animationDelay: `${index * 60}ms` }}
    >
      <div className="relative overflow-hidden rounded-2xl bg-card shadow-lg shadow-black/50 ring-1 ring-white/[0.06] transition-shadow duration-300 group-hover:shadow-2xl group-hover:shadow-black/70">
        <PosterArt
          movieId={movie.id}
          tagline={movie.tagline}
          className="aspect-[2/3] w-full transition-transform duration-500 ease-out group-hover:scale-[1.04]"
        />
        {movie.certificate && <CertificateBadge value={movie.certificate} className="absolute top-3 left-3" />}
      </div>
      <div className="space-y-0.5 px-1 pt-3">
        <p className="truncate font-semibold tracking-tight transition-colors group-hover:text-primary">{movie.title}</p>
        {movie.rating !== undefined && (
          <p className="flex items-center gap-1.5 text-sm">
            <Star className="size-3.5 fill-primary text-primary" />
            <span className="font-medium">{movie.rating.toFixed(1)}</span>
            {movie.votes !== undefined && <span className="text-muted-foreground">· {compactCount(movie.votes)} votes</span>}
          </p>
        )}
        <p className="truncate text-sm text-muted-foreground">{movie.genre} · {movie.language}</p>
      </div>
    </Link>
  );
}
