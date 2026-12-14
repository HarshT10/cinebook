import Link from 'next/link';
import { Popcorn } from 'lucide-react';

export default function NotFound() {
  return (
    <main className="mx-auto flex max-w-md flex-col items-center gap-4 px-4 py-24 text-center">
      <Popcorn className="size-10 text-muted-foreground" />
      <h1 className="text-2xl font-bold tracking-tight">This page isn&apos;t showing</h1>
      <p className="text-muted-foreground">The movie or show you&apos;re looking for doesn&apos;t exist, or the link is out of date.</p>
      <Link href="/" className="inline-flex h-11 items-center rounded-full bg-primary px-6 font-semibold text-primary-foreground">Browse movies</Link>
    </main>
  );
}
