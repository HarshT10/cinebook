// Booking IDs made on this device, newest first. Lets "My booking" offer one-tap lookups.
const KEY = 'cinebook.recentBookings';
export const MAX_RECENT = 5;

export function addRecent(list: string[], id: string, max = MAX_RECENT): string[] {
  return [id, ...list.filter((x) => x !== id)].slice(0, max);
}

export function loadRecent(): string[] {
  try {
    const value = JSON.parse(localStorage.getItem(KEY) ?? '[]');
    return Array.isArray(value) ? value.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return []; // private mode, corrupted value, or no localStorage: just start empty
  }
}

export function saveRecent(list: string[]): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(list));
  } catch {
    // storage full or blocked: remembering bookings is a nicety, not a requirement
  }
}
