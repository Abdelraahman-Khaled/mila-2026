import { adminRoute, readJson } from '@/lib/admin/api';
import { createProject, listProjects, reorderProjects } from '@/lib/admin/works';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

// GET  /api/admin/projects            -> { projects }
// POST /api/admin/projects  {fields}  -> { id }
// PUT  /api/admin/projects  { order } -> saves the display order (ids)
export const GET = adminRoute(async () => ({ projects: await listProjects() }), { mutates: false });
export const POST = adminRoute(async (request) => ({ id: await createProject(await readJson(request)) }));
export const PUT = adminRoute(async (request) => {
  await reorderProjects((await readJson(request)).order);
});
