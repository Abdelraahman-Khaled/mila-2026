export class RequestError extends Error {
  constructor(status, code) { super(code); this.status = status; }
}

export function rejectCrossSite(request) {
  if (request.headers.get('sec-fetch-site') === 'cross-site') return true;
  const origin = request.headers.get('origin');
  if (!origin) return false; // Non-browser clients still pass validation/limits.
  if (origin === 'null') return true;
  try {
    const from = new URL(origin);
    const allowed = [new URL(request.url).origin];
    if (process.env.SITE_URL) allowed.push(new URL(process.env.SITE_URL).origin);
    if (allowed.includes(from.origin)) return false;
    // Behind Docker/a proxy request.url is the internal address (0.0.0.0:3000), so also accept
    // the host the browser actually addressed. A cross-site page can't make Origin match Host.
    const host = (request.headers.get('x-forwarded-host') || request.headers.get('host') || '').split(',')[0].trim().toLowerCase();
    return !host || from.host.toLowerCase() !== host;
  } catch { return true; }
}

export async function boundedJson(request, maxBytes = 32 * 1024) {
  if (!/^application\/json(?:\s*;|$)/i.test(request.headers.get('content-type') || '')) throw new RequestError(415, 'json-required');
  if (Number(request.headers.get('content-length')) > maxBytes) throw new RequestError(413, 'too-large');
  const reader = request.body?.getReader();
  if (!reader) throw new RequestError(400, 'bad-json');
  let bytes = 0;
  const chunks = [];
  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      bytes += value.byteLength;
      if (bytes > maxBytes) { await reader.cancel(); throw new RequestError(413, 'too-large'); }
      chunks.push(value);
    }
  } finally { reader.releaseLock(); }
  try {
    const data = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(Buffer.concat(chunks)));
    if (!data || typeof data !== 'object' || Array.isArray(data)) throw new Error();
    return data;
  } catch { throw new RequestError(400, 'bad-json'); }
}

// Bounded process-local protection. Use the hosting WAF for shared/distributed
// limits too: these counters are not shared across serverless instances.
export function createRateLimiter({ maxEntries = 4096, now = Date.now } = {}) {
  const entries = new Map();
  return (key, limit, windowMs) => {
    const time = now();
    for (const [k, entry] of entries) if (entry.reset <= time) entries.delete(k);
    let entry = entries.get(key);
    if (!entry) {
      if (entries.size >= maxEntries) return { allowed: false, retryAfter: Math.ceil(windowMs / 1000) };
      entry = { count: 0, reset: time + windowMs };
      entries.set(key, entry);
    }
    if (entry.count >= limit) return { allowed: false, retryAfter: Math.max(1, Math.ceil((entry.reset - time) / 1000)) };
    entry.count++;
    return { allowed: true, retryAfter: 0 };
  };
}

export const privateJson = (data, status, extraHeaders = {}) => Response.json(data, {
  status, headers: { 'Cache-Control': 'no-store', ...extraHeaders },
});
