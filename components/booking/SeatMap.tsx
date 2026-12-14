'use client';

import { Armchair, Clock } from 'lucide-react';
import type { SeatMap as SeatMapData, SeatView } from '@/lib/client';
import { rupees } from '@/lib/client';
import { cn } from '@/lib/utils';

const AISLE_AFTER = 4;

function Seat({ seat, picked, onToggle }: { seat: SeatView; picked: boolean; onToggle: (s: SeatView) => void }) {
  const premium = seat.tier === 'Premium';
  // "held" = someone else is checking out with this seat right now. Your own picks always win the styling.
  const heldByOther = seat.held && !picked;
  const free = !seat.booked && !heldByOther;
  const status = seat.booked ? 'already booked' : heldByOther ? 'held by another customer' : '';
  return (
    <button
      type="button"
      disabled={!free && !picked}
      onClick={() => onToggle(seat)}
      aria-pressed={picked}
      aria-label={`Seat ${seat.id}, ${seat.tier}, ${rupees(seat.price)}${status ? `, ${status}` : ''}`}
      title={status ? `${seat.id} · ${status}` : `${seat.id} · ${seat.tier} · ${rupees(seat.price)}`}
      className={cn(
        'relative grid size-8 place-items-center rounded-t-lg rounded-b-sm border text-[10px] font-medium sm:size-9',
        'transition-all duration-200 outline-none focus-visible:ring-3 focus-visible:ring-ring/60',
        seat.booked && 'cursor-not-allowed border-transparent bg-muted text-muted-foreground/30',
        heldByOther && !seat.booked && 'cursor-not-allowed border-dashed border-sky-400/50 bg-sky-400/5 text-sky-300/50',
        free && !picked && premium && 'border-amber-400/60 text-amber-200/80 hover:-translate-y-0.5 hover:bg-amber-400/15',
        free && !picked && !premium && 'border-emerald-400/50 text-emerald-200/80 hover:-translate-y-0.5 hover:bg-emerald-400/15',
        picked && 'animate-seat-pop border-primary bg-primary text-primary-foreground shadow-lg shadow-primary/40',
      )}
    >
      {seat.booked ? '✕' : heldByOther ? <Clock className="size-3" /> : seat.id.slice(1)}
    </button>
  );
}

function Legend({ className, label }: { className: string; label: string }) {
  return (
    <span className="flex items-center gap-2">
      <span className={cn('size-4 rounded-t-md rounded-b-sm border', className)} /> {label}
    </span>
  );
}

export function SeatMap({ map, picked, onToggle }: {
  map: SeatMapData; picked: string[]; onToggle: (s: SeatView) => void;
}) {
  return (
    <div className="space-y-6">
      <div className="overflow-x-auto pb-2">
        <div className="mx-auto w-max space-y-2">
          {map.rows.map((r, ri) => (
            <div key={r.row}>
              {(ri === 0 || r.seats[0].tier !== map.rows[ri - 1].seats[0].tier) && (
                <p className="mt-4 mb-2 text-center text-[11px] font-medium tracking-wider text-muted-foreground uppercase">
                  {r.seats[0].tier} · {rupees(r.seats[0].price)}
                </p>
              )}
              <div
                className="flex animate-in items-center gap-1.5 fade-in slide-in-from-top-2 duration-500 [animation-fill-mode:both]"
                style={{ animationDelay: `${ri * 60}ms` }}
              >
                <span className="w-5 text-center text-xs font-semibold text-muted-foreground">{r.row}</span>
                {r.seats.map((s, si) => (
                  <div key={s.id} className={cn(si === AISLE_AFTER - 1 && 'mr-5')}>
                    <Seat seat={s} picked={picked.includes(s.id)} onToggle={onToggle} />
                  </div>
                ))}
                <span className="w-5 text-center text-xs font-semibold text-muted-foreground">{r.row}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Screen at the bottom, like a real seat plan: row A is the back row.
          Curved so its ends point up toward the audience, with light glowing up onto the seats. */}
      <div className="relative mx-auto w-full max-w-lg pt-2">
        <div className="animate-screen-glow h-10 rounded-[50%/0_0_100%_100%] border-b-4 border-primary/80 bg-gradient-to-t from-primary/25 to-transparent shadow-[0_12px_40px_-8px] shadow-primary/60" />
        <p className="mt-3 text-center text-[10px] tracking-[0.4em] text-muted-foreground uppercase">All eyes this way · Screen</p>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs text-muted-foreground">
        <Legend className="border-amber-400/60" label="Premium" />
        <Legend className="border-emerald-400/50" label="Standard" />
        <Legend className="border-primary bg-primary" label="Selected" />
        <Legend className="border-dashed border-sky-400/50 bg-sky-400/5" label="On hold" />
        <Legend className="border-transparent bg-muted" label="Booked" />
        <span className="flex items-center gap-1.5"><Armchair className="size-3.5" /> Max 6 per booking</span>
      </div>
    </div>
  );
}
