import { adminRoute, idOf, notFound, readJson } from '@/lib/admin/api';
import { deleteMedia, updateMedia } from '@/lib/admin/works';

export const runtime = 'nodejs';

// PATCH  /api/admin/media/:id { alt, title, collection, published }
// DELETE /api/admin/media/:id -> removes the row and its files
export const PATCH = adminRoute(async (request, { id }) => {
  if ((await updateMedia(idOf(id), await readJson(request))) == null) return notFound();
});
export const DELETE = adminRoute(async (_, { id }) => {
  if ((await deleteMedia(idOf(id))) == null) return notFound();
});
