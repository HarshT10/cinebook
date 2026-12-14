'use client';

import { useState } from 'react';
import { Loader2, Lock } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { dayLabel, timeLabel } from '@/lib/format';
import type { ShowItem } from '@/lib/client';
import { HoldTimer } from './HoldTimer';
import { PriceRows } from './PriceRows';

export function CheckoutDialog({ open, onOpenChange, movieTitle, show, seats, subtotal, busy, deadline, onExpire, onConfirm }: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  movieTitle: string;
  show: ShowItem;
  seats: string[];
  subtotal: number;
  busy: boolean;
  deadline: number | null; // when the seat hold runs out (local clock)
  onExpire: () => void;
  onConfirm: (guest: { name: string; email: string }) => void;
}) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-xl">Confirm your booking</DialogTitle>
          <DialogDescription>
            {movieTitle} · {dayLabel(show.startsAt)}, {timeLabel(show.startsAt)} · {show.theatreName}
          </DialogDescription>
        </DialogHeader>

        <form
          id="checkout"
          className="space-y-5"
          onSubmit={(e) => {
            e.preventDefault();
            onConfirm({ name, email });
          }}
        >
          {deadline !== null && <HoldTimer deadline={deadline} onExpire={onExpire} />}
          <div className="flex flex-wrap gap-1.5">
            {seats.map((s) => <Badge key={s} className="animate-in zoom-in">{s}</Badge>)}
          </div>
          <div className="rounded-xl bg-muted/50 p-4">
            <PriceRows subtotal={subtotal} seatCount={seats.length} />
          </div>
          <div className="space-y-3">
            <div className="space-y-1.5">
              <Label htmlFor="name">Full name</Label>
              <Input id="name" autoComplete="name" placeholder="Asha Rao" value={name} onChange={(e) => setName(e.target.value)} required />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" autoComplete="email" placeholder="asha@example.com" value={email} onChange={(e) => setEmail(e.target.value)} required />
            </div>
          </div>
        </form>

        <DialogFooter>
          <Button type="submit" form="checkout" size="lg" className="h-11 w-full gap-2 text-base" disabled={busy}>
            {busy ? <Loader2 className="size-4 animate-spin" /> : <Lock className="size-4" />}
            {busy ? 'Booking…' : 'Confirm booking'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
