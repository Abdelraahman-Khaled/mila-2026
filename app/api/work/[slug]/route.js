import { getWorkProject } from '@/lib/work/queries';

export const dynamic = 'force-dynamic';

// GET /api/work/:slug -> project details with media grouped by collection
export async function GET(_request, { params }) {
  const { slug } = await params;
  try {
    const project = await getWorkProject(slug);
    if (!project) return Response.json({ error: 'Not found' }, { status: 404 });
    return Response.json(
      { project },
      { headers: { 'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=600' } },
    );
  } catch (err) {
    console.error('[api/work/:slug]', err);
    return Response.json({ error: 'Work data is unavailable' }, { status: 503 });
  }
}
