import { Clapperboard, Flame, Heart, Laugh, Rocket, type LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

// Demo data has no images, so each genre gets a generated gradient "poster".
const STYLES: Record<string, { gradient: string; Icon: LucideIcon }> = {
  'Sci-Fi': { gradient: 'from-cyan-400 via-blue-700 to-indigo-950', Icon: Rocket },
  Romance: { gradient: 'from-rose-300 via-pink-600 to-purple-950', Icon: Heart },
  Comedy: { gradient: 'from-amber-300 via-orange-500 to-red-800', Icon: Laugh },
  Action: { gradient: 'from-orange-400 via-red-600 to-zinc-950', Icon: Flame },
};
const FALLBACK = { gradient: 'from-slate-400 via-slate-700 to-slate-950', Icon: Clapperboard };

export function MoviePoster({ title, genre, className, compact = false }: {
  title: string; genre: string; className?: string; compact?: boolean;
}) {
  const { gradient, Icon } = STYLES[genre] ?? FALLBACK;
  return (
    <div className={cn('relative overflow-hidden rounded-xl bg-gradient-to-br', gradient, className)} aria-hidden>
      <Icon className={cn('absolute text-white/25', compact ? '-right-2 -bottom-2 size-12' : '-right-6 -bottom-6 size-40')} strokeWidth={1.25} />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(255,255,255,0.25),transparent_55%)]" />
      {!compact && (
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent p-3 pt-10">
          <p className="text-lg leading-tight font-bold tracking-tight text-white drop-shadow">{title}</p>
        </div>
      )}
    </div>
  );
}
