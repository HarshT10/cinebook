'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { Sparkles } from 'lucide-react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { HOLD_MS, MAX_SEATS_PER_BOOKING } from '@/lib/booking';
import {
  api, ApiError, postJson,
  type Booking, type Hold, type Movie, type SeatMap as SeatMapData, type SeatView, type ShowDetails, type ShowItem,
} from '@/lib/client';
import { dayLabel, timeLabel } from '@/lib/format';
import { BookingBar } from './booking/BookingBar';
import { CheckoutDialog } from './booking/CheckoutDialog';
import { Header } from './booking/Header';
import { ManageBookingDialog } from './booking/ManageBookingDialog';
import { MovieGrid } from './booking/MovieGrid';
import { MoviePoster } from './booking/MoviePoster';
import { SeatMap } from './booking/SeatMap';
import { ShowPicker } from './booking/ShowPicker';
import { Stepper } from './booking/Stepper';
import { SuccessDialog } from './booking/SuccessDialog';

const errorMessage = (e: unknown) => (e instanceof Error ? e.message : 'Something went wrong');

function Section({ id, step, title, children, sectionRef }: {
  id: string; step: number; title: React.ReactNode; children: React.ReactNode; sectionRef?: React.Ref<HTMLElement>;
}) {
  return (
    <section id={id} ref={sectionRef} className="scroll-mt-24 animate-in fade-in slide-in-from-bottom-8 duration-700">
      <h2 className="mb-4 flex items-center gap-3 text-xl font-semibold tracking-tight">
        <span className="grid size-7 place-items-center rounded-full bg-primary/15 text-sm text-primary">{step}</span>
        {title}
      </h2>
      {children}
    </section>
  );
}

export default function CineBook() {
  const [cities, setCities] = useState<string[]>([]);
  const [city, setCity] = useState('');
  const [movies, setMovies] = useState<Movie[]>([]);
  const [loadingMovies, setLoadingMovies] = useState(true);
  const [movie, setMovie] = useState<Movie | null>(null);
  const [shows, setShows] = useState<ShowItem[] | null>(null);
  const [show, setShow] = useState<ShowItem | null>(null);
  const [seatMap, setSeatMap] = useState<SeatMapData | null>(null);
  const [picked, setPicked] = useState<string[]>([]);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  // The active seat hold while checking out, with a local deadline for the countdown.
  const [hold, setHold] = useState<(Hold & { deadline: number }) | null>(null);
  const [success, setSuccess] = useState<{ booking: Booking; show: ShowDetails } | null>(null);
  const [manageOpen, setManageOpen] = useState(false);
  const [lastBookingId, setLastBookingId] = useState('');

  const showsRef = useRef<HTMLElement>(null);
  const seatsRef = useRef<HTMLElement>(null);

  const loadMovies = useCallback(async (c: string) => {
    setLoadingMovies(true);
    try {
      const data = await api<{ movies: Movie[]; cities: string[] }>(`/api/movies${c ? `?city=${encodeURIComponent(c)}` : ''}`);
      setMovies(data.movies);
      setCities(data.cities);
    } catch (e) {
      toast.error(errorMessage(e));
    } finally {
      setLoadingMovies(false);
    }
  }, []);

  useEffect(() => {
    loadMovies('');
  }, [loadMovies]);

  const resetFrom = (level: 'movie' | 'show') => {
    if (level === 'movie') {
      setMovie(null);
      setShows(null);
    }
    setShow(null);
    setSeatMap(null);
    setPicked([]);
  };

  const chooseCity = (c: string) => {
    setCity(c);
    resetFrom('movie');
    loadMovies(c);
  };

  const loadShows = useCallback(async (m: Movie, c: string) => {
    const data = await api<{ shows: ShowItem[] }>(`/api/movies/${m.id}/shows${c ? `?city=${encodeURIComponent(c)}` : ''}`);
    setShows(data.shows);
  }, []);

  const chooseMovie = async (m: Movie) => {
    resetFrom('movie');
    setMovie(m);
    try {
      await loadShows(m, city);
    } catch (e) {
      toast.error(errorMessage(e));
    }
  };

  const refreshSeats = useCallback(async (showId: string) => {
    const map = await api<SeatMapData>(`/api/shows/${showId}/seats`);
    setSeatMap(map);
    return map;
  }, []);

  const chooseShow = async (s: ShowItem) => {
    setShow(s);
    setPicked([]);
    setSeatMap(null);
    try {
      await refreshSeats(s.id);
    } catch (e) {
      toast.error(errorMessage(e));
    }
  };

  // Smoothly bring each new step into view.
  useEffect(() => {
    if (movie) showsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [movie]);
  useEffect(() => {
    if (show) seatsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [show]);

  const toggleSeat = (seat: SeatView) => {
    if (seat.booked || seat.held) return;
    setPicked((p) => {
      if (p.includes(seat.id)) return p.filter((x) => x !== seat.id);
      if (p.length >= MAX_SEATS_PER_BOOKING) {
        toast.info(`You can pick up to ${MAX_SEATS_PER_BOOKING} seats per booking`);
        return p;
      }
      return [...p, seat.id];
    });
  };

  const allSeats = seatMap?.rows.flatMap((r) => r.seats) ?? [];
  const subtotal = picked.reduce((sum, id) => sum + (allSeats.find((s) => s.id === id)?.price ?? 0), 0);

  // Drop picked seats that are no longer free and tell the user why.
  const recoverFromLostSeats = async (showId: string, message: string) => {
    setCheckoutOpen(false);
    setHold(null);
    const map = await refreshSeats(showId).catch(() => null);
    if (map) {
      const gone = new Set(map.rows.flatMap((r) => r.seats).filter((s) => s.booked || s.held).map((s) => s.id));
      setPicked((p) => p.filter((id) => !gone.has(id)));
    }
    toast.error(message, { description: 'We refreshed the seat map. Please check your seats.' });
  };

  const releaseHold = (holdId: string, keepalive = false) =>
    fetch(`/api/holds/${holdId}`, { method: 'DELETE', keepalive }).catch(() => undefined);

  // "Pay" reserves the seats for HOLD_MS so nobody can take them during checkout.
  const proceed = async () => {
    if (!show) return;
    setBusy(true);
    try {
      const { hold: h } = await postJson<{ hold: Hold }>('/api/holds', { showId: show.id, seats: picked });
      // Count down on the local clock from when the hold arrived, 1s early so we never outlive the server's hold.
      setHold({ ...h, deadline: Date.now() + HOLD_MS - 1000 });
      setCheckoutOpen(true);
    } catch (e) {
      if (e instanceof ApiError && e.code === 'CONFLICT') await recoverFromLostSeats(show.id, e.message);
      else toast.error(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  // User closed checkout without booking: give the seats back straight away.
  const closeCheckout = (open: boolean) => {
    if (open) return;
    setCheckoutOpen(false);
    if (hold) releaseHold(hold.id).then(() => show && refreshSeats(show.id).catch(() => undefined));
    setHold(null);
  };

  const onHoldExpired = useCallback(() => {
    setCheckoutOpen(false);
    setHold(null);
    toast.warning('Your 5-minute seat hold ran out', { description: 'The seats were released. Pick them again to continue.' });
    if (show) refreshSeats(show.id).catch(() => undefined);
  }, [show, refreshSeats]);

  // If the tab is closed mid-checkout, release the hold instead of blocking seats for 5 minutes.
  useEffect(() => {
    if (!hold) return;
    const onLeave = () => releaseHold(hold.id, true);
    window.addEventListener('pagehide', onLeave);
    return () => window.removeEventListener('pagehide', onLeave);
  }, [hold]);

  const confirm = async (guest: { name: string; email: string }) => {
    if (!show || !movie || !hold) return;
    setBusy(true);
    try {
      const { booking } = await postJson<{ booking: Booking }>('/api/bookings', {
        showId: show.id, seats: hold.seats, holdId: hold.id, ...guest,
      });
      setCheckoutOpen(false);
      setHold(null);
      setPicked([]);
      setLastBookingId(booking.id);
      setSuccess({
        booking,
        show: { showId: show.id, movieTitle: movie.title, theatreName: show.theatreName, city: show.city, startsAt: show.startsAt },
      });
      await Promise.all([refreshSeats(show.id), loadShows(movie, city)]);
    } catch (e) {
      if (e instanceof ApiError && (e.code === 'EXPIRED' || e.code === 'CONFLICT')) await recoverFromLostSeats(show.id, e.message);
      else toast.error(errorMessage(e)); // e.g. a bad email: keep the dialog (and the hold) open to fix it
    } finally {
      setBusy(false);
    }
  };

  const step = !movie ? 0 : !show ? 1 : checkoutOpen ? 3 : 2;

  return (
    <>
      <Header cities={cities} city={city} onCityChange={chooseCity} onOpenBookings={() => setManageOpen(true)} />

      {/* Hero with slowly drifting glow */}
      <div className="relative overflow-hidden border-b border-border/60">
        <div className="pointer-events-none absolute -top-24 -left-24 size-96 animate-float-slow rounded-full bg-primary/25 blur-3xl" />
        <div className="pointer-events-none absolute -right-24 -bottom-32 size-96 animate-float-slow rounded-full bg-orange-500/15 blur-3xl [animation-delay:-4s]" />
        <div className="relative mx-auto max-w-6xl px-4 py-12 sm:py-16">
          <Badge variant="outline" className="mb-4 animate-in gap-1.5 border-primary/40 fade-in slide-in-from-top-2 duration-700">
            <Sparkles className="size-3 text-primary" /> Pick your seat, skip the queue
          </Badge>
          <h1 className="max-w-2xl animate-in text-4xl font-bold tracking-tight fade-in slide-in-from-bottom-4 duration-700 sm:text-5xl">
            Movies in <span className="bg-gradient-to-r from-primary to-orange-400 bg-clip-text text-transparent">{city || 'your city'}</span>,
            booked in seconds.
          </h1>
          <p className="mt-4 max-w-xl animate-in text-muted-foreground fade-in delay-150 duration-700 [animation-fill-mode:both]">
            Choose a movie, grab the exact seats you want, and get your ticket instantly. Free cancellation up to 2 hours before showtime.
          </p>
          <div className="mt-8 max-w-xl">
            <Stepper current={step} />
          </div>
        </div>
      </div>

      <main className="mx-auto max-w-6xl space-y-14 px-4 py-10 pb-36">
        <Section id="movies" step={1} title="Now showing">
          <MovieGrid movies={movies} selectedId={movie?.id} loading={loadingMovies} onSelect={chooseMovie} />
        </Section>

        {movie && (
          <Section id="shows" step={2} sectionRef={showsRef} title={<>Showtimes <span className="text-muted-foreground">· {movie.title}</span></>}>
            <div className="grid gap-6 md:grid-cols-[180px_1fr]">
              <MoviePoster title={movie.title} genre={movie.genre} className="hidden aspect-[2/3] w-full shadow-xl md:block" />
              {shows ? (
                <ShowPicker key={movie.id + city} shows={shows} selectedId={show?.id} onSelect={chooseShow} />
              ) : (
                <div className="space-y-3"><Skeleton className="h-8 w-48" /><Skeleton className="h-24 w-full" /></div>
              )}
            </div>
          </Section>
        )}

        {movie && show && (
          <Section
            id="seats"
            step={3}
            sectionRef={seatsRef}
            title={<>Pick your seats <span className="text-muted-foreground">· {dayLabel(show.startsAt)}, {timeLabel(show.startsAt)}, {show.theatreName}</span></>}
          >
            <div className="rounded-2xl border bg-card/50 p-4 sm:p-8">
              {seatMap ? (
                <SeatMap map={seatMap} picked={picked} onToggle={toggleSeat} />
              ) : (
                <div className="space-y-2">{Array.from({ length: 6 }, (_, i) => <Skeleton key={i} className="mx-auto h-9 w-full max-w-md" />)}</div>
              )}
            </div>
          </Section>
        )}
      </main>

      <BookingBar seats={picked} subtotal={subtotal} onClear={() => setPicked([])} onProceed={proceed} busy={busy} />

      {movie && show && (
        <CheckoutDialog
          open={checkoutOpen}
          onOpenChange={closeCheckout}
          deadline={hold?.deadline ?? null}
          onExpire={onHoldExpired}
          movieTitle={movie.title}
          show={show}
          seats={picked}
          subtotal={subtotal}
          busy={busy}
          onConfirm={confirm}
        />
      )}
      <SuccessDialog booking={success?.booking ?? null} show={success?.show ?? null} onClose={() => setSuccess(null)} />
      <ManageBookingDialog
        open={manageOpen}
        onOpenChange={setManageOpen}
        initialId={lastBookingId}
        onChanged={() => {
          if (show) refreshSeats(show.id).catch(() => undefined);
          if (movie) loadShows(movie, city).catch(() => undefined);
        }}
      />
    </>
  );
}
