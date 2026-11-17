import { createHash } from 'node:crypto';
import { createReadStream } from 'node:fs';
import { readdir, readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const KINDS = {
  image: ['.jpg', '.jpeg', '.png', '.webp', '.tif', '.tiff', '.bmp'],
  video: ['.mp4', '.mov', '.m4v', '.webm', '.mkv', '.avi'],
  document: ['.pdf'],
};
const kindOf = (file) => {
  const ext = path.extname(file).toLowerCase();
  return Object.keys(KINDS).find((k) => KINDS[k].includes(ext)) || null;
};

// Sub-folder names (often Arabic) -> stable collection ids.
const COLLECTIONS = {
  'تصاميم': 'designs',
  'تصاميم السوشيال': 'social',
  'فيديو': 'videos',
  'فيديوهات': 'videos',
  'فيديوز': 'videos',
  'vid': 'videos',
  'videos': 'videos',
  'كاروسيل': 'carousel',
  'caroussel': 'carousel',
  'carousel': 'carousel',
  'posts': 'posts',
  'العد التنازلي': 'countdown',
  'تحضيرات معرض سيملس': 'seamless-expo',
  'فيديوهات الشاشات': 'screen-videos',
};

export const slugify = (s) =>
  s
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/&/g, '-and-')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

const collectionId = (segments) =>
  segments.map((s) => COLLECTIONS[s.trim().toLowerCase()] || slugify(s) || s.trim()).join('/');

const cleanTitle = (file) =>
  path
    .parse(file)
    .name.replace(/^(نسخة من|Copy of)\s+/i, '')
    .replace(/\s*\(\d+\)$/, '')
    .trim();

const naturalSort = (a, b) => a.localeCompare(b, undefined, { numeric: true, sensitivity: 'base' });

async function sha256(file) {
  const h = createHash('sha256');
  for await (const chunk of createReadStream(file)) h.update(chunk);
  return h.digest('hex');
}

async function walk(dir) {
  const out = [];
  for (const e of (await readdir(dir, { withFileTypes: true })).sort((a, b) => naturalSort(a.name, b.name))) {
    if (e.name.startsWith('.')) continue;
    const full = path.join(dir, e.name);
    if (e.isDirectory()) out.push(...(await walk(full)));
    else out.push(full);
  }
  return out;
}

async function loadMap() {
  const file = path.join(path.dirname(fileURLToPath(import.meta.url)), 'work-map.json');
  try {
    return JSON.parse(await readFile(file, 'utf8'));
  } catch {
    return {};
  }
}

/**
 * Scans <sourceDir>/<Category>/<Client>/**, upserts projects and registers each
 * file as a pending media row. Re-running only adds new or changed files.
 */
export async function importFolder(sql, sourceDir, { log = console.log } = {}) {
  const map = await loadMap();
  // Files that look the same as another one (re-exports, thumbnails, designs the
  // case study already shows): never imported, and hidden if imported before.
  const ignore = new Set(map.$skip || []);
  const root = path.resolve(sourceDir);
  const files = await walk(root);
  const stats = { projects: 0, added: 0, changed: 0, unchanged: 0, duplicates: 0, skipped: 0 };

  if (ignore.size) {
    const hidden = await sql`
      update work_media set published = false, updated_at = now()
      where published and source_key in ${sql([...ignore].map((f) => `local:${f}`))}
      returning source_key
    `;
    for (const r of hidden) log(`  hide  ${r.source_key.slice(6)}  (in $skip)`);
  }
  const projectIds = new Map();
  const order = new Map();

  for (const full of files) {
    const rel = path.relative(root, full).split(path.sep);
    const kind = kindOf(full);
    if (rel.length < 3 || !kind || ignore.has(rel.join('/'))) {
      stats.skipped++;
      log(`  skip  ${rel.join('/')}`);
      continue;
    }

    const [category, client, ...rest] = rel;
    const sourceDir = `${category}/${client}`;
    const collection = collectionId(rest.slice(0, -1));

    let projectId = projectIds.get(sourceDir);
    if (!projectId) {
      const m = map[sourceDir] || {};
      const slug = m.slug || slugify(client) || `project-${createHash('sha1').update(sourceDir).digest('hex').slice(0, 8)}`;
      const [row] = await sql`
        insert into work_projects (slug, name, name_ar, category, sector, source_dir)
        values (${slug}, ${m.name || client}, ${m.nameAr || null}, ${category}, ${m.sector || null}, ${sourceDir})
        on conflict (source_dir) do update set updated_at = work_projects.updated_at
        returning id, (xmax = 0) as inserted
      `;
      projectId = row.id;
      projectIds.set(sourceDir, projectId);
      if (row.inserted) stats.projects++;
      log(`${row.inserted ? '+' : '='} project ${slug}  (${sourceDir})`);
    }

    const orderKey = `${projectId}:${collection}`;
    const sortOrder = (order.get(orderKey) || 0) + 10;
    order.set(orderKey, sortOrder);

    const sourceKey = `local:${rel.join('/')}`;
    const hash = await sha256(full);
    const bytes = (await stat(full)).size;

    const [existing] = await sql`
      select id, source_key, source_hash from work_media
      where project_id = ${projectId} and (source_key = ${sourceKey} or source_hash = ${hash})
      order by (source_key = ${sourceKey}) desc limit 1
    `;

    if (existing?.source_hash === hash) {
      if (existing.source_key === sourceKey) stats.unchanged++;
      else {
        stats.duplicates++;
        log(`  dupe  ${rel.join('/')}  (same file as ${existing.source_key})`);
      }
      continue;
    }

    if (existing) {
      // Same path, new content -> reprocess.
      await sql`
        update work_media set source_hash = ${hash}, source_bytes = ${bytes},
          status = 'pending', attempts = 0, error = null, updated_at = now()
        where id = ${existing.id}
      `;
      stats.changed++;
      log(`  ~     ${rel.join('/')}`);
      continue;
    }

    await sql`
      insert into work_media (project_id, kind, collection, title, sort_order, published, source_key, source_hash, source_bytes)
      values (${projectId}, ${kind}, ${collection}, ${cleanTitle(full)}, ${sortOrder},
              ${kind !== 'document'}, ${sourceKey}, ${hash}, ${bytes})
    `;
    stats.added++;
    log(`  +     ${rel.join('/')}`);
  }

  return stats;
}
