import type { Metadata } from 'next';
import Link from 'next/link';
import { CalendarDays, MapPin, TimerOff } from 'lucide-react';
import { PosterArt } from '@/components/art/PosterArt';
import { CheckoutForm } from '@/components/booking/CheckoutForm';
import { PriceRows } from '@/components/booking/PriceRows';
import { Badge } from '@/components/ui/badge';
import { priceBreakdown } from '@/lib/booking';
import { BookingError } from '@/lib/errors';
import { dayLabel, timeLabel } from '@/lib/format';
import { getService } from '@/lib/store';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Checkout' };

export default async function CheckoutPage({ params }: { params: Promise<{ holdId: string }> }) {
  const { holdId } = await params;
  let hold;
  try {
    hold = getService().getHold(holdId);
  } catch (e) {
    if (e instanceof BookingError && e.code === 'EXPIRED') return <Expired />;
    throw e;
  }

  const show = getService().describeShow(hold.showId);
  const seats = getService().getSeatMap(hold.showId).rows.flatMap((r) => r.seats).filter((s) => hold.seats.includes(s.id));
  const subtotal = seats.reduce((sum, s) => sum + s.price, 0);
  const { total } = priceBreakdown(subtotal);
  // Measured on the server so the countdown is right even if the visitor's clock is off.
  const remainingMs = Date.parse(hold.expiresAt) - Date.now();

  return (
    <main className="mx-auto grid max-w-5xl gap-8 px-4 py-10 sm:px-6 md:grid-cols-[1fr_380px]">
      <div>
        <h1 className="mb-6 text-3xl font-bold tracking-tight">Checkout</h1>
        <CheckoutForm holdId={hold.id} showId={show.showId} seats={hold.seats} total={total} remainingMs={remainingMs} />
      </div>

      <aside className="h-fit overflow-hidden rounded-2xl bg-card ring-1 ring-white/[0.06] md:sticky md:top-24">
        <div className="flex gap-4 p-5">
          <PosterArt movieId={show.movieId} className="aspect-[2/3] w-20 shrink-0 rounded-lg" />
          <div className="min-w-0 space-y-1.5">
            <p className="font-semibold leading-tight">{show.movieTitle}</p>
            <p className="flex items-center gap-1.5 text-sm text-muted-foreground"><CalendarDays className="size-3.5" /> {dayLabel(show.startsAt)}, {timeLabel(show.startsAt)}</p>
            <p className="flex items-center gap-1.5 text-sm text-muted-foreground"><MapPin className="size-3.5" /> {show.theatreName}, {show.city}</p>
          </div>
        </div>
        <div className="border-t border-dashed border-white/10 p-5">
          <p className="mb-2 text-xs tracking-wider text-muted-foreground uppercase">Seats</p>
          <div className="mb-5 flex flex-wrap gap-1.5">
            {seats.map((s) => <Badge key={s.id} variant="secondary">{s.id} · {s.tier}</Badge>)}
          </div>
          <PriceRows subtotal={subtotal} seatCount={seats.length} />
        </div>
      </aside>
    </main>
  );
}

function Expired() {
  return (
    <main className="mx-auto flex max-w-md flex-col items-center gap-4 px-4 py-24 text-center">
      <TimerOff className="size-10 text-muted-foreground" />
      <h1 className="text-2xl font-bold tracking-tight">Your seat hold has expired</h1>
      <p className="text-muted-foreground">Seats are held for 5 minutes during checkout. They&apos;ve been released, so please pick them again.</p>
      <Link href="/" className="inline-flex h-11 items-center rounded-full bg-primary px-6 font-semibold text-primary-foreground">Browse movies</Link>
    </main>
  );
}
