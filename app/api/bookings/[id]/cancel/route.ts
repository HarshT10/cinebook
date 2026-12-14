import { respond, type Ctx } from '@/lib/api';
import { getService } from '@/lib/store';

export async function POST(_req: Request, { params }: Ctx) {
  const { id } = await params;
  return respond(() => ({ booking: getService().cancel(id) }));
}
