import 'server-only';
import { boundedJson, privateJson, RequestError } from '@/lib/security/requests.mjs';
import { refreshWork } from '@/lib/work/refresh';
import { guard } from './auth';
import { InputError } from './works';

/**
 * Wraps an admin route handler: same-site + signed-in check, JSON errors,
 * and (for mutations) refreshes the public work pages afterwards.
 */
export function adminRoute(fn, { mutates = true } = {}) {
  return async (request, ctx) => {
    const denied = guard(request);
    if (denied) return denied;
    try {
      const params = ctx?.params ? await ctx.params : {};
      const result = await fn(request, params);
      if (result instanceof Response) return result;
      if (mutates) refreshWork();
      return privateJson(result ?? { ok: true }, 200);
    } catch (err) {
      if (err instanceof InputError) return privateJson({ error: err.message }, 400);
      if (err instanceof RequestError) return privateJson({ error: err.message }, err.status);
      console.error('[admin]', err);
      return privateJson({ error: 'Something went wrong' }, 500);
    }
  };
}

export const readJson = (request) => boundedJson(request, 64 * 1024);

export const idOf = (v) => {
  const n = Number(v);
  if (!Number.isInteger(n) || n <= 0) throw new InputError('Bad id');
  return n;
};

export const notFound = () => privateJson({ error: 'Not found' }, 404);
