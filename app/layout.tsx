import type { Metadata } from 'next';
import { Geist } from 'next/font/google';
import { SiteHeader } from '@/components/site/SiteHeader';
import { Toaster } from '@/components/ui/sonner';
import { getCity } from '@/lib/session';
import { getService } from '@/lib/store';
import { cn } from '@/lib/utils';
import './globals.css';

const geist = Geist({ subsets: ['latin'], variable: '--font-sans' });

export const metadata: Metadata = {
  title: { default: 'CineBook: book movie tickets', template: '%s · CineBook' },
  description: 'Pick a movie, choose your seats, and book in under a minute.',
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const city = await getCity();
  return (
    // suppressHydrationWarning: browser extensions (Grammarly, ColorZilla, Dark Reader…) add attributes
    // to <html>/<body> before React hydrates. This ignores attribute diffs on these two tags only, not their children.
    <html lang="en" suppressHydrationWarning className={cn('dark font-sans antialiased', geist.variable)}>
      <body className="flex min-h-dvh flex-col" suppressHydrationWarning>
        <SiteHeader cities={getService().listCities()} city={city} />
        <div className="flex-1">{children}</div>
        <footer className="border-t border-white/[0.06] py-8 text-center text-xs text-muted-foreground">
          CineBook is a demo project. Films, cinemas and showtimes are fictional.
        </footer>
        <Toaster theme="dark" richColors position="top-center" />
      </body>
    </html>
  );
}
