'use client';

import { Search, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';

export type Filters = { query: string; genre: string; language: string };
export const NO_FILTERS: Filters = { query: '', genre: '', language: '' };

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        'rounded-full border px-3 py-1 text-sm transition-all duration-200 outline-none focus-visible:ring-3 focus-visible:ring-ring/60 active:scale-95',
        active ? 'border-primary bg-primary text-primary-foreground shadow-md shadow-primary/25' : 'border-border text-muted-foreground hover:border-foreground/30 hover:text-foreground',
      )}
    >
      {children}
    </button>
  );
}

// Search box plus genre and language chips. Clicking an active chip again turns it off.
export function MovieFilters({ filters, onChange, genres, languages, shown, total }: {
  filters: Filters;
  onChange: (f: Filters) => void;
  genres: string[];
  languages: string[];
  shown: number;
  total: number;
}) {
  const active = filters.query || filters.genre || filters.language;
  const toggle = (key: 'genre' | 'language', value: string) =>
    onChange({ ...filters, [key]: filters[key] === value ? '' : value });

  return (
    <div className="mb-6 space-y-3">
      <div className="relative max-w-md">
        <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          type="search"
          aria-label="Search movies"
          placeholder="Search movies…"
          value={filters.query}
          onChange={(e) => onChange({ ...filters, query: e.target.value })}
          className="h-10 rounded-full pl-9"
        />
      </div>
      <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter movies">
        {genres.map((g) => <Chip key={g} active={filters.genre === g} onClick={() => toggle('genre', g)}>{g}</Chip>)}
        <span className="mx-1 h-5 w-px bg-border" aria-hidden />
        {languages.map((l) => <Chip key={l} active={filters.language === l} onClick={() => toggle('language', l)}>{l}</Chip>)}
        {active && (
          <Button variant="ghost" size="sm" className="animate-in gap-1 fade-in zoom-in-95" onClick={() => onChange(NO_FILTERS)}>
            <X className="size-3.5" /> Clear
          </Button>
        )}
        <span className="ml-auto text-xs text-muted-foreground" aria-live="polite">
          {active ? `${shown} of ${total} movies` : `${total} movies`}
        </span>
      </div>
    </div>
  );
}
