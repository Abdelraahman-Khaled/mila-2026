import { adminRoute, idOf, readJson } from '@/lib/admin/api';
import { reorderMedia } from '@/lib/admin/works';

export const runtime = 'nodejs';

// PUT /api/admin/projects/:id/order { order: [mediaId, ...] } -> saves the media order
export const PUT = adminRoute(async (request, { id }) => {
  await reorderMedia(idOf(id), (await readJson(request)).order);
});
