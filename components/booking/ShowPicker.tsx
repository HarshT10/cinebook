'use client';

import { useMemo, useState } from 'react';
import { Building2 } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { TOTAL_SEATS } from '@/lib/booking';
import type { ShowItem } from '@/lib/client';
import { availability, groupShowsByDay, timeLabel } from '@/lib/format';
import { cn } from '@/lib/utils';

const CHIP = {
  available: 'border-emerald-500/40 text-emerald-300 hover:bg-emerald-500/10 hover:border-emerald-400',
  filling: 'border-amber-500/50 text-amber-300 hover:bg-amber-500/10 hover:border-amber-400',
  soldout: 'border-border text-muted-foreground/50 line-through cursor-not-allowed',
} as const;

export function ShowPicker({ shows, selectedId, onSelect }: {
  shows: ShowItem[]; selectedId?: string; onSelect: (s: ShowItem) => void;
}) {
  const days = useMemo(() => groupShowsByDay(shows), [shows]);
  const [day, setDay] = useState<string | undefined>(undefined);
  const activeDay = days.some((d) => d.key === day) ? day : days[0]?.key;

  if (days.length === 0) {
    return <p className="rounded-xl border border-dashed p-8 text-center text-muted-foreground">No upcoming shows for this movie here.</p>;
  }

  return (
    <Tabs value={activeDay} onValueChange={(v) => setDay(String(v))}>
      <TabsList className="mb-4">
        {days.map((d) => (
          <TabsTrigger key={d.key} value={d.key} className="px-3">{d.label}</TabsTrigger>
        ))}
      </TabsList>
      {days.map((d) => {
        // Group the day's shows by theatre, like a real listings page.
        const theatres = new Map<string, ShowItem[]>();
        d.shows.forEach((s) => theatres.set(s.theatreName, [...(theatres.get(s.theatreName) ?? []), s]));
        return (
          <TabsContent key={d.key} value={d.key} className="space-y-3">
            {[...theatres.entries()].map(([theatre, list], i) => (
              <div
                key={theatre}
                style={{ animationDelay: `${i * 80}ms` }}
                className="animate-in fade-in slide-in-from-left-4 rounded-xl border bg-card/60 p-4 duration-500 [animation-fill-mode:both]"
              >
                <p className="mb-3 flex items-center gap-2 font-medium">
                  <Building2 className="size-4 text-primary" /> {theatre}
                  <span className="text-sm font-normal text-muted-foreground">· {list[0].city}</span>
                </p>
                <div className="flex flex-wrap gap-2">
                  {list.map((s) => {
                    const level = availability(s.seatsLeft, TOTAL_SEATS);
                    const selected = s.id === selectedId;
                    return (
                      <button
                        key={s.id}
                        disabled={level === 'soldout'}
                        onClick={() => onSelect(s)}
                        aria-pressed={selected}
                        aria-label={`${timeLabel(s.startsAt)} at ${theatre}, ${s.seatsLeft} seats left`}
                        className={cn(
                          'flex min-w-24 flex-col items-center rounded-lg border px-3 py-1.5 text-sm font-semibold transition-all duration-200',
                          'outline-none focus-visible:ring-3 focus-visible:ring-ring/60 active:scale-95',
                          CHIP[level],
                          selected && 'scale-105 border-primary bg-primary text-primary-foreground shadow-lg shadow-primary/30 hover:bg-primary hover:border-primary',
                        )}
                      >
                        {timeLabel(s.startsAt)}
                        <span className={cn('text-[10px] font-normal', selected ? 'text-primary-foreground/80' : 'opacity-75')}>
                          {level === 'soldout' ? 'Sold out' : level === 'filling' ? 'Filling fast' : `${s.seatsLeft} left`}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </TabsContent>
        );
      })}
    </Tabs>
  );
}
