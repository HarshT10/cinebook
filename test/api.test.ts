import { beforeEach, describe, expect, it } from 'vitest';
import { BookingService } from '@/lib/booking';
import { setService } from '@/lib/store';
import { GET as getMovies } from '@/app/api/movies/route';
import { GET as getShows } from '@/app/api/movies/[id]/shows/route';
import { GET as getSeats } from '@/app/api/shows/[id]/seats/route';
import { POST as postBooking } from '@/app/api/bookings/route';
import { GET as getBooking } from '@/app/api/bookings/[id]/route';
import { POST as cancelBooking } from '@/app/api/bookings/[id]/cancel/route';
import { POST as postHold } from '@/app/api/holds/route';
import { DELETE as deleteHold } from '@/app/api/holds/[id]/route';
import { NOW, catalog } from './fixtures';

const ctx = (id: string) => ({ params: Promise.resolve({ id }) });
const post = (body: unknown) =>
  new Request('http://x/api/bookings', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: typeof body === 'string' ? body : JSON.stringify(body),
  });
const valid = { showId: 's1', seats: ['A1', 'A2'], name: 'Asha Rao', email: 'asha@example.com' };

beforeEach(() => setService(new BookingService(catalog, () => new Date(NOW))));

describe('api: browse', () => {
  it('GET /api/movies lists movies and cities', async () => {
    const body = await (await getMovies(new Request('http://x/api/movies'))).json();
    expect(body.movies.map((m: { id: string }) => m.id)).toEqual(['m1', 'm2']);
    expect(body.cities).toEqual(['Mumbai', 'Pune']);
  });
  it('GET /api/movies?city= filters', async () => {
    const body = await (await getMovies(new Request('http://x/api/movies?city=Pune'))).json();
    expect(body.movies).toHaveLength(1);
  });
  it('GET /api/movies/:id/shows returns shows', async () => {
    const res = await getShows(new Request('http://x/api/movies/m1/shows'), ctx('m1'));
    expect(res.status).toBe(200);
    expect((await res.json()).shows).toHaveLength(2);
  });
  it('unknown movie returns 404 with a message', async () => {
    const res = await getShows(new Request('http://x/api/movies/zz/shows'), ctx('zz'));
    expect(res.status).toBe(404);
    expect((await res.json()).error).toMatch(/not found/i);
  });
  it('GET /api/shows/:id/seats returns the seat map', async () => {
    const res = await getSeats(new Request('http://x'), ctx('s1'));
    expect((await res.json()).rows).toHaveLength(6);
  });
});

describe('api: bookings', () => {
  it('POST /api/bookings creates a booking (201)', async () => {
    const res = await postBooking(post(valid));
    expect(res.status).toBe(201);
    expect((await res.json()).booking).toMatchObject({ id: 'BK0001', total: 630 });
  });
  it('double booking returns 409 and books nothing extra', async () => {
    await postBooking(post(valid));
    const res = await postBooking(post({ ...valid, seats: ['A2', 'A3'] }));
    expect(res.status).toBe(409);
    const seats = await (await getSeats(new Request('http://x'), ctx('s1'))).json();
    expect(seats.rows[0].seats[2].booked).toBe(false); // A3 not booked
  });
  it('malformed JSON returns 400', async () => {
    const res = await postBooking(post('{not json'));
    expect(res.status).toBe(400);
  });
  it('non-object JSON body returns 400', async () => {
    expect((await postBooking(post('[1,2]'))).status).toBe(400);
  });
  it('seats that is not an array returns 400', async () => {
    expect((await postBooking(post({ ...valid, seats: 'A1' }))).status).toBe(400);
  });
  it('GET /api/bookings/:id returns the booking', async () => {
    await postBooking(post(valid));
    const res = await getBooking(new Request('http://x'), ctx('BK0001'));
    const body = await res.json();
    expect(body.booking.seats).toEqual(['A1', 'A2']);
    expect(body.show).toMatchObject({ movieTitle: 'Space Run', theatreName: 'Grand Cinema' });
  });
  it('GET unknown booking returns 404', async () => {
    expect((await getBooking(new Request('http://x'), ctx('BK0009'))).status).toBe(404);
  });
});

describe('api: cancel', () => {
  it('cancel returns the refund', async () => {
    await postBooking(post(valid));
    const res = await cancelBooking(new Request('http://x', { method: 'POST' }), ctx('BK0001'));
    expect(res.status).toBe(200);
    expect((await res.json()).booking).toMatchObject({ status: 'CANCELLED', refund: 600 });
  });
  it('cancel unknown booking returns 404', async () => {
    expect((await cancelBooking(new Request('http://x', { method: 'POST' }), ctx('BK0009'))).status).toBe(404);
  });
  it('cancel within 2 hours returns 422', async () => {
    await postBooking(post({ ...valid, showId: 's2' }));
    const res = await cancelBooking(new Request('http://x', { method: 'POST' }), ctx('BK0001'));
    expect(res.status).toBe(422);
  });
});

describe('api: holds', () => {
  const holdReq = (body: unknown) =>
    new Request('http://x/api/holds', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(body),
    });

  it('POST /api/holds creates a hold (201)', async () => {
    const res = await postHold(holdReq({ showId: 's1', seats: ['A1'] }));
    expect(res.status).toBe(201);
    expect((await res.json()).hold.seats).toEqual(['A1']);
  });
  it('holding a held seat returns 409', async () => {
    await postHold(holdReq({ showId: 's1', seats: ['A1'] }));
    expect((await postHold(holdReq({ showId: 's1', seats: ['A1'] }))).status).toBe(409);
  });
  it('DELETE /api/holds/:id releases the hold', async () => {
    const { hold } = await (await postHold(holdReq({ showId: 's1', seats: ['A1'] }))).json();
    expect((await deleteHold(new Request('http://x', { method: 'DELETE' }), ctx(hold.id))).status).toBe(200);
    expect((await postHold(holdReq({ showId: 's1', seats: ['A1'] }))).status).toBe(201);
  });
  it('booking with an unknown hold returns 410', async () => {
    expect((await postBooking(post({ ...valid, holdId: 'gone' }))).status).toBe(410);
  });
  it('booking with the hold succeeds', async () => {
    const { hold } = await (await postHold(holdReq({ showId: 's1', seats: ['A1', 'A2'] }))).json();
    expect((await postBooking(post({ ...valid, holdId: hold.id }))).status).toBe(201);
  });
});
