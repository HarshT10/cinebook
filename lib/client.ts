// Browser-side types and fetch helper. Types are re-used from the domain so UI and API can't drift.
import type { Booking, Hold, Movie, SeatView } from './booking';

export type { Booking, Hold, Movie, SeatView };
export type ShowItem = {
  id: string; movieId: string; startsAt: string; theatreId: string; theatreName: string; city: string; amenities: string[]; seatsLeft: number;
};
export type SeatMap = { showId: string; startsAt: string; rows: { row: string; seats: SeatView[] }[] };
export type ShowDetails = {
  showId: string; movieId: string; movieTitle: string; durationMin: number; theatreName: string; city: string; startsAt: string;
};

export class ApiError extends Error {
  constructor(message: string, public readonly code?: string) {
    super(message);
  }
}

// Returns parsed JSON or throws ApiError carrying the server's readable message and code.
export async function api<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, init);
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError(body.error ?? `Request failed (${res.status})`, body.code);
  return body as T;
}

export const postJson = <T>(url: string, data?: unknown) =>
  api<T>(url, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(data ?? {}) });

export const rupees = (n: number) => `₹${n.toLocaleString('en-IN')}`;
