import { cookies } from 'next/headers';
import { getService } from './store';

export const CITY_COOKIE = 'city';

// The chosen city lives in a cookie so server-rendered pages can filter by it.
// Unknown values (old cookie, hand-edited) fall back to "all cities".
export async function getCity(): Promise<string> {
  const value = (await cookies()).get(CITY_COOKIE)?.value ?? '';
  return getService().listCities().includes(value) ? value : '';
}
