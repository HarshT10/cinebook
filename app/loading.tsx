import { Skeleton } from '@/components/ui/skeleton';

// Shown instantly while a server page loads, so navigation never feels stuck.
export default function Loading() {
  return (
    <main className="mx-auto max-w-5xl space-y-6 px-4 py-10 sm:px-6" aria-busy="true" aria-label="Loading">
      <Skeleton className="h-9 w-64" />
      <Skeleton className="h-5 w-48" />
      <div className="flex gap-2">{Array.from({ length: 5 }, (_, i) => <Skeleton key={i} className="h-16 w-16 rounded-xl" />)}</div>
      <Skeleton className="h-32 w-full rounded-2xl" />
      <Skeleton className="h-32 w-full rounded-2xl" />
    </main>
  );
}
