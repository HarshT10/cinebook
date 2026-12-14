import type { Metadata } from 'next';
import Link from 'next/link';
import { CalendarDays, CheckCircle2, MapPin, SearchX } from 'lucide-react';
import { PosterArt } from '@/components/art/PosterArt';
import { BookingActions } from '@/components/booking/BookingActions';
import { CANCEL_CUTOFF_MS } from '@/lib/booking';
import { BookingError } from '@/lib/errors';
import { dayLabel, timeLabel } from '@/lib/format';
import { rupees } from '@/lib/client';
import { getService } from '@/lib/store';
import { cn } from '@/lib/utils';

export const dynamic = 'force-dynamic';

type Props = { params: Promise<{ id: string }>; searchParams: Promise<{ new?: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: `Booking ${(await params).id.toUpperCase()}` };
}

export default async function BookingPage({ params, searchParams }: Props) {
  const { id } = await params;
  const isNew = (await searchParams).new === '1';
  let booking;
  try {
    booking = getService().getBooking(id);
  } catch (e) {
    if (e instanceof BookingError && e.code === 'NOT_FOUND') return <NotFound id={id} />;
    throw e;
  }
  const show = getService().describeShow(booking.showId);
  const cancelled = booking.status === 'CANCELLED';
  const canCancel = Date.parse(show.startsAt) - Date.now() >= CANCEL_CUTOFF_MS;

  return (
    <main className="mx-auto max-w-lg px-4 py-10 sm:py-14">
      {isNew && !cancelled && (
        <div className="mb-8 flex flex-col items-center text-center">
          <div className="relative mb-3 grid size-16 place-items-center">
            <span className="absolute inset-0 animate-ping rounded-full bg-emerald-500/30 [animation-iteration-count:2]" />
            <CheckCircle2 className="relative size-14 animate-in text-emerald-400 duration-500 zoom-in spin-in-12" />
          </div>
          <h1 className="text-3xl font-bold tracking-tight">You&apos;re all set!</h1>
          <p className="mt-1 text-muted-foreground">Show this ticket at the cinema. You can find it again under My bookings.</p>
        </div>
      )}
      {!isNew && <h1 className="mb-6 text-3xl font-bold tracking-tight">Your ticket</h1>}

      <article
        className={cn(
          'animate-in overflow-hidden rounded-3xl bg-card ring-1 ring-white/[0.08] fade-in slide-in-from-bottom-4 delay-150 duration-700 [animation-fill-mode:both]',
          cancelled && 'opacity-70',
        )}
      >
        <div className="relative h-36">
          <PosterArt movieId={show.movieId} variant="banner" className="absolute inset-0 h-full w-full" />
          <div className="absolute inset-0 bg-gradient-to-t from-card to-transparent" />
          <span
            className={cn(
              'absolute top-4 right-4 rounded-full px-3 py-1 text-xs font-semibold',
              cancelled ? 'bg-destructive text-white' : 'bg-emerald-500 text-white',
            )}
          >
            {cancelled ? 'Cancelled' : 'Confirmed'}
          </span>
        </div>
        <div className="space-y-3 px-6 pb-6">
          <h2 className="text-2xl font-bold tracking-tight">{show.movieTitle}</h2>
          <p className="flex items-center gap-2 text-sm text-muted-foreground"><CalendarDays className="size-4" /> {dayLabel(show.startsAt)}, {timeLabel(show.startsAt)}</p>
          <p className="flex items-center gap-2 text-sm text-muted-foreground"><MapPin className="size-4" /> {show.theatreName}, {show.city}</p>
          <div className="grid grid-cols-3 gap-3 pt-2 text-sm">
            <div><p className="text-[10px] tracking-widest text-muted-foreground uppercase">Seats</p><p className="font-semibold">{booking.seats.join(', ')}</p></div>
            <div><p className="text-[10px] tracking-widest text-muted-foreground uppercase">Tickets</p><p className="font-semibold">{booking.seats.length}</p></div>
            <div><p className="text-[10px] tracking-widest text-muted-foreground uppercase">Name</p><p className="truncate font-semibold">{booking.name}</p></div>
          </div>
        </div>

        <div className="relative flex items-center">
          <span className="absolute -left-3 size-6 rounded-full bg-background" />
          <span className="mx-5 w-full border-t-2 border-dashed border-white/10" />
          <span className="absolute -right-3 size-6 rounded-full bg-background" />
        </div>

        <div className="flex items-end justify-between gap-4 px-6 py-6">
          <div>
            <p className="text-[10px] tracking-widest text-muted-foreground uppercase">Booking ID</p>
            <p className="font-mono text-3xl font-bold tracking-wider">{booking.id}</p>
          </div>
          <div className="text-right">
            <p className="text-[10px] tracking-widest text-muted-foreground uppercase">{cancelled ? 'Refunded' : 'Paid'}</p>
            <p className="text-2xl font-bold">{rupees(cancelled ? booking.refund : booking.total)}</p>
          </div>
        </div>
      </article>

      <div className="mt-6">
        <BookingActions booking={booking} show={show} canCancel={canCancel} />
      </div>
      <p className="mt-8 text-center text-sm">
        <Link href="/" className="text-muted-foreground transition-colors hover:text-foreground">Book another movie</Link>
      </p>
    </main>
  );
}

function NotFound({ id }: { id: string }) {
  return (
    <main className="mx-auto flex max-w-md flex-col items-center gap-4 px-4 py-24 text-center">
      <SearchX className="size-10 text-muted-foreground" />
      <h1 className="text-2xl font-bold tracking-tight">We couldn&apos;t find booking {id.toUpperCase()}</h1>
      <p className="text-muted-foreground">Check the ID and try again. Demo bookings are cleared when the server restarts.</p>
      <Link href="/bookings" className="inline-flex h-11 items-center rounded-full bg-primary px-6 font-semibold text-primary-foreground">My bookings</Link>
    </main>
  );
}
