import { respond, type Ctx } from '@/lib/api';
import { getService } from '@/lib/store';

export const dynamic = 'force-dynamic';

export async function GET(_req: Request, { params }: Ctx) {
  const { id } = await params;
  return respond(() => ({ booking: getService().getBooking(id) }));
}
