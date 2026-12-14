'use client';

import { CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import type { Booking, ShowDetails } from '@/lib/client';
import { TicketCard } from './TicketCard';

export function SuccessDialog({ booking, show, onClose }: {
  booking: Booking | null; show: ShowDetails | null; onClose: () => void;
}) {
  return (
    <Dialog open={!!booking && !!show} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader className="items-center text-center">
          <div className="relative mb-1 grid size-16 place-items-center">
            <span className="absolute inset-0 animate-ping rounded-full bg-emerald-500/30 [animation-iteration-count:2]" />
            <CheckCircle2 className="relative size-14 animate-in text-emerald-400 duration-500 zoom-in spin-in-12" />
          </div>
          <DialogTitle className="text-2xl">You&apos;re all set!</DialogTitle>
          <DialogDescription>Save your booking ID. You can cancel up to 2 hours before the show.</DialogDescription>
        </DialogHeader>
        {booking && show && (
          <div className="animate-in fade-in slide-in-from-bottom-4 delay-150 duration-500 [animation-fill-mode:both]">
            <TicketCard booking={booking} show={show} />
          </div>
        )}
        <DialogFooter>
          <Button className="w-full" size="lg" onClick={onClose}>Done</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
