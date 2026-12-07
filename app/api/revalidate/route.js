import { timingSafeEqual } from 'node:crypto';
import { WORK_TAG } from '@/lib/work/queries';
import { refreshWork } from '@/lib/work/refresh';

// POST /api/revalidate  (Authorization: Bearer <REVALIDATE_SECRET>)
// Called by the media worker on start and after processing.
export async function POST(request) {
  const secret = process.env.REVALIDATE_SECRET;
  const given = (request.headers.get('authorization') || '').replace(/^Bearer\s+/i, '');
  const givenBytes = Buffer.from(given);
  const secretBytes = Buffer.from(secret || '');
  const ok = secret && givenBytes.length === secretBytes.length && timingSafeEqual(givenBytes, secretBytes);
  if (!ok) return Response.json({ error: 'Unauthorized' }, { status: 401 });

  refreshWork();
  return Response.json({ revalidated: true, tag: WORK_TAG });
}
