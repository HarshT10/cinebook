'use client';

import { useEffect, useRef, useState } from 'react';
import { Timer } from 'lucide-react';
import { HOLD_MS } from '@/lib/booking';
import { cn } from '@/lib/utils';

const mmss = (ms: number) => {
  const s = Math.max(0, Math.ceil(ms / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};

// Counts down from `remainingMs` (measured by the server, so a wrong device clock doesn't matter).
// The first render uses the prop as-is, so server HTML and the hydrated client match.
export function HoldTimer({ remainingMs, onExpire }: { remainingMs: number; onExpire: () => void }) {
  const [left, setLeft] = useState(remainingMs);
  const onExpireRef = useRef(onExpire);
  onExpireRef.current = onExpire;

  useEffect(() => {
    const deadline = Date.now() + remainingMs - 1000; // 1s early: never outlive the server's hold
    const id = setInterval(() => {
      const ms = deadline - Date.now();
      setLeft(ms);
      if (ms <= 0) {
        clearInterval(id);
        onExpireRef.current();
      }
    }, 250);
    return () => clearInterval(id);
  }, [remainingMs]);

  const urgent = left < 60_000;
  return (
    <div
      role="timer"
      aria-live={urgent ? 'polite' : 'off'}
      className={cn(
        'space-y-2 rounded-xl p-3 ring-1 transition-colors',
        urgent ? 'bg-amber-500/10 ring-amber-500/40' : 'bg-white/[0.04] ring-white/10',
      )}
    >
      <div className="flex items-center justify-between text-sm">
        <span className="flex items-center gap-2">
          <Timer className={cn('size-4', urgent ? 'animate-pulse text-amber-400' : 'text-primary')} />
          Seats held for you
        </span>
        <span className={cn('font-mono text-base font-semibold tabular-nums', urgent && 'text-amber-300')}>{mmss(left)}</span>
      </div>
      <div className="h-1 overflow-hidden rounded-full bg-white/10">
        <div
          className={cn('h-full rounded-full transition-[width] duration-300 ease-linear', urgent ? 'bg-amber-400' : 'bg-primary')}
          style={{ width: `${Math.max(0, Math.min(100, (left / HOLD_MS) * 100))}%` }}
        />
      </div>
    </div>
  );
}
