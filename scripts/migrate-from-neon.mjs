#!/usr/bin/env node
// ONE-TIME: move the works data off Neon. Delete this script (and the
// @aws-sdk/client-s3 dependency) once the server is running on its own database.
//
//   npm run migrate:neon
//
// 1. Reads work_projects + work_media from Neon (DATABASE_URL in .env.local)
//    and writes migration/work.sql, ready to load into the Docker database.
// 2. Checks that every processed file the database points to exists in
//    public/_cdn (the local copy of the media), downloading any missing one
//    from the Neon bucket (AWS_* / S3_* vars in .env.local).
//
// Then on the server (see README "Moving off Neon"):
//   docker compose exec -T db psql -U mila -d mila < migration/work.sql
//   docker cp public/_cdn/. milaknight-web-1:/data/media/
import { createWriteStream } from 'node:fs';
import { mkdir, stat, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { pipeline } from 'node:stream/promises';
import { randomBytes } from 'node:crypto';
import postgres from 'postgres';

const ROOT = process.cwd();
const MEDIA_DIR = path.resolve(ROOT, process.argv[2] || 'public/_cdn');
const OUT = path.join(ROOT, 'migration');

const url = process.env.NEON_DATABASE_URL || process.env.DATABASE_URL;
if (!url) {
  console.error('Set DATABASE_URL (the Neon one) in .env.local');
  process.exit(1);
}
const sql = postgres(url, { prepare: false, max: 2, onnotice: () => {} });

// Dollar-quoted literal with a random tag, so the JSON can contain anything.
const literal = (s) => {
  const tag = `j${randomBytes(6).toString('hex')}`;
  return `$${tag}$${s}$${tag}$`;
};

async function dumpSql() {
  const projects = await sql`select * from work_projects order by id`;
  const media = await sql`select * from work_media order by id`;
  const covers = projects.filter((p) => p.cover_media_id).map((p) => ({ id: p.id, cover: p.cover_media_id }));
  const noCover = projects.map((p) => ({ ...p, cover_media_id: null }));

  const lines = [
    '-- Works data exported from Neon. Load once into an empty database:',
    '--   docker compose exec -T db psql -U mila -d mila < migration/work.sql',
    '\\set ON_ERROR_STOP on',
    'begin;',
    `insert into work_projects select * from json_populate_recordset(null::work_projects, ${literal(JSON.stringify(noCover))});`,
    `insert into work_media select * from json_populate_recordset(null::work_media, ${literal(JSON.stringify(media))});`,
    ...covers.map((c) => `update work_projects set cover_media_id = ${Number(c.cover)} where id = ${Number(c.id)};`),
    "select setval(pg_get_serial_sequence('work_projects', 'id'), coalesce((select max(id) from work_projects), 1));",
    "select setval(pg_get_serial_sequence('work_media', 'id'), coalesce((select max(id) from work_media), 1));",
    'commit;',
    '',
  ];
  await mkdir(OUT, { recursive: true });
  await writeFile(path.join(OUT, 'work.sql'), lines.join('\n'));
  console.log(`migration/work.sql: ${projects.length} projects, ${media.length} media rows`);
  return media;
}

async function s3() {
  const { S3Client, GetObjectCommand } = await import('@aws-sdk/client-s3');
  const e = process.env;
  const endpoint = e.S3_ENDPOINT || e.AWS_ENDPOINT_URL_S3;
  const bucket = e.S3_BUCKET || 'work-media';
  const client = new S3Client({
    region: e.S3_REGION || e.AWS_REGION || 'auto',
    endpoint,
    forcePathStyle: true,
    credentials: {
      accessKeyId: e.S3_ACCESS_KEY_ID || e.AWS_ACCESS_KEY_ID,
      secretAccessKey: e.S3_SECRET_ACCESS_KEY || e.AWS_SECRET_ACCESS_KEY,
    },
  });
  return async (key, dest) => {
    const res = await client.send(new GetObjectCommand({ Bucket: bucket, Key: key }));
    await mkdir(path.dirname(dest), { recursive: true });
    await pipeline(res.Body, createWriteStream(dest));
  };
}

async function checkMedia(media) {
  const keys = [...new Set(media.filter((m) => m.status === 'ready').flatMap((m) => (m.variants || []).map((v) => v.key)))];
  const missing = [];
  for (const key of keys) {
    try {
      await stat(path.join(MEDIA_DIR, ...key.split('/')));
    } catch {
      missing.push(key);
    }
  }
  console.log(`media: ${keys.length} files referenced, ${keys.length - missing.length} found in ${path.relative(ROOT, MEDIA_DIR)}`);
  if (!missing.length) return 0;

  console.log(`downloading ${missing.length} missing file(s) from the Neon bucket…`);
  const get = await s3();
  let failed = 0;
  for (const key of missing) {
    try {
      await get(key, path.join(MEDIA_DIR, ...key.split('/')));
      console.log(`  got ${key}`);
    } catch (err) {
      failed++;
      console.error(`  FAIL ${key}: ${err.name} ${err.message}`);
    }
  }
  return failed;
}

try {
  const media = await dumpSql();
  const failed = await checkMedia(media);
  if (failed) {
    console.error(`${failed} file(s) could not be downloaded. Run again before moving the media.`);
    process.exitCode = 1;
  } else {
    console.log('Ready: every referenced file is in place.');
  }
} finally {
  await sql.end({ timeout: 5 });
}
