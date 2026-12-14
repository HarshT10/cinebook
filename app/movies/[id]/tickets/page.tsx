import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, Building2, Info } from 'lucide-react';
import { CertificateBadge } from '@/components/booking/CertificateBadge';
import { MetaLine } from '@/components/movie/MovieMeta';
import { TOTAL_SEATS } from '@/lib/booking';
import { BookingError } from '@/lib/errors';
import { availability, dateParts, groupShowsByDay, timeLabel } from '@/lib/format';
import { getCity } from '@/lib/session';
import { getService } from '@/lib/store';
import { cn } from '@/lib/utils';

export const dynamic = 'force-dynamic';

type Props = { params: Promise<{ id: string }>; searchParams: Promise<{ date?: string }> };

const CHIP = {
  available: 'border-emerald-500/40 text-emerald-300 hover:border-emerald-400 hover:bg-emerald-500/10',
  filling: 'border-amber-500/50 text-amber-300 hover:border-amber-400 hover:bg-amber-500/10',
  soldout: 'pointer-events-none border-white/10 text-muted-foreground/50 line-through',
} as const;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  try {
    return { title: `Showtimes · ${getService().getMovie(id).title}` };
  } catch {
    return { title: 'Showtimes' };
  }
}

export default async function TicketsPage({ params, searchParams }: Props) {
  const { id } = await params;
  const { date } = await searchParams;
  let movie;
  try {
    movie = getService().getMovie(id);
  } catch (e) {
    if (e instanceof BookingError && e.code === 'NOT_FOUND') notFound();
    throw e;
  }
  const city = await getCity();
  const days = groupShowsByDay(getService().listShows(movie.id, city || undefined));
  const active = days.find((d) => d.key === date) ?? days[0];

  // Group the chosen day's shows by cinema, like a listings page.
  type Show = NonNullable<typeof active>['shows'][number];
  const theatres = new Map<string, { name: string; city: string; amenities: string[]; shows: Show[] }>();
  for (const s of active?.shows ?? []) {
    if (!theatres.has(s.theatreId)) theatres.set(s.theatreId, { name: s.theatreName, city: s.city, amenities: s.amenities, shows: [] });
    theatres.get(s.theatreId)!.shows.push(s);
  }

  return (
    <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <Link href={`/movies/${movie.id}`} className="mb-4 inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground">
        <ArrowLeft className="size-4" /> {movie.title}
      </Link>
      <div className="mb-8 flex flex-wrap items-center gap-3">
        <h1 className="text-3xl font-bold tracking-tight">{movie.title}</h1>
        {movie.certificate && <CertificateBadge value={movie.certificate} />}
        <MetaLine movie={movie} className="w-full" />
      </div>

      {days.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-white/10 py-16 text-center text-muted-foreground">
          No upcoming shows{city ? ` in ${city}` : ''}. Try another city.
        </div>
      ) : (
        <>
          <nav aria-label="Choose a date" className="-mx-4 mb-8 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0">
            {days.map((d) => {
              const p = dateParts(d.key);
              const on = d.key === active.key;
              return (
                <Link
                  key={d.key}
                  href={`?date=${d.key}`}
                  scroll={false}
                  aria-current={on ? 'date' : undefined}
                  className={cn(
                    'flex min-w-16 flex-col items-center rounded-xl px-3 py-2 transition-all',
                    on ? 'bg-primary text-primary-foreground shadow-lg shadow-primary/25' : 'bg-white/[0.04] text-muted-foreground ring-1 ring-white/[0.06] hover:text-foreground',
                  )}
                >
                  <span className="text-[11px] font-medium uppercase">{p.weekday}</span>
                  <span className="text-xl leading-tight font-bold">{p.day}</span>
                  <span className="text-[11px] uppercase">{p.month}</span>
                </Link>
              );
            })}
          </nav>

          <div className="mb-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-muted-foreground">
            <span className="flex items-center gap-1.5"><span className="size-2 rounded-full bg-emerald-400" /> Available</span>
            <span className="flex items-center gap-1.5"><span className="size-2 rounded-full bg-amber-400" /> Filling fast</span>
            <span className="ml-auto flex items-center gap-1.5"><Info className="size-3.5" /> Free cancellation up to 2 hours before the show</span>
          </div>

          <div key={active.key} className="space-y-3">
            {[...theatres.values()].map((t, i) => (
              <div
                key={t.name}
                className="animate-in rounded-2xl bg-card p-5 ring-1 ring-white/[0.06] fade-in slide-in-from-bottom-2 duration-500 [animation-fill-mode:both]"
                style={{ animationDelay: `${i * 70}ms` }}
              >
                <div className="mb-4 flex flex-wrap items-baseline gap-x-3 gap-y-1">
                  <h2 className="flex items-center gap-2 font-semibold"><Building2 className="size-4 text-primary" /> {t.name}</h2>
                  <span className="text-sm text-muted-foreground">{t.city}</span>
                  {t.amenities.length > 0 && (
                    <span className="flex w-full flex-wrap gap-1.5 sm:ml-auto sm:w-auto">
                      {t.amenities.map((a) => (
                        <span key={a} className="rounded-full bg-white/[0.05] px-2 py-0.5 text-[11px] text-muted-foreground ring-1 ring-white/[0.06]">{a}</span>
                      ))}
                    </span>
                  )}
                </div>
                <div className="flex flex-wrap gap-3">
                  {t.shows.map((s) => {
                    const level = availability(s.seatsLeft, TOTAL_SEATS);
                    return (
                      <Link
                        key={s.id}
                        href={`/shows/${s.id}`}
                        aria-disabled={level === 'soldout'}
                        title={`${s.seatsLeft} seats left`}
                        className={cn('flex min-w-28 flex-col items-center rounded-xl border px-4 py-2.5 text-sm font-semibold transition-all active:scale-95', CHIP[level])}
                      >
                        {timeLabel(s.startsAt)}
                        <span className="text-[11px] font-normal opacity-75">
                          {level === 'soldout' ? 'Sold out' : `${s.seatsLeft} left`}
                        </span>
                      </Link>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </main>
  );
}

