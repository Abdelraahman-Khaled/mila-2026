import { adminRoute, idOf, notFound } from '@/lib/admin/api';
import { retryMedia } from '@/lib/admin/works';

export const runtime = 'nodejs';

// POST /api/admin/media/:id/retry -> back in the worker's queue
export const POST = adminRoute(
  async (_, { id }) => {
    if (!(await retryMedia(idOf(id)))) return notFound();
  },
  { mutates: false },
);
