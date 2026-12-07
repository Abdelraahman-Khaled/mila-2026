#!/usr/bin/env node
// Media pipeline CLI. Runs where ffmpeg is installed: the `worker` container of
// docker-compose.yml, or your machine. Next.js only reads the results.
//
//   node scripts/media/cli.mjs migrate              create/upgrade tables
//   node scripts/media/cli.mjs import [dir]         register files from the work folder
//   node scripts/media/cli.mjs process [-c 2]       compress + upload everything pending
//   node scripts/media/cli.mjs sync [dir] [-c 2]    import + process
//   node scripts/media/cli.mjs status               queue summary
//   node scripts/media/cli.mjs retry                put failed items back in the queue
//   node scripts/media/cli.mjs watch [-c 1]         migrate, then process forever (the Docker worker);
//                                                   wakes instantly on NOTIFY work_media from the dashboard
import { readFile } from 'node:fs/promises';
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
  // Inside Docker the worker reaches the site directly (http://web:3000).
  const site = process.env.REVALIDATE_URL || process.env.SITE_URL;
  const secret = process.env.REVALIDATE_SECRET;
  if (!site || !secret) return;
  try {
    const res = await fetch(`${site.replace(/\/$/, '')}/api/revalidate`, {
      method: 'POST',
      headers: { authorization: `Bearer ${secret}` },
    });
    console.log(`revalidate ${site}: ${res.status}`);
    return res.ok;
  } catch (err) {
    console.warn(`revalidate ${site} failed: ${err.message}`);
    return false;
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

const migrate = async () => sql.unsafe(await readFile(path.join(ROOT, 'db/schema.sql'), 'utf8'));

// The database container may still be starting (compose under Podman doesn't wait for health).
async function waitForDb() {
  for (let i = 1; ; i++) {
    try {
      await sql`select 1`;
      return;
    } catch (err) {
      if (i >= 30) throw err;
      console.log(`waiting for the database (${err.code || err.message})…`);
      await new Promise((r) => setTimeout(r, 2000));
    }
  }
}

async function watch() {
  await waitForDb();
  await migrate();
  const storage = await createStorage();
  console.log(`worker ready: ${concurrency} worker(s) -> ${storage.name}`);
  // The site image is built without the database, so pages prerendered at build
  // time have no DB projects. Refresh them once the site is up.
  (async () => {
    for (let i = 0; i < 20; i++) {
      await new Promise((r) => setTimeout(r, 5000));
      if (await revalidate()) return;
    }
  })();
  let wake = () => {};
  await sql.listen('work_media', () => wake());
  for (;;) {
    try {
      const totals = await processQueue(sql, { storage, sourceDir, concurrency, log: console.log });
      if (totals.ok || totals.failed) console.log(totals);
      if (totals.ok) await revalidate();
    } catch (err) {
      console.error('worker loop error:', err.message);
    }
    // Sleep until the dashboard notifies us, or poll every minute as a fallback.
    await new Promise((r) => {
      const t = setTimeout(r, 60_000);
      wake = () => (clearTimeout(t), r());
    });
  }
}

async function main() {
  switch (cmd) {
    case 'migrate': {
      await waitForDb();
      await migrate();
      console.log('schema up to date');
      break;
    }
    case 'watch':
      await watch();
      break;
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
    case 'retry': {
      const r = await sql`update work_media set status = 'pending', attempts = 0, error = null where status = 'failed'`;
      console.log(`${r.count} item(s) re-queued`);
      break;
    }
    default:
      console.log(await readFile(fileURLToPath(import.meta.url), 'utf8').then((s) => s.split('\n').slice(1, 12).join('\n')));
  }
}

main()
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(() => sql.end({ timeout: 5 }));
