'use client';

import { CalendarDays, Copy, MapPin } from 'lucide-react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import type { Booking, ShowDetails } from '@/lib/client';
import { rupees } from '@/lib/client';
import { dayLabel, timeLabel } from '@/lib/format';
import { cn } from '@/lib/utils';

// A ticket-shaped summary with a perforated edge. Used after booking and in "My booking".
export function TicketCard({ booking, show }: { booking: Booking; show: ShowDetails }) {
  const cancelled = booking.status === 'CANCELLED';
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(booking.id);
      toast.success('Booking ID copied');
    } catch {
      toast.error('Could not copy. Please note the ID down.');
    }
  };

  return (
    <div className={cn('relative overflow-hidden rounded-2xl border bg-gradient-to-br from-secondary to-accent transition-opacity', cancelled && 'opacity-70')}>
      <div className="space-y-3 p-5">
        <div className="flex items-start justify-between gap-3">
          <p className="text-lg leading-tight font-bold">{show.movieTitle}</p>
          <Badge variant={cancelled ? 'destructive' : 'default'} className={cn(!cancelled && 'bg-emerald-500 text-white')}>
            {cancelled ? 'Cancelled' : 'Confirmed'}
          </Badge>
        </div>
        <p className="flex items-center gap-2 text-sm text-muted-foreground">
          <CalendarDays className="size-4" /> {dayLabel(show.startsAt)}, {timeLabel(show.startsAt)}
        </p>
        <p className="flex items-center gap-2 text-sm text-muted-foreground">
          <MapPin className="size-4" /> {show.theatreName}, {show.city}
        </p>
        <div className="flex flex-wrap gap-1.5">
          {booking.seats.map((s) => <Badge key={s} variant="secondary">{s}</Badge>)}
        </div>
      </div>

      {/* Perforation with notches */}
      <div className="relative flex items-center">
        <span className="absolute -left-3 size-6 rounded-full bg-popover" />
        <span className="mx-4 w-full border-t-2 border-dashed border-border" />
        <span className="absolute -right-3 size-6 rounded-full bg-popover" />
      </div>

      <div className="flex items-end justify-between gap-3 p-5">
        <div>
          <p className="text-[10px] tracking-widest text-muted-foreground uppercase">Booking ID</p>
          <button onClick={copy} className="group flex items-center gap-2 font-mono text-2xl font-bold tracking-wider" aria-label={`Copy booking ID ${booking.id}`}>
            {booking.id}
            <Copy className="size-4 text-muted-foreground transition-colors group-hover:text-primary" />
          </button>
        </div>
        <div className="text-right">
          <p className="text-[10px] tracking-widest text-muted-foreground uppercase">{cancelled ? 'Refunded' : 'Paid'}</p>
          <p className="text-xl font-bold">{rupees(cancelled ? booking.refund : booking.total)}</p>
        </div>
      </div>
    </div>
  );
}
