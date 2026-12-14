import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, Clock } from 'lucide-react';
import { CertificateBadge } from '@/components/booking/CertificateBadge';
import { SeatSelection } from '@/components/booking/SeatSelection';
import { BookingError } from '@/lib/errors';
import { dateKey, dayLabel, timeLabel } from '@/lib/format';
import { getService } from '@/lib/store';

export const dynamic = 'force-dynamic';

type Props = { params: Promise<{ id: string }> };

function loadShow(id: string) {
  try {
    return getService().describeShow(id);
  } catch (e) {
    if (e instanceof BookingError && e.code === 'NOT_FOUND') notFound();
    throw e;
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  return { title: `Choose seats · ${loadShow(id).movieTitle}` };
}

export default async function ShowPage({ params }: Props) {
  const { id } = await params;
  const show = loadShow(id);
  const movie = getService().getMovie(show.movieId);
  const map = getService().getSeatMap(show.showId);
  const started = Date.parse(show.startsAt) <= Date.now();

  return (
    <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <Link
        href={`/movies/${movie.id}/tickets?date=${dateKey(show.startsAt)}`}
        className="mb-4 inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="size-4" /> Showtimes
      </Link>
      <div className="mb-8 flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-3xl font-bold tracking-tight">{movie.title}</h1>
            {movie.certificate && <CertificateBadge value={movie.certificate} />}
          </div>
          <p className="mt-1 text-muted-foreground">
            {show.theatreName}, {show.city} · {dayLabel(show.startsAt)}, {timeLabel(show.startsAt)}
          </p>
        </div>
      </div>

      {started ? (
        <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-white/10 py-16 text-center">
          <Clock className="size-8 text-muted-foreground" />
          <p className="font-medium">This show has already started</p>
          <Link href={`/movies/${movie.id}/tickets`} className="text-sm font-medium text-primary hover:underline">Pick another showtime</Link>
        </div>
      ) : (
        <SeatSelection showId={show.showId} initialMap={map} />
      )}
    </main>
  );
}
