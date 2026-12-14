'use client';

import { Clapperboard, MapPin, Ticket } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

const ALL = 'all';

export function Header({ cities, city, onCityChange, onOpenBookings }: {
  cities: string[]; city: string; onCityChange: (city: string) => void; onOpenBookings: () => void;
}) {
  const items = [{ value: ALL, label: 'All cities' }, ...cities.map((c) => ({ value: c, label: c }))];
  return (
    <header className="sticky top-0 z-40 border-b border-border/60 bg-background/70 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-3 px-4">
        <a href="/" className="group flex items-center gap-2 font-bold tracking-tight">
          <span className="grid size-9 place-items-center rounded-xl bg-gradient-to-br from-primary to-orange-500 shadow-lg shadow-primary/30 transition-transform duration-300 group-hover:rotate-[-8deg] group-hover:scale-110">
            <Clapperboard className="size-5 text-white" />
          </span>
          <span className="text-xl">Cine<span className="text-primary">Book</span></span>
        </a>
        <div className="ml-auto flex items-center gap-2">
          <Select items={items} value={city || ALL} onValueChange={(v) => onCityChange(!v || v === ALL ? '' : String(v))}>
            <SelectTrigger aria-label="Choose city" className="h-9 min-w-36">
              <MapPin className="size-4 text-primary" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {items.map((i) => (
                <SelectItem key={i.value} value={i.value}>{i.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button variant="outline" className="h-9" onClick={onOpenBookings}>
            <Ticket className="size-4" />
            <span className="hidden sm:inline">My booking</span>
          </Button>
        </div>
      </div>
    </header>
  );
}
