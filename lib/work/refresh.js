import 'server-only';
import { revalidatePath, revalidateTag } from 'next/cache';
import { WORK_TAG } from './queries';

/**
 * Makes work changes visible on the next visit.
 * - The tag expires the cached DB queries right away (no stale copy is served).
 * - The layout path also refreshes pages prerendered at build time, when the
 *   Docker build had no database and rendered them without DB projects.
 * Route handlers only: the actual re-render happens when each page is next visited.
 */
export function refreshWork() {
  revalidateTag(WORK_TAG, { expire: 0 });
  revalidatePath('/[lang]', 'layout');
}
