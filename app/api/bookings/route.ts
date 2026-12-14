import { readJsonObject, respond } from '@/lib/api';
import { BookingError } from '@/lib/errors';
import { getService } from '@/lib/store';

export async function POST(req: Request) {
  return respond(async () => {
    const b = await readJsonObject(req);
    if (!Array.isArray(b.seats)) throw new BookingError('INVALID', 'seats must be an array');
    const booking = getService().book({
      showId: String(b.showId ?? ''),
      seats: b.seats.map(String),
      name: String(b.name ?? ''),
      email: String(b.email ?? ''),
      holdId: b.holdId === undefined ? undefined : String(b.holdId),
    });
    return { booking };
  }, 201);
}
