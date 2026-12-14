'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Ticket } from 'lucide-react';
import { PosterArt } from '@/components/art/PosterArt';
import { CertificateBadge } from '@/components/booking/CertificateBadge';
import type { Movie } from '@/lib/booking';
import { cn } from '@/lib/utils';
import { MetaLine, Rating } from './MovieMeta';

const SLIDE_MS = 6000;

// Featured films as full-bleed banners. Auto-advances unless the user hovers, focuses or prefers reduced motion.
export function HeroCarousel({ movies }: { movies: Movie[] }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused || movies.length < 2) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const id = setTimeout(() => setIndex((i) => (i + 1) % movies.length), SLIDE_MS);
    return () => clearTimeout(id);
  }, [index, paused, movies.length]);

  if (movies.length === 0) return null;
  const current = index % movies.length;

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Featured movies"
      className="relative h-[min(68vh,560px)] min-h-[420px] overflow-hidden"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
    >
      {movies.map((m, i) => (
        <div
          key={m.id}
          aria-hidden={i !== current}
          className={cn('absolute inset-0 transition-opacity duration-1000 ease-out', i === current ? 'opacity-100' : 'pointer-events-none opacity-0')}
        >
          <PosterArt
            movieId={m.id}
            variant="banner"
            className={cn('absolute inset-0 h-full w-full transition-transform duration-[7000ms] ease-out', i === current ? 'scale-105' : 'scale-100')}
          />
          <div className="absolute inset-0 bg-gradient-to-r from-background via-background/70 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-background/30" />
          <div className="relative mx-auto flex h-full max-w-7xl items-end px-4 pb-16 sm:px-6 sm:pb-20">
            {i === current && (
              <div className="max-w-xl animate-in space-y-4 fade-in slide-in-from-bottom-4 duration-700">
                <div className="flex items-center gap-3">
                  {m.certificate && <CertificateBadge value={m.certificate} />}
                  <MetaLine movie={m} className="text-white/70" />
                </div>
                <h1 className="text-4xl font-bold tracking-tight text-balance sm:text-6xl">{m.title}</h1>
                {m.tagline && <p className="text-lg text-white/75">{m.tagline}</p>}
                <Rating movie={m} />
                <div className="flex flex-wrap gap-3 pt-2">
                  <Link
                    href={`/movies/${m.id}/tickets`}
                    className="inline-flex h-11 items-center gap-2 rounded-full bg-primary px-6 font-semibold text-primary-foreground transition-transform hover:scale-[1.03] active:scale-[0.98]"
                  >
                    <Ticket className="size-4" /> Book tickets
                  </Link>
                  <Link
                    href={`/movies/${m.id}`}
                    className="inline-flex h-11 items-center rounded-full border border-white/20 bg-white/[0.06] px-6 font-medium backdrop-blur transition-colors hover:bg-white/[0.12]"
                  >
                    Details
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>
      ))}

      <div className="absolute inset-x-0 bottom-6 mx-auto flex max-w-7xl gap-2 px-4 sm:px-6" role="tablist" aria-label="Choose featured movie">
        {movies.map((m, i) => (
          <button
            key={m.id}
            role="tab"
            aria-selected={i === current}
            aria-label={m.title}
            onClick={() => setIndex(i)}
            className="h-1 w-10 overflow-hidden rounded-full bg-white/20 outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <span
              key={`${i}-${index}-${paused}`}
              className={cn('block h-full rounded-full bg-white', i === current ? (paused ? 'w-full' : 'animate-[progress_6s_linear_forwards]') : i < current ? 'w-full' : 'w-0')}
            />
          </button>
        ))}
      </div>
    </section>
  );
}
