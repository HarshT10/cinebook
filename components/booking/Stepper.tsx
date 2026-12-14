import { Check } from 'lucide-react';
import { cn } from '@/lib/utils';

const STEPS = ['Movie', 'Showtime', 'Seats', 'Checkout'];

export function Stepper({ current }: { current: number }) {
  return (
    <ol className="flex items-center gap-2" aria-label="Booking progress">
      {STEPS.map((label, i) => {
        const done = i < current;
        const active = i === current;
        return (
          <li key={label} className="flex flex-1 items-center gap-2 last:flex-none" aria-current={active ? 'step' : undefined}>
            <span
              className={cn(
                'grid size-7 shrink-0 place-items-center rounded-full border text-xs font-semibold transition-all duration-500',
                done && 'border-primary bg-primary text-primary-foreground',
                active && 'scale-110 border-primary text-primary shadow-[0_0_0_4px] shadow-primary/20',
                !done && !active && 'border-border text-muted-foreground',
              )}
            >
              {done ? <Check className="size-4 animate-in zoom-in" /> : i + 1}
            </span>
            <span className={cn('hidden text-sm sm:inline', active ? 'font-medium text-foreground' : 'text-muted-foreground')}>{label}</span>
            {i < STEPS.length - 1 && (
              <span className="relative h-px flex-1 overflow-hidden bg-border">
                <span className={cn('absolute inset-y-0 left-0 bg-primary transition-all duration-700 ease-out', done ? 'w-full' : 'w-0')} />
              </span>
            )}
          </li>
        );
      })}
    </ol>
  );
}
