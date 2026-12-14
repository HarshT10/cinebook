'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { Loader2, Lock } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ApiError, postJson, rupees, type Booking } from '@/lib/client';
import { addRecent, loadRecent, saveRecent } from '@/lib/recent';
import { HoldTimer } from './HoldTimer';

// React's StrictMode (dev) unmounts and remounts every component once. Releasing the hold
// straight from the effect cleanup would throw it away on that fake unmount, so the release is
// deferred and cancelled if the same hold mounts again.
const pendingRelease = new Map<string, ReturnType<typeof setTimeout>>();
const release = (holdId: string, keepalive = false) =>
  fetch(`/api/holds/${holdId}`, { method: 'DELETE', keepalive }).catch(() => undefined);

export function CheckoutForm({ holdId, showId, seats, total, remainingMs }: {
  holdId: string; showId: string; seats: string[]; total: number; remainingMs: number;
}) {
  const router = useRouter();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState(false);
  const done = useRef(false); // true once booked or expired: nothing to release

  useEffect(() => {
    clearTimeout(pendingRelease.get(holdId));
    // Closing the tab mid-checkout gives the seats back instead of blocking them for 5 minutes.
    const onLeave = () => !done.current && release(holdId, true);
    window.addEventListener('pagehide', onLeave);
    return () => {
      window.removeEventListener('pagehide', onLeave);
      if (!done.current) pendingRelease.set(holdId, setTimeout(() => release(holdId), 300)); // navigated away
    };
  }, [holdId]);

  const expire = () => {
    done.current = true;
    toast.warning('Your 5-minute seat hold ran out', { description: 'The seats were released. Pick them again to continue.' });
    router.replace(`/shows/${showId}`);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const { booking } = await postJson<{ booking: Booking }>('/api/bookings', { showId, seats, holdId, name, email });
      done.current = true;
      saveRecent(addRecent(loadRecent(), booking.id));
      router.replace(`/bookings/${booking.id}?new=1`);
    } catch (err) {
      setBusy(false);
      if (err instanceof ApiError && (err.code === 'EXPIRED' || err.code === 'CONFLICT')) {
        done.current = true;
        toast.error(err.message);
        router.replace(`/shows/${showId}`);
      } else {
        toast.error(err instanceof Error ? err.message : 'Something went wrong'); // e.g. bad email: fix and retry
      }
    }
  };

  return (
    <form onSubmit={submit} className="space-y-6">
      <HoldTimer remainingMs={remainingMs} onExpire={expire} />
      <div className="space-y-4 rounded-2xl bg-card p-5 ring-1 ring-white/[0.06]">
        <h2 className="font-semibold">Contact details</h2>
        <p className="-mt-2 text-sm text-muted-foreground">We&apos;ll show your ticket here right after booking.</p>
        <div className="space-y-1.5">
          <Label htmlFor="name">Full name</Label>
          <Input id="name" autoComplete="name" placeholder="Asha Rao" value={name} onChange={(e) => setName(e.target.value)} required className="h-11" />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="email">Email</Label>
          <Input id="email" type="email" autoComplete="email" placeholder="asha@example.com" value={email} onChange={(e) => setEmail(e.target.value)} required className="h-11" />
        </div>
      </div>
      <Button type="submit" size="lg" className="h-12 w-full gap-2 rounded-xl text-base font-semibold" disabled={busy}>
        {busy ? <Loader2 className="size-4 animate-spin" /> : <Lock className="size-4" />}
        {busy ? 'Confirming…' : `Confirm & pay ${rupees(total)}`}
      </Button>
      <p className="text-center text-sm">
        <Link href={`/shows/${showId}`} className="text-muted-foreground transition-colors hover:text-foreground">Change seats</Link>
      </p>
    </form>
  );
}
