import { getWorkProjects } from '@/lib/work/queries';

export const dynamic = 'force-dynamic';

// GET /api/work            -> all published projects with cover + counts
// GET /api/work?category=FMCG
export async function GET(request) {
  const category = request.nextUrl.searchParams.get('category') || undefined;
  try {
    const projects = await getWorkProjects({ category });
    return Response.json(
      { projects },
      { headers: { 'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=600' } },
    );
  } catch (err) {
    console.error('[api/work]', err);
    return Response.json({ error: 'Work data is unavailable' }, { status: 503 });
  }
}
