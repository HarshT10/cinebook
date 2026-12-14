'use client';

import { ArrowRight, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { priceBreakdown } from '@/lib/booking';
import { rupees } from '@/lib/client';

// Sticky summary that slides up once seats are selected.
export function BookingBar({ seats, subtotal, onClear, onProceed }: {
  seats: string[]; subtotal: number; onClear: () => void; onProceed: () => void;
}) {
  if (seats.length === 0) return null;
  const { total } = priceBreakdown(subtotal);
  return (
    <div className="fixed inset-x-0 bottom-0 z-30 animate-in p-3 duration-300 slide-in-from-bottom-full fade-in sm:p-4">
      <div className="mx-auto flex max-w-3xl items-center gap-3 rounded-2xl border border-primary/30 bg-card/90 p-3 pl-5 shadow-2xl shadow-primary/20 backdrop-blur-xl">
        <div className="min-w-0 flex-1">
          <p className="text-xs text-muted-foreground">{seats.length} {seats.length === 1 ? 'seat' : 'seats'} selected</p>
          <p className="truncate font-semibold">{seats.join(', ')}</p>
        </div>
        <Button variant="ghost" size="icon" onClick={onClear} aria-label="Clear selection">
          <X className="size-4" />
        </Button>
        <Button size="lg" className="h-11 gap-2 px-5 text-base shadow-lg shadow-primary/30" onClick={onProceed}>
          Pay {rupees(total)} <ArrowRight className="size-4" />
        </Button>
      </div>
    </div>
  );
}
