import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { CalendarDays, MapPin, Ticket } from 'lucide-react';
import { PosterArt } from '@/components/art/PosterArt';
import { CertificateBadge } from '@/components/booking/CertificateBadge';
import { MetaLine, Rating } from '@/components/movie/MovieMeta';
import { BookingError } from '@/lib/errors';
import { dayLabel, timeLabel } from '@/lib/format';
import { getCity } from '@/lib/session';
import { getService } from '@/lib/store';

export const dynamic = 'force-dynamic';

type Props = { params: Promise<{ id: string }> };

function loadMovie(id: string) {
  try {
    return getService().getMovie(id);
  } catch (e) {
    if (e instanceof BookingError && e.code === 'NOT_FOUND') notFound();
    throw e;
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const movie = loadMovie(id);
  return { title: movie.title, description: movie.synopsis };
}

export default async function MoviePage({ params }: Props) {
  const { id } = await params;
  const movie = loadMovie(id);
  const city = await getCity();
  const shows = getService().listShows(movie.id, city || undefined);
  const upcoming = [...shows].sort((a, b) => Date.parse(a.startsAt) - Date.parse(b.startsAt)).slice(0, 4);

  return (
    <main>
      {/* Backdrop banner */}
      <section className="relative overflow-hidden">
        <PosterArt movieId={movie.id} variant="banner" className="absolute inset-0 h-full w-full scale-110 opacity-60 blur-md" />
        <div className="absolute inset-0 bg-gradient-to-r from-background via-background/85 to-background/40" />
        <div className="absolute inset-0 bg-gradient-to-t from-background to-transparent" />

        <div className="relative mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:px-6 md:grid-cols-[260px_1fr] md:items-end md:py-16">
          <div className="mx-auto w-52 animate-in overflow-hidden rounded-2xl shadow-2xl shadow-black/70 ring-1 ring-white/10 duration-700 fade-in zoom-in-95 md:mx-0 md:w-full">
            <PosterArt movieId={movie.id} tagline={movie.tagline} className="aspect-[2/3] w-full" />
          </div>

          <div className="animate-in space-y-5 fade-in slide-in-from-bottom-4 duration-700">
            <h1 className="text-4xl font-bold tracking-tight text-balance sm:text-5xl">{movie.title}</h1>
            <div className="inline-flex flex-wrap items-center gap-3 rounded-xl bg-white/[0.06] px-4 py-3 ring-1 ring-white/10 backdrop-blur">
              <Rating movie={movie} size="lg" />
            </div>
            <div className="flex flex-wrap items-center gap-3">
              {movie.certificate && <CertificateBadge value={movie.certificate} />}
              <MetaLine movie={movie} className="text-base text-white/75" />
            </div>
            {movie.tagline && <p className="text-lg text-white/80 italic">&ldquo;{movie.tagline}&rdquo;</p>}
            <Link
              href={`/movies/${movie.id}/tickets`}
              className="inline-flex h-12 items-center gap-2 rounded-xl bg-primary px-8 text-base font-semibold text-primary-foreground shadow-lg shadow-primary/25 transition-transform hover:scale-[1.02] active:scale-[0.98]"
            >
              <Ticket className="size-5" /> Book tickets
            </Link>
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-10 px-4 py-10 sm:px-6 lg:grid-cols-[1fr_360px]">
        <div className="space-y-3">
          <h2 className="text-xl font-semibold tracking-tight">About the movie</h2>
          <p className="max-w-2xl leading-relaxed text-white/75">{movie.synopsis}</p>
        </div>

        <aside className="space-y-3">
          <h2 className="text-xl font-semibold tracking-tight">Next shows{city ? ` in ${city}` : ''}</h2>
          {upcoming.length === 0 ? (
            <p className="text-sm text-muted-foreground">No upcoming shows{city ? ` in ${city}` : ''}.</p>
          ) : (
            <ul className="divide-y divide-white/[0.06] overflow-hidden rounded-2xl bg-card ring-1 ring-white/[0.06]">
              {upcoming.map((s) => (
                <li key={s.id}>
                  <Link href={`/shows/${s.id}`} className="flex items-center gap-3 px-4 py-3 transition-colors hover:bg-white/[0.04]">
                    <CalendarDays className="size-4 text-primary" />
                    <span className="flex-1">
                      <span className="block text-sm font-medium">{dayLabel(s.startsAt)}, {timeLabel(s.startsAt)}</span>
                      <span className="flex items-center gap-1 text-xs text-muted-foreground"><MapPin className="size-3" /> {s.theatreName}, {s.city}</span>
                    </span>
                    <span className="text-xs text-muted-foreground">{s.seatsLeft} left</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
          <Link href={`/movies/${movie.id}/tickets`} className="block text-sm font-medium text-primary hover:underline">
            See all showtimes →
          </Link>
        </aside>
      </section>
    </main>
  );
}
