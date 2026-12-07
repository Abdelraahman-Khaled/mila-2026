import { mkdtemp, rm, copyFile, stat } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { processImage, processVideo } from './ffmpeg.mjs';
import { originalsRoot, safeJoin } from './storage.mjs';

const MAX_ATTEMPTS = 3;
const STALE_MINUTES = 60; // a "processing" row older than this is assumed crashed

// Claims one pending row atomically, so several workers can run side by side.
async function claim(sql) {
  const [row] = await sql`
    update work_media set status = 'processing', attempts = attempts + 1, locked_at = now(), updated_at = now()
    where id = (
      select id from work_media
      where status = 'pending'
         or (status = 'processing' and locked_at < now() - make_interval(mins => ${STALE_MINUTES}))
      order by (kind = 'video'), id
      for update skip locked
      limit 1
    )
    returning *, (select slug from work_projects p where p.id = work_media.project_id) as project_slug
  `;
  return row || null;
}

// local:<path>  -> a file in the bulk-import folder (MEDIA_SOURCE_DIR)
// upload:<path> -> a file uploaded from the dashboard (ORIGINALS_DIR)
function resolveSource(row, { sourceDir }) {
  const [scheme, ...rest] = row.source_key.split(':');
  const ref = rest.join(':');
  const root = scheme === 'local' ? sourceDir : scheme === 'upload' ? originalsRoot() : null;
  if (!root) throw new Error(`Unknown source scheme in "${row.source_key}"`);
  const file = safeJoin(root, ref);
  if (!file) throw new Error(`Bad source path in "${row.source_key}"`);
  return file;
}

async function processRow(sql, row, ctx) {
  const tmp = await mkdtemp(path.join(os.tmpdir(), 'mila-media-'));
  const started = Date.now();
  try {
    const input = resolveSource(row, ctx);
    let result;
    if (row.kind === 'image') result = await processImage(input, tmp);
    else if (row.kind === 'video') result = await processVideo(input, tmp);
    else {
      const file = path.join(tmp, 'file.pdf');
      await copyFile(input, file);
      result = { outputs: [{ file, role: 'file', format: 'pdf', bytes: (await stat(file)).size }] };
    }

    // Content-addressed keys: a changed file gets new URLs, so the CDN can
    // cache everything forever (immutable) without stale-cache problems.
    const prefix = `work/${row.project_slug}/${row.source_hash.slice(0, 16)}`;
    const variants = [];
    for (const o of result.outputs) {
      const key = `${prefix}/${path.basename(o.file)}`;
      await ctx.storage.put(key, o.file);
      const { file, ...meta } = o;
      variants.push({ ...meta, key });
    }
    const outputBytes = variants.reduce((n, v) => n + v.bytes, 0);

    await sql`
      update work_media set
        status = 'ready', error = null, locked_at = null, updated_at = now(),
        width = ${result.width ?? null}, height = ${result.height ?? null},
        duration = ${result.duration ?? null}, blur = ${result.blur ?? null},
        variants = ${sql.json(variants)}, output_bytes = ${outputBytes}
      where id = ${row.id}
    `;

    const mb = (n) => (n / 1048576).toFixed(1) + 'MB';
    ctx.log(
      `  ok   #${row.id} ${row.kind.padEnd(8)} ${row.source_key.replace(/^\w+:/, '')}  ` +
        `${mb(Number(row.source_bytes || 0))} -> ${variants.length} files ${mb(outputBytes)}  ${((Date.now() - started) / 1000).toFixed(1)}s`,
    );
    return true;
  } catch (err) {
    const failed = row.attempts >= MAX_ATTEMPTS;
    await sql`
      update work_media set status = ${failed ? 'failed' : 'pending'}, error = ${String(err.message).slice(0, 2000)},
        locked_at = null, updated_at = now()
      where id = ${row.id}
    `;
    ctx.log(`  FAIL #${row.id} ${row.source_key} (attempt ${row.attempts}/${MAX_ATTEMPTS}): ${err.message.split('\n')[0]}`);
    return false;
  } finally {
    await rm(tmp, { recursive: true, force: true });
  }
}

/** Drains the queue with `concurrency` parallel workers. */
export async function processQueue(sql, ctx) {
  const totals = { ok: 0, failed: 0 };
  const worker = async () => {
    for (let row; (row = await claim(sql)); ) {
      (await processRow(sql, row, ctx)) ? totals.ok++ : totals.failed++;
    }
  };
  await Promise.all(Array.from({ length: ctx.concurrency || 2 }, worker));
  return totals;
}
