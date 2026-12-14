'use client';

import { useEffect, useState } from 'react';
import { Loader2, Search } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { api, postJson, rupees, type Booking, type ShowDetails } from '@/lib/client';
import { TicketCard } from './TicketCard';

export function ManageBookingDialog({ open, onOpenChange, initialId, onChanged }: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialId: string;
  onChanged: () => void; // refresh seat maps etc. after a cancellation
}) {
  const [id, setId] = useState(initialId);
  const [result, setResult] = useState<{ booking: Booking; show: ShowDetails } | null>(null);
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (open) {
      setId(initialId);
      setResult(null);
      setConfirming(false);
    }
  }, [open, initialId]);

  const find = async () => {
    setBusy(true);
    setConfirming(false);
    try {
      setResult(await api<{ booking: Booking; show: ShowDetails }>(`/api/bookings/${encodeURIComponent(id.trim())}`));
    } catch (e) {
      setResult(null);
      toast.error((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const cancel = async () => {
    if (!result) return;
    setBusy(true);
    try {
      const { booking } = await postJson<{ booking: Booking }>(`/api/bookings/${result.booking.id}/cancel`);
      setResult({ ...result, booking });
      toast.success(`Booking cancelled. Refund of ${rupees(booking.refund)} is on its way.`);
      onChanged();
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setBusy(false);
      setConfirming(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-xl">My booking</DialogTitle>
          <DialogDescription>Look up a booking by its ID to view or cancel it.</DialogDescription>
        </DialogHeader>
        <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); find(); }}>
          <Input
            aria-label="Booking ID"
            placeholder="e.g. BK0001"
            value={id}
            onChange={(e) => setId(e.target.value.toUpperCase())}
            className="h-10 font-mono tracking-wider"
            required
          />
          <Button type="submit" className="h-10 gap-2" disabled={busy}>
            {busy && !confirming ? <Loader2 className="size-4 animate-spin" /> : <Search className="size-4" />} Find
          </Button>
        </form>

        {result && (
          <div className="animate-in space-y-3 fade-in slide-in-from-bottom-2 duration-300">
            <TicketCard booking={result.booking} show={result.show} />
            {result.booking.status === 'CONFIRMED' && !confirming && (
              <Button variant="outline" className="w-full text-destructive hover:text-destructive" onClick={() => setConfirming(true)}>
                Cancel booking
              </Button>
            )}
            {confirming && (
              <div className="animate-in space-y-3 rounded-xl border border-destructive/40 bg-destructive/10 p-4 zoom-in-95 fade-in">
                <p className="text-sm">
                  Cancel <strong>{result.booking.id}</strong>? You&apos;ll be refunded <strong>{rupees(result.booking.subtotal)}</strong>.
                  The {rupees(result.booking.fee)} convenience fee is non-refundable.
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
        )}
      </DialogContent>
    </Dialog>
  );
}
