import { adminRoute, idOf, notFound, readJson } from '@/lib/admin/api';
import { deleteProject, getProject, updateProject } from '@/lib/admin/works';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

// GET    /api/admin/projects/:id   -> { project } (with all media, any status)
// PATCH  /api/admin/projects/:id   -> update fields / coverMediaId
// DELETE /api/admin/projects/:id   -> delete the project, its media and files
export const GET = adminRoute(
  async (_, { id }) => {
    const project = await getProject(idOf(id));
    return project ? { project } : notFound();
  },
  { mutates: false },
);
export const PATCH = adminRoute(async (request, { id }) => {
  if (!(await updateProject(idOf(id), await readJson(request)))) return notFound();
});
export const DELETE = adminRoute(async (_, { id }) => {
  if (!(await deleteProject(idOf(id)))) return notFound();
});
