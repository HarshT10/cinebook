'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useTransition } from 'react';
import { Clapperboard, Loader2, MapPin, Ticket } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { cn } from '@/lib/utils';

const ALL = 'all';

export function SiteHeader({ cities, city }: { cities: string[]; city: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const [pending, startTransition] = useTransition();
  const items = [{ value: ALL, label: 'All cities' }, ...cities.map((c) => ({ value: c, label: c }))];

  const chooseCity = (value: string) => {
    const next = value === ALL ? '' : value;
    document.cookie = `city=${encodeURIComponent(next)}; path=/; max-age=31536000; samesite=lax`;
    startTransition(() => router.refresh()); // server pages re-render for the new city
  };

  const nav = [
    { href: '/', label: 'Movies', active: pathname === '/' || pathname.startsWith('/movies') },
    { href: '/bookings', label: 'My bookings', active: pathname.startsWith('/bookings') },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-white/[0.06] bg-background/80 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-6 px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2 text-lg font-bold tracking-tight">
          <span className="grid size-8 place-items-center rounded-lg bg-primary text-primary-foreground">
            <Clapperboard className="size-4.5" />
          </span>
          CineBook
        </Link>

        <nav className="hidden items-center gap-1 sm:flex">
          {nav.map((n) => (
            <Link
              key={n.href}
              href={n.href}
              className={cn(
                'rounded-full px-3 py-1.5 text-sm transition-colors',
                n.active ? 'bg-white/[0.08] text-foreground' : 'text-muted-foreground hover:text-foreground',
              )}
            >
              {n.label}
            </Link>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-2">
          <Select items={items} value={city || ALL} onValueChange={(v) => chooseCity(String(v ?? ALL))}>
            <SelectTrigger aria-label="Choose city" className="h-9 min-w-36 rounded-full border-white/10 bg-white/[0.04]">
              {pending ? <Loader2 className="size-4 animate-spin text-muted-foreground" /> : <MapPin className="size-4 text-primary" />}
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {items.map((i) => <SelectItem key={i.value} value={i.value}>{i.label}</SelectItem>)}
            </SelectContent>
          </Select>
          <Link
            href="/bookings"
            aria-label="My bookings"
            className="grid size-9 place-items-center rounded-full border border-white/10 bg-white/[0.04] text-muted-foreground transition-colors hover:text-foreground sm:hidden"
          >
            <Ticket className="size-4" />
          </Link>
        </div>
      </div>
    </header>
  );
}
