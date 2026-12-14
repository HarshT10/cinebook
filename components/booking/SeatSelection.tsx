'use client';

import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowRight, Loader2, Sparkles, X } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { MAX_SEATS_PER_BOOKING, priceBreakdown } from '@/lib/booking';
import { api, ApiError, postJson, rupees, type Hold, type SeatMap as SeatMapData, type SeatView } from '@/lib/client';
import { bestSeats } from '@/lib/seats';
import { cn } from '@/lib/utils';
import { SeatMap } from './SeatMap';

const REFRESH_MS = 20_000;

export function SeatSelection({ showId, initialMap }: { showId: string; initialMap: SeatMapData }) {
  const router = useRouter();
  const [map, setMap] = useState(initialMap);
  const [picked, setPicked] = useState<string[]>([]);
  const [count, setCount] = useState(2);
  const [busy, setBusy] = useState(false);
  const mapRef = useRef(map);
  mapRef.current = map;

  const refresh = useCallback(async () => {
    const next = await api<SeatMapData>(`/api/shows/${showId}/seats`);
    setMap(next);
    return next;
  }, [showId]);

  // Keep the map honest while the user decides: refresh every 20s and when the tab regains focus.
  useEffect(() => {
    const tick = () => refresh().catch(() => undefined);
    const id = setInterval(tick, REFRESH_MS);
    window.addEventListener('focus', tick);
    return () => {
      clearInterval(id);
      window.removeEventListener('focus', tick);
    };
  }, [refresh]);

  // If a refresh shows one of our picks was taken, drop it and say so.
  useEffect(() => {
    const gone = picked.filter((id) => map.rows.some((r) => r.seats.some((s) => s.id === id && (s.booked || s.held))));
    if (gone.length) {
      setPicked((p) => p.filter((id) => !gone.includes(id)));
      toast.warning(`${gone.join(', ')} ${gone.length === 1 ? 'was' : 'were'} just taken by someone else`);
    }
  }, [map]); // eslint-disable-line react-hooks/exhaustive-deps

  const allSeats = map.rows.flatMap((r) => r.seats);
  const subtotal = picked.reduce((sum, id) => sum + (allSeats.find((s) => s.id === id)?.price ?? 0), 0);
  const { total } = priceBreakdown(subtotal);

  const toggle = (seat: SeatView) => {
    if (seat.booked || seat.held) return;
    setPicked((p) => {
      if (p.includes(seat.id)) return p.filter((x) => x !== seat.id);
      if (p.length >= MAX_SEATS_PER_BOOKING) {
        toast.info(`You can pick up to ${MAX_SEATS_PER_BOOKING} seats per booking`);
        return p;
      }
      return [...p, seat.id];
    });
  };

  const pickBest = () => {
    const ids = bestSeats(map, count);
    if (!ids) {
      toast.error(`No ${count} seats together right now`, { description: 'Try fewer seats, or pick them yourself.' });
      return;
    }
    setPicked(ids);
    toast.success(`Picked ${ids.join(', ')}`, { description: 'The best seats together. Tap any seat to change.' });
  };

  const clear = () => {
    const previous = picked;
    setPicked([]);
    toast('Selection cleared', {
      action: {
        label: 'Undo',
        // Only restore seats that are still free.
        onClick: () => {
          const free = new Set(mapRef.current.rows.flatMap((r) => r.seats).filter((s) => !s.booked && !s.held).map((s) => s.id));
          setPicked(previous.filter((id) => free.has(id)));
        },
      },
    });
  };

  const proceed = async () => {
    setBusy(true);
    try {
      const { hold } = await postJson<{ hold: Hold }>('/api/holds', { showId, seats: picked });
      router.push(`/checkout/${hold.id}`);
    } catch (e) {
      setBusy(false);
      if (e instanceof ApiError && e.code === 'CONFLICT') {
        await refresh().catch(() => undefined); // the effect above drops the lost seats
        toast.error(e.message);
      } else {
        toast.error(e instanceof Error ? e.message : 'Something went wrong');
      }
    }
  };

  return (
    <>
      <div className="mb-6 flex flex-wrap items-center justify-center gap-3 rounded-2xl bg-card p-3 ring-1 ring-white/[0.06]">
        <span className="text-sm text-muted-foreground">How many seats?</span>
        <div className="flex gap-1" role="radiogroup" aria-label="Number of seats">
          {Array.from({ length: MAX_SEATS_PER_BOOKING }, (_, i) => i + 1).map((n) => (
            <button
              key={n}
              role="radio"
              aria-checked={count === n}
              onClick={() => setCount(n)}
              className={cn(
                'size-8 rounded-full text-sm font-semibold transition-all outline-none focus-visible:ring-3 focus-visible:ring-ring/60',
                count === n ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:bg-white/[0.06] hover:text-foreground',
              )}
            >
              {n}
            </button>
          ))}
        </div>
        <Button variant="outline" className="h-9 gap-2 rounded-full" onClick={pickBest}>
          <Sparkles className="size-4 text-primary" /> Best available
        </Button>
      </div>

      <div className="rounded-3xl bg-card/60 px-2 py-8 ring-1 ring-white/[0.06] sm:px-8">
        <SeatMap map={map} picked={picked} onToggle={toggle} />
      </div>

      {/* Spacer so the sticky bar never covers the legend */}
      <div className="h-28" />

      <div
        className={cn(
          'fixed inset-x-0 bottom-0 z-30 border-t border-white/[0.08] bg-background/90 backdrop-blur-xl transition-transform duration-300 ease-out',
          picked.length ? 'translate-y-0' : 'translate-y-full',
        )}
        aria-hidden={!picked.length}
      >
        <div className="mx-auto flex max-w-5xl items-center gap-3 px-4 py-4 sm:px-6">
          <div className="min-w-0 flex-1">
            <p className="text-xs text-muted-foreground">{picked.length} {picked.length === 1 ? 'seat' : 'seats'} · incl. 5% fee</p>
            <p className="truncate font-semibold">{picked.join(', ') || '—'}</p>
          </div>
          <Button variant="ghost" size="icon" onClick={clear} aria-label="Clear selection" tabIndex={picked.length ? 0 : -1}>
            <X className="size-4" />
          </Button>
          <Button
            size="lg"
            className="h-12 gap-2 rounded-xl px-6 text-base font-semibold"
            onClick={proceed}
            disabled={busy || !picked.length}
            tabIndex={picked.length ? 0 : -1}
          >
            Pay {rupees(total)} {busy ? <Loader2 className="size-4 animate-spin" /> : <ArrowRight className="size-4" />}
          </Button>
        </div>
      </div>
    </>
  );
}
