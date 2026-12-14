import { respond, type Ctx } from '@/lib/api';
import { getService } from '@/lib/store';

export async function DELETE(_req: Request, { params }: Ctx) {
  const { id } = await params;
  return respond(() => {
    getService().releaseHold(id);
    return { released: true };
  });
}
