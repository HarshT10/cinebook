import { respond, type Ctx } from '@/lib/api';
import { getService } from '@/lib/store';

export const dynamic = 'force-dynamic';

export async function GET(req: Request, { params }: Ctx) {
  const { id } = await params;
  const city = new URL(req.url).searchParams.get('city') || undefined;
  return respond(() => ({ shows: getService().listShows(id, city) }));
}
