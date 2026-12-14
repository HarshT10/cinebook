import { BookingService } from './booking';
import { createCatalog } from './data';

// Kept on globalThis so Next.js dev hot-reloads don't wipe the bookings.
const g = globalThis as unknown as { __cinebook?: BookingService };

export function getService(): BookingService {
  return (g.__cinebook ??= new BookingService(createCatalog()));
}

// Used by tests to inject a service with a fixed clock.
export function setService(service: BookingService): void {
  g.__cinebook = service;
}
