import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'CineBook: book movie tickets',
  description: 'Pick a movie, choose your seats, and book in under a minute.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
