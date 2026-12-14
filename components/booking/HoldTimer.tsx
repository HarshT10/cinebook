'use client';

import { useEffect, useState } from 'react';
import { Timer } from 'lucide-react';
import { HOLD_MS } from '@/lib/booking';
import { cn } from '@/lib/utils';

const mmss = (ms: number) => {
  const s = Math.max(0, Math.ceil(ms / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};

// Counts down to `deadline` (a local Date.now() timestamp) and calls onExpire once at zero.
export function HoldTimer({ deadline, onExpire }: { deadline: number; onExpire: () => void }) {
  const [left, setLeft] = useState(() => deadline - Date.now());

  useEffect(() => {
    const tick = () => {
      const ms = deadline - Date.now();
      setLeft(ms);
      if (ms <= 0) {
        clearInterval(id);
        onExpire();
      }
    };
    const id = setInterval(tick, 250);
    return () => clearInterval(id);
  }, [deadline, onExpire]);

  const urgent = left < 60_000;
  return (
    <div
      role="timer"
      aria-live={urgent ? 'polite' : 'off'}
      className={cn(
        'space-y-2 rounded-xl border p-3 transition-colors',
        urgent ? 'border-amber-500/50 bg-amber-500/10' : 'border-primary/30 bg-primary/5',
      )}
    >
      <div className="flex items-center justify-between text-sm">
        <span className="flex items-center gap-2">
          <Timer className={cn('size-4', urgent ? 'animate-pulse text-amber-400' : 'text-primary')} />
          Seats held for you
        </span>
        <span className={cn('font-mono text-base font-semibold tabular-nums', urgent && 'text-amber-300')}>{mmss(left)}</span>
      </div>
      <div className="h-1 overflow-hidden rounded-full bg-muted">
        <div
          className={cn('h-full rounded-full transition-[width] duration-300 ease-linear', urgent ? 'bg-amber-400' : 'bg-primary')}
          style={{ width: `${Math.max(0, Math.min(100, (left / HOLD_MS) * 100))}%` }}
        />
      </div>
    </div>
  );
}
