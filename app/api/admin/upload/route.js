import { createHash } from 'node:crypto';
import { createReadStream } from 'node:fs';
import { appendFile, mkdir, rename, rm, stat } from 'node:fs/promises';
import path from 'node:path';
import { adminRoute, idOf } from '@/lib/admin/api';
import { addUpload, findDuplicate, InputError } from '@/lib/admin/works';
import { privateJson } from '@/lib/security/requests.mjs';
import { originalsRoot } from '@/scripts/media/storage.mjs';

export const runtime = 'nodejs';

// POST /api/admin/upload?project=<id>&upload=<32 hex>&name=<file>&offset=<n>&total=<n>[&collection=<c>]
// Body: one raw chunk (application/octet-stream, up to 8 MB). Chunks keep each request
// under the web server's body-size limit. The client sends them in order; if `offset`
// doesn't match what's already on disk, the reply says where to resume ({ offset }).
// When the last chunk lands, the file is hashed, moved under ORIGINALS_DIR/<project>/
// and queued for the worker.

const CHUNK_MAX = 9 * 1024 * 1024;
const FILE_MAX = 4 * 1024 * 1024 * 1024; // 4 GB
const KINDS = {
  image: ['jpg', 'jpeg', 'png', 'webp', 'tif', 'tiff', 'bmp', 'avif', 'heic'],
  video: ['mp4', 'mov', 'm4v', 'webm', 'mkv', 'avi'],
  document: ['pdf'],
};
const kindOf = (ext) => Object.keys(KINDS).find((k) => KINDS[k].includes(ext));

const sha256 = (file) =>
  new Promise((resolve, reject) => {
    const h = createHash('sha256');
    createReadStream(file)
      .on('data', (d) => h.update(d))
      .on('end', () => resolve(h.digest('hex')))
      .on('error', reject);
  });

const sizeOf = (file) => stat(file).then((s) => s.size, () => 0);

export const POST = adminRoute(async (request) => {
  const q = request.nextUrl.searchParams;
  const projectId = idOf(q.get('project'));
  const upload = q.get('upload') || '';
  const name = (q.get('name') || '').normalize('NFC');
  const offset = Number(q.get('offset'));
  const total = Number(q.get('total'));
  const collection = (q.get('collection') || '').trim().toLowerCase().replace(/[^a-z0-9/-]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 80);

  if (!/^[a-f0-9]{32}$/.test(upload)) throw new InputError('Bad upload id');
  if (!Number.isSafeInteger(offset) || offset < 0 || !Number.isSafeInteger(total) || total <= 0 || total > FILE_MAX) {
    throw new InputError('Bad file size (max 4 GB)');
  }
  const ext = path.extname(name).slice(1).toLowerCase();
  const kind = kindOf(ext);
  if (!kind) throw new InputError(`File type .${ext || '?'} is not supported`);
  if (Number(request.headers.get('content-length')) > CHUNK_MAX) throw new InputError('Chunk too large');

  const chunk = Buffer.from(await request.arrayBuffer());
  if (chunk.length > CHUNK_MAX) throw new InputError('Chunk too large');

  const tmpDir = path.join(originalsRoot(), '.tmp');
  await mkdir(tmpDir, { recursive: true });
  const part = path.join(tmpDir, `${upload}.part`);

  const have = await sizeOf(part);
  if (have !== offset) return privateJson({ offset: have }, 409);
  if (offset + chunk.length > total) {
    await rm(part, { force: true });
    throw new InputError('More data than the declared size');
  }
  await appendFile(part, chunk);
  const now = offset + chunk.length;
  if (now < total) return { offset: now };

  // Last chunk: hash, move into place, queue.
  const hash = await sha256(part);
  const duplicate = await findDuplicate(projectId, hash);
  if (duplicate) {
    await rm(part, { force: true });
    return { done: true, duplicate };
  }
  const safeName = path.basename(name, path.extname(name)).replace(/[^\p{L}\p{N}._-]+/gu, '-').replace(/^-+|-+$/g, '').slice(0, 60) || 'file';
  const rel = `${projectId}/${hash.slice(0, 16)}-${safeName}.${ext}`;
  const dest = path.join(originalsRoot(), ...rel.split('/'));
  await mkdir(path.dirname(dest), { recursive: true });
  await rename(part, dest);

  return { done: true, ...(await addUpload(projectId, { rel, hash, bytes: total, kind, collection })) };
  // No page refresh here: new media is still pending; the worker refreshes when it's ready.
}, { mutates: false });
