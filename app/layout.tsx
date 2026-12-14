import type { Metadata } from 'next';
import { Geist } from 'next/font/google';
import { Toaster } from '@/components/ui/sonner';
import { cn } from '@/lib/utils';
import './globals.css';

const geist = Geist({ subsets: ['latin'], variable: '--font-sans' });

export const metadata: Metadata = {
  title: 'CineBook: book movie tickets',
  description: 'Pick a movie, choose your seats, and book in under a minute.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    // suppressHydrationWarning: browser extensions (Grammarly, ColorZilla, Dark Reader…) add attributes
    // to <html>/<body> before React hydrates. This ignores attribute diffs on these two tags only, not their children.
    <html lang="en" suppressHydrationWarning className={cn('dark scroll-smooth font-sans antialiased', geist.variable)}>
      <body className="min-h-dvh" suppressHydrationWarning>
        {children}
        <Toaster theme="dark" richColors position="top-center" />
      </body>
    </html>
  );
}
