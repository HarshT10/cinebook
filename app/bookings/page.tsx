import type { Metadata } from 'next';
import { MyBookings } from '@/components/booking/MyBookings';

export const metadata: Metadata = { title: 'My bookings' };

export default function BookingsPage() {
  return (
    <main className="mx-auto max-w-2xl px-4 py-10 sm:py-14">
      <h1 className="mb-1 text-3xl font-bold tracking-tight">My bookings</h1>
      <p className="mb-8 text-muted-foreground">Tickets booked on this device, or find any booking by its ID.</p>
      <MyBookings />
    </main>
  );
}
