import { cn } from '@/lib/utils';

const LABEL = { U: 'Universal: suitable for all ages', UA: 'Parental guidance for under-12s', A: 'Adults only (18+)' } as const;
const STYLE = { U: 'border-emerald-400/60 text-emerald-300', UA: 'border-amber-400/60 text-amber-300', A: 'border-red-400/70 text-red-300' } as const;

// Indian film certification shown as a small rating box (U / UA / A).
export function CertificateBadge({ value, className }: { value: keyof typeof LABEL; className?: string }) {
  return (
    <span
      title={LABEL[value]}
      aria-label={`Rated ${value}: ${LABEL[value]}`}
      className={cn('rounded-md border bg-black/60 px-1.5 py-0.5 text-[11px] font-bold tracking-wide backdrop-blur-sm', STYLE[value], className)}
    >
      {value}
    </span>
  );
}
