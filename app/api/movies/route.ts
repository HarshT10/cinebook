import { respond } from '@/lib/api';
import { getService } from '@/lib/store';

export const dynamic = 'force-dynamic';

export function GET(req: Request) {
  const city = new URL(req.url).searchParams.get('city') || undefined;
  return respond(() => ({ movies: getService().listMovies(city), cities: getService().listCities() }));
}
