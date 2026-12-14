'use client';

import { useCallback, useEffect, useState } from 'react';

type Movie = { id: string; title: string; language: string; genre: string; durationMin: number };
type ShowItem = { id: string; startsAt: string; theatreName: string; city: string; seatsLeft: number };
type Seat = { id: string; tier: string; price: number; booked: boolean };
type SeatMap = { showId: string; startsAt: string; rows: { row: string; seats: Seat[] }[] };
type Booking = {
  id: string; showId: string; seats: string[]; name: string; subtotal: number; fee: number;
  total: number; status: 'CONFIRMED' | 'CANCELLED'; refund: number;
};

const MAX_SEATS = 6;
const FEE_PERCENT = 5;
const rupees = (n: number) => `₹${n}`;
const when = (iso: string) =>
  new Date(iso).toLocaleString([], { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });

// Shared fetch helper: returns data or throws Error with the server's message.
async function api<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, init);
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(body.error ?? `Request failed (${res.status})`);
  return body as T;
}

export default function CineBook() {
  const [cities, setCities] = useState<string[]>([]);
  const [city, setCity] = useState('');
  const [movies, setMovies] = useState<Movie[]>([]);
  const [movie, setMovie] = useState<Movie | null>(null);
  const [shows, setShows] = useState<ShowItem[]>([]);
  const [show, setShow] = useState<ShowItem | null>(null);
  const [seatMap, setSeatMap] = useState<SeatMap | null>(null);
  const [picked, setPicked] = useState<string[]>([]);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [booking, setBooking] = useState<Booking | null>(null);
  const [lookupId, setLookupId] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const run = useCallback(async (fn: () => Promise<void>) => {
    setError('');
    setBusy(true);
    try {
      await fn();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Something went wrong');
    } finally {
      setBusy(false);
    }
  }, []);

  const loadMovies = useCallback(
    (c: string) =>
      run(async () => {
        const data = await api<{ movies: Movie[]; cities: string[] }>(`/api/movies${c ? `?city=${encodeURIComponent(c)}` : ''}`);
        setMovies(data.movies);
        setCities(data.cities);
      }),
    [run],
  );

  useEffect(() => {
    loadMovies('');
  }, [loadMovies]);

  const chooseCity = (c: string) => {
    setCity(c);
    setMovie(null); setShow(null); setSeatMap(null); setPicked([]); setBooking(null);
    loadMovies(c);
  };

  const chooseMovie = (m: Movie) =>
    run(async () => {
      setMovie(m); setShow(null); setSeatMap(null); setPicked([]); setBooking(null);
      const data = await api<{ shows: ShowItem[] }>(`/api/movies/${m.id}/shows${city ? `?city=${encodeURIComponent(city)}` : ''}`);
      setShows(data.shows);
    });

  const loadSeats = (s: ShowItem) =>
    run(async () => {
      setShow(s); setPicked([]); setBooking(null);
      setSeatMap(await api<SeatMap>(`/api/shows/${s.id}/seats`));
    });

  const toggle = (seat: Seat) => {
    if (seat.booked) return;
    setPicked((p) =>
      p.includes(seat.id) ? p.filter((x) => x !== seat.id) : p.length >= MAX_SEATS ? p : [...p, seat.id],
    );
  };

  const allSeats = seatMap?.rows.flatMap((r) => r.seats) ?? [];
  const subtotal = picked.reduce((sum, id) => sum + (allSeats.find((s) => s.id === id)?.price ?? 0), 0);
  const fee = Math.round((subtotal * FEE_PERCENT) / 100);

  const confirm = () =>
    run(async () => {
      if (!show) return;
      try {
        const data = await api<{ booking: Booking }>('/api/bookings', {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ showId: show.id, seats: picked, name, email }),
        });
        setBooking(data.booking);
        setPicked([]);
        setSeatMap(await api<SeatMap>(`/api/shows/${show.id}/seats`));
      } catch (e) {
        // Seats may have been taken meanwhile: refresh the map so the user sees the truth.
        setSeatMap(await api<SeatMap>(`/api/shows/${show.id}/seats`));
        setPicked([]);
        throw e;
      }
    });

  const lookup = () =>
    run(async () => {
      const data = await api<{ booking: Booking }>(`/api/bookings/${encodeURIComponent(lookupId.trim())}`);
      setBooking(data.booking);
    });

  const cancel = () =>
    run(async () => {
      if (!booking) return;
      const data = await api<{ booking: Booking }>(`/api/bookings/${booking.id}/cancel`, { method: 'POST' });
      setBooking(data.booking);
      if (show) setSeatMap(await api<SeatMap>(`/api/shows/${show.id}/seats`));
    });

  return (
    <main>
      <header>
        <h1>🎬 CineBook</h1>
        <select aria-label="City" value={city} onChange={(e) => chooseCity(e.target.value)}>
          <option value="">All cities</option>
          {cities.map((c) => <option key={c}>{c}</option>)}
        </select>
      </header>

      {error && <p role="alert" className="error">{error}</p>}

      <section>
        <h2>Now showing</h2>
        {movies.length === 0 && !busy && <p className="muted">No movies playing here yet.</p>}
        <div className="grid">
          {movies.map((m) => (
            <button key={m.id} className={`card ${movie?.id === m.id ? 'on' : ''}`} onClick={() => chooseMovie(m)}>
              <strong>{m.title}</strong>
              <span>{m.language} · {m.genre}</span>
              <span className="muted">{m.durationMin} min</span>
            </button>
          ))}
        </div>
      </section>

      {movie && (
        <section>
          <h2>Showtimes: {movie.title}</h2>
          {shows.length === 0 && <p className="muted">No shows in this city.</p>}
          <div className="grid">
            {shows.map((s) => (
              <button key={s.id} className={`card ${show?.id === s.id ? 'on' : ''}`} onClick={() => loadSeats(s)}>
                <strong>{when(s.startsAt)}</strong>
                <span>{s.theatreName}, {s.city}</span>
                <span className="muted">{s.seatsLeft} seats left</span>
              </button>
            ))}
          </div>
        </section>
      )}

      {seatMap && show && (
        <section>
          <h2>Choose seats</h2>
          <div className="screen">SCREEN</div>
          {seatMap.rows.map((r) => (
            <div className="row" key={r.row}>
              <span className="rowlabel">{r.row}</span>
              {r.seats.map((s) => (
                <button
                  key={s.id}
                  aria-label={`Seat ${s.id} ${s.tier} ${rupees(s.price)}${s.booked ? ' booked' : ''}`}
                  aria-pressed={picked.includes(s.id)}
                  disabled={s.booked}
                  className={`seat ${s.tier.toLowerCase()} ${picked.includes(s.id) ? 'picked' : ''}`}
                  onClick={() => toggle(s)}
                >
                  {s.id.slice(1)}
                </button>
              ))}
            </div>
          ))}
          <p className="muted">Premium (rows A-B) ₹300 · Standard (C-F) ₹200 · max {MAX_SEATS} seats</p>

          {picked.length > 0 && (
            <form className="checkout" onSubmit={(e) => { e.preventDefault(); confirm(); }}>
              <p>
                Seats <strong>{picked.join(', ')}</strong>: {rupees(subtotal)} + fee {rupees(fee)} = <strong>{rupees(subtotal + fee)}</strong>
              </p>
              <input placeholder="Full name" value={name} onChange={(e) => setName(e.target.value)} required />
              <input placeholder="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
              <button className="primary" disabled={busy}>Confirm booking</button>
            </form>
          )}
        </section>
      )}

      <section>
        <h2>Find or cancel a booking</h2>
        <form className="inline" onSubmit={(e) => { e.preventDefault(); lookup(); }}>
          <input placeholder="Booking ID, e.g. BK0001" value={lookupId} onChange={(e) => setLookupId(e.target.value)} required />
          <button disabled={busy}>Find</button>
        </form>
        {booking && (
          <div className={`ticket ${booking.status.toLowerCase()}`}>
            <h3>{booking.status === 'CONFIRMED' ? '✅ Booking confirmed' : '❌ Booking cancelled'}</h3>
            <p>ID <strong>{booking.id}</strong> · {booking.name}</p>
            <p>Seats: {booking.seats.join(', ')}</p>
            <p>Tickets {rupees(booking.subtotal)} + fee {rupees(booking.fee)} = <strong>{rupees(booking.total)}</strong></p>
            {booking.status === 'CANCELLED' && <p>Refund: {rupees(booking.refund)} (fee is non-refundable)</p>}
            {booking.status === 'CONFIRMED' && <button onClick={cancel} disabled={busy}>Cancel booking</button>}
          </div>
        )}
      </section>
    </main>
  );
}
