'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { CalendarPlus, Copy, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { postJson, rupees, type Booking, type ShowDetails } from '@/lib/client';
import { toICS } from '@/lib/ics';
import { addRecent, loadRecent, saveRecent } from '@/lib/recent';

export function BookingActions({ booking, show, canCancel }: { booking: Booking; show: ShowDetails; canCancel: boolean }) {
  const router = useRouter();
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);

  // Anyone who opens a ticket on this device can find it again under "My bookings".
  useEffect(() => saveRecent(addRecent(loadRecent(), booking.id)), [booking.id]);

  const addToCalendar = () => {
    const ics = toICS({
      uid: `${booking.id}@cinebook`,
      title: `${show.movieTitle} (CineBook)`,
      startsAt: show.startsAt,
      durationMin: show.durationMin,
      location: `${show.theatreName}, ${show.city}`,
      description: `Booking ${booking.id}. Seats ${booking.seats.join(', ')}.`,
    });
    const url = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }));
    const a = Object.assign(document.createElement('a'), { href: url, download: `cinebook-${booking.id}.ics` });
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Calendar file downloaded', { description: 'Open it to add the show to your calendar.' });
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(booking.id);
      toast.success('Booking ID copied');
    } catch {
      toast.error('Could not copy. Please note the ID down.');
    }
  };

  const cancel = async () => {
    setBusy(true);
    try {
      const { booking: b } = await postJson<{ booking: Booking }>(`/api/bookings/${booking.id}/cancel`);
      toast.success(`Booking cancelled. Refund of ${rupees(b.refund)} is on its way.`);
      router.refresh();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Something went wrong');
    } finally {
      setBusy(false);
      setConfirming(false);
    }
  };

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-2">
        <Button variant="outline" className="h-11 gap-2 rounded-xl" onClick={addToCalendar} disabled={booking.status === 'CANCELLED'}>
          <CalendarPlus className="size-4" /> Add to calendar
        </Button>
        <Button variant="outline" className="h-11 gap-2 rounded-xl" onClick={copy}>
          <Copy className="size-4" /> Copy ID
        </Button>
      </div>
      {booking.status === 'CONFIRMED' && canCancel && !confirming && (
        <Button variant="ghost" className="w-full text-muted-foreground hover:text-destructive" onClick={() => setConfirming(true)}>
          Cancel booking
        </Button>
      )}
      {booking.status === 'CONFIRMED' && !canCancel && (
        <p className="text-center text-xs text-muted-foreground">Cancellation closes 2 hours before the show.</p>
      )}
      {confirming && (
        <div className="animate-in space-y-3 rounded-xl bg-destructive/10 p-4 ring-1 ring-destructive/30 fade-in zoom-in-95">
          <p className="text-sm">
            Cancel <strong>{booking.id}</strong>? You&apos;ll be refunded <strong>{rupees(booking.subtotal)}</strong>. The {rupees(booking.fee)} convenience fee is non-refundable.
          </p>
          <div className="flex gap-2">
            <Button variant="ghost" className="flex-1" onClick={() => setConfirming(false)} disabled={busy}>Keep it</Button>
            <Button variant="destructive" className="flex-1 gap-2" onClick={cancel} disabled={busy}>
              {busy && <Loader2 className="size-4 animate-spin" />} Yes, cancel
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
