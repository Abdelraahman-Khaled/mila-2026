import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { Readable } from 'node:stream';
import { contentType, mediaRoot, safeJoin } from '@/scripts/media/storage.mjs';

// GET /media/<key>: processed work media from the media volume (LOCAL_STORAGE_DIR).
// Keys are content-addressed (work/<slug>/<hash16>/<file>), so every response is immutable.
// Range requests are supported so browsers can seek in videos.
export const dynamic = 'force-dynamic';

const CACHE = 'public, max-age=31536000, immutable';

export async function GET(request, { params }) {
  return serve(request, (await params).key, false);
}

export async function HEAD(request, { params }) {
  return serve(request, (await params).key, true);
}

async function serve(request, parts, headOnly) {
  const file = safeJoin(mediaRoot(), (parts || []).join('/'));
  if (!file) return new Response('Not found', { status: 404 });

  let info;
  try {
    info = await stat(file);
  } catch {
    return new Response('Not found', { status: 404 });
  }
  if (!info.isFile()) return new Response('Not found', { status: 404 });

  const size = info.size;
  const etag = `"${size.toString(16)}-${Math.floor(info.mtimeMs).toString(16)}"`;
  const headers = {
    'Content-Type': contentType(file),
    'Cache-Control': CACHE,
    'Accept-Ranges': 'bytes',
    'Last-Modified': info.mtime.toUTCString(),
    ETag: etag,
  };

  if (request.headers.get('if-none-match') === etag) return new Response(null, { status: 304, headers });

  let start = 0;
  let end = size - 1;
  let status = 200;
  const range = request.headers.get('range');
  if (range) {
    const m = /^bytes=(\d*)-(\d*)$/.exec(range.trim());
    if (m && (m[1] || m[2])) {
      if (m[1]) {
        start = Number(m[1]);
        if (m[2]) end = Math.min(Number(m[2]), size - 1);
      } else {
        start = Math.max(0, size - Number(m[2])); // suffix range: last N bytes
      }
    }
    if (!m || start > end || start >= size) {
      return new Response(null, { status: 416, headers: { ...headers, 'Content-Range': `bytes */${size}` } });
    }
    status = 206;
    headers['Content-Range'] = `bytes ${start}-${end}/${size}`;
  }
  headers['Content-Length'] = String(end - start + 1);

  if (headOnly || size === 0) return new Response(null, { status, headers });
  const body = Readable.toWeb(createReadStream(file, { start, end }));
  return new Response(body, { status, headers });
}
