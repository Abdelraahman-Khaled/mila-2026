import { timingSafeEqual } from 'node:crypto';
import { revalidateTag } from 'next/cache';
import { WORK_TAG } from '@/lib/work/queries';

// POST /api/revalidate  (Authorization: Bearer <REVALIDATE_SECRET>)
// Called by the media worker after processing, and later by the dashboard.
export async function POST(request) {
  const secret = process.env.REVALIDATE_SECRET;
  const given = (request.headers.get('authorization') || '').replace(/^Bearer\s+/i, '');
  const givenBytes = Buffer.from(given);
  const secretBytes = Buffer.from(secret || '');
  const ok = secret && givenBytes.length === secretBytes.length && timingSafeEqual(givenBytes, secretBytes);
  if (!ok) return Response.json({ error: 'Unauthorized' }, { status: 401 });

  revalidateTag(WORK_TAG, 'max');
  return Response.json({ revalidated: true, tag: WORK_TAG });
}
