#!/usr/bin/env node
// Media pipeline CLI. Runs anywhere ffmpeg is installed (your machine, a VPS,
// a Docker container) — NOT on Vercel. Next.js only reads the results.
//
//   node scripts/media/cli.mjs migrate              create/upgrade tables
//   node scripts/media/cli.mjs import [dir]         register files from the work folder
//   node scripts/media/cli.mjs process [-c 2]       compress + upload everything pending
//   node scripts/media/cli.mjs sync [dir] [-c 2]    import + process
//   node scripts/media/cli.mjs status               queue summary
//   node scripts/media/cli.mjs retry                put failed items back in the queue
//   node scripts/media/cli.mjs push [dir] [-c 8]    upload an already-processed folder (default public/_cdn)
//                                                   to the S3 bucket; skips files already there
import { readFile, readdir, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import postgres from 'postgres';
import { importFolder } from './importer.mjs';
import { processQueue } from './processor.mjs';
import { createStorage } from './storage.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const [cmd = 'help', ...args] = process.argv.slice(2);

const flag = (names, fallback) => {
  const i = args.findIndex((a) => names.includes(a));
  return i >= 0 ? args.splice(i, 2)[1] : fallback;
};
const concurrency = Number(flag(['-c', '--concurrency'], process.env.MEDIA_CONCURRENCY || 2));
const sourceDir = path.resolve(ROOT, args[0] || process.env.MEDIA_SOURCE_DIR || 'public/our-work-complete');

if (!process.env.DATABASE_URL) {
  console.error('DATABASE_URL is not set. Put it in .env.local (see .env.example).');
  process.exit(1);
}
const sql = postgres(process.env.DATABASE_URL, { max: concurrency + 1, prepare: false, onnotice: () => {} });

async function revalidate() {
  const site = process.env.SITE_URL;
  const secret = process.env.REVALIDATE_SECRET;
  if (!site || !secret) return;
  try {
    const res = await fetch(`${site.replace(/\/$/, '')}/api/revalidate`, {
      method: 'POST',
      headers: { authorization: `Bearer ${secret}` },
    });
    console.log(`revalidate ${site}: ${res.status}`);
  } catch (err) {
    console.warn(`revalidate ${site} failed: ${err.message}`);
  }
}

async function status() {
  const rows = await sql`
    select kind, status, count(*)::int as n,
      coalesce(sum(source_bytes), 0)::bigint as src, coalesce(sum(output_bytes), 0)::bigint as out
    from work_media group by 1, 2 order by 1, 2
  `;
  const mb = (n) => (Number(n) / 1048576).toFixed(1).padStart(8) + ' MB';
  console.log('kind      status      count    original     output');
  for (const r of rows) console.log(`${r.kind.padEnd(9)} ${r.status.padEnd(10)} ${String(r.n).padStart(5)}  ${mb(r.src)} ${r.status === 'ready' ? mb(r.out) : ''}`);
  const failed = await sql`select id, source_key, error from work_media where status = 'failed' order by id limit 20`;
  for (const f of failed) console.log(`  failed #${f.id} ${f.source_key}: ${f.error?.split('\n')[0]}`);
}

async function main() {
  switch (cmd) {
    case 'migrate': {
      await sql.unsafe(await readFile(path.join(ROOT, 'db/schema.sql'), 'utf8'));
      console.log('schema up to date');
      break;
    }
    case 'import': {
      console.log(`importing from ${sourceDir}`);
      console.log(await importFolder(sql, sourceDir));
      break;
    }
    case 'process':
    case 'sync': {
      if (cmd === 'sync') console.log(await importFolder(sql, sourceDir));
      const storage = await createStorage();
      console.log(`processing with ${concurrency} worker(s) -> ${storage.name}`);
      const totals = await processQueue(sql, { storage, sourceDir, concurrency, log: console.log });
      console.log(totals);
      if (totals.ok) await revalidate();
      break;
    }
    case 'status':
      await status();
      break;
    case 'push': {
      // Same keys as the local CDN folder, so the DB needs no changes.
      process.env.STORAGE_DRIVER = 's3';
      const storage = await createStorage();
      const dir = path.resolve(ROOT, args[0] || 'public/_cdn');
      const files = (await readdir(dir, { recursive: true, withFileTypes: true }))
        .filter((e) => e.isFile())
        .map((e) => path.join(e.parentPath ?? e.path, e.name));
      console.log(`pushing ${files.length} files from ${dir} -> ${storage.name}`);
      let up = 0, skip = 0, bytes = 0, i = 0;
      const failed = [];
      // One file failing (e.g. a timeout on a big video) must not stop the rest; retry it a few times.
      const pushOne = async (file, key, size) => {
        for (let attempt = 1; ; attempt++) {
          try {
            if ((await storage.size(key)) === size) return false;
            await storage.put(key, file);
            return true;
          } catch (err) {
            if (attempt >= 3) throw err;
            await new Promise((r) => setTimeout(r, 2000 * attempt));
          }
        }
      };
      const worker = async () => {
        while (i < files.length) {
          const file = files[i++];
          const key = path.relative(dir, file).split(path.sep).join('/');
          const { size } = await stat(file);
          try {
            if (!(await pushOne(file, key, size))) {
              skip++;
              continue;
            }
          } catch (err) {
            failed.push(key);
            console.error(`  FAIL ${key}: ${err.name || ''} ${err.message}`);
            continue;
          }
          up++;
          bytes += size;
          if (up % 25 === 0) console.log(`  ${up} uploaded (${(bytes / 1048576).toFixed(0)} MB)…`);
        }
      };
      await Promise.all(Array.from({ length: Math.max(concurrency, 6) }, worker));
      console.log({ uploaded: up, skipped: skip, failed: failed.length, mb: +(bytes / 1048576).toFixed(1) });
      if (failed.length) {
        console.error('Some files did not upload; run `npm run media:push` again.');
        process.exitCode = 1;
      }
      break;
    }
    case 'retry': {
      const r = await sql`update work_media set status = 'pending', attempts = 0, error = null where status = 'failed'`;
      console.log(`${r.count} item(s) re-queued`);
      break;
    }
    default:
      console.log(await readFile(fileURLToPath(import.meta.url), 'utf8').then((s) => s.split('\n').slice(1, 13).join('\n')));
  }
}

main()
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(() => sql.end({ timeout: 5 }));
