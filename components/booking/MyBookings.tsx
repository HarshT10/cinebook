'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { ChevronRight, Search, Ticket } from 'lucide-react';
import { PosterArt } from '@/components/art/PosterArt';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { api, ApiError, type Booking, type ShowDetails } from '@/lib/client';
import { dayLabel, timeLabel } from '@/lib/format';
import { loadRecent, saveRecent } from '@/lib/recent';
import { cn } from '@/lib/utils';

type Entry = { booking: Booking; show: ShowDetails };

export function MyBookings() {
  const router = useRouter();
  const [id, setId] = useState('');
  const [entries, setEntries] = useState<Entry[] | null>(null);

  // Load bookings made on this device. IDs the server no longer knows (it restarted) are forgotten.
  useEffect(() => {
    const ids = loadRecent();
    Promise.all(
      ids.map((bid) =>
        api<Entry>(`/api/bookings/${bid}`).catch((e) => (e instanceof ApiError && e.code === 'NOT_FOUND' ? null : undefined)),
      ),
    ).then((results) => {
      saveRecent(ids.filter((_, i) => results[i] !== null));
      setEntries(results.filter((r): r is Entry => !!r));
    });
  }, []);

  return (
    <div className="space-y-10">
      <form
        className="flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          if (id.trim()) router.push(`/bookings/${encodeURIComponent(id.trim())}`);
        }}
      >
        <Input
          aria-label="Booking ID"
          placeholder="Find a booking by ID, e.g. BK0001"
          value={id}
          onChange={(e) => setId(e.target.value.toUpperCase())}
          className="h-11 rounded-xl font-mono tracking-wider"
        />
        <Button type="submit" className="h-11 gap-2 rounded-xl px-5"><Search className="size-4" /> Find</Button>
      </form>

      <section>
        <h2 className="mb-4 text-lg font-semibold tracking-tight">On this device</h2>
        {entries === null ? (
          <div className="space-y-3">{[0, 1].map((i) => <Skeleton key={i} className="h-24 w-full rounded-2xl" />)}</div>
        ) : entries.length === 0 ? (
          <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-white/10 py-14 text-center">
            <Ticket className="size-8 text-muted-foreground" />
            <p className="font-medium">No bookings yet</p>
            <Link href="/" className="text-sm font-medium text-primary hover:underline">Find a movie</Link>
          </div>
        ) : (
          <ul className="space-y-3">
            {entries.map(({ booking, show }, i) => (
              <li key={booking.id} className="animate-in fade-in slide-in-from-bottom-2 duration-500 [animation-fill-mode:both]" style={{ animationDelay: `${i * 60}ms` }}>
                <Link
                  href={`/bookings/${booking.id}`}
                  className="group flex items-center gap-4 rounded-2xl bg-card p-3 ring-1 ring-white/[0.06] transition-colors hover:bg-white/[0.04]"
                >
                  <PosterArt movieId={show.movieId} className="aspect-[2/3] w-14 shrink-0 rounded-lg" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold">{show.movieTitle}</p>
                    <p className="truncate text-sm text-muted-foreground">{dayLabel(show.startsAt)}, {timeLabel(show.startsAt)} · {show.theatreName}</p>
                    <p className="text-xs text-muted-foreground">
                      <span className="font-mono">{booking.id}</span> · Seats {booking.seats.join(', ')}
                    </p>
                  </div>
                  <span className={cn('rounded-full px-2.5 py-0.5 text-xs font-medium', booking.status === 'CONFIRMED' ? 'bg-emerald-500/15 text-emerald-300' : 'bg-destructive/15 text-red-300')}>
                    {booking.status === 'CONFIRMED' ? 'Confirmed' : 'Cancelled'}
                  </span>
                  <ChevronRight className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
