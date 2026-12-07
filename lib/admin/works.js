import 'server-only';
import path from 'node:path';
import { rm } from 'node:fs/promises';
import { getSql } from '@/lib/db';
import { cdnUrl } from '@/lib/cdn';
import { CATEGORIES } from '@/lib/i18n';
import { PROJECTS, SECTORS } from '@/lib/data';
import { createStorage, originalsRoot, safeJoin } from '@/scripts/media/storage.mjs';

// Dashboard data access for works (projects + media). Everything here is admin-only.

export class InputError extends Error {}

const CASE_STUDY_SLUGS = new Set(PROJECTS.map((p) => p.slug));
const SECTOR_IDS = new Set(SECTORS.map((s) => s.id));
const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

const text = (v, max) => {
  if (v == null) return null;
  const s = String(v).trim();
  if (s.length > max) throw new InputError(`Too long (max ${max} characters)`);
  return s || null;
};

/** Validates a project form. `partial` allows PATCH with only some fields. */
function projectInput(body, { partial = false } = {}) {
  const out = {};
  const has = (k) => Object.prototype.hasOwnProperty.call(body, k);
  if (!partial || has('slug')) {
    const slug = String(body.slug || '').trim().toLowerCase();
    if (!SLUG_RE.test(slug) || slug.length > 80) throw new InputError('Slug: lowercase letters, numbers and dashes only');
    out.slug = slug;
  }
  if (!partial || has('name')) {
    out.name = text(body.name, 200);
    if (!out.name) throw new InputError('Name is required');
  }
  if (!partial || has('nameAr')) out.name_ar = text(body.nameAr, 200);
  if (!partial || has('category')) {
    if (!CATEGORIES.includes(body.category)) throw new InputError('Pick a category');
    out.category = body.category;
  }
  if (!partial || has('sector')) {
    const sector = body.sector || null;
    if (sector && !SECTOR_IDS.has(sector)) throw new InputError('Unknown sector');
    out.sector = sector;
  }
  if (!partial || has('summary')) out.summary = text(body.summary, 2000);
  if (!partial || has('published')) out.published = Boolean(body.published ?? true);
  return out;
}

const thumbOf = (m) => {
  const v = m.variants || [];
  const pick = (role) =>
    v.filter((x) => x.role === role && x.format !== 'avif').sort((a, b) => a.width - b.width).find((x) => x.width >= 400) ||
    v.filter((x) => x.role === role && x.format !== 'avif').at(-1);
  return cdnUrl((pick('image') || pick('poster'))?.key) || null;
};

function adminMedia(m) {
  const video = (m.variants || []).filter((x) => x.role === 'video').sort((a, b) => a.width - b.width)[0];
  return {
    id: m.id,
    kind: m.kind,
    collection: m.collection,
    title: m.title,
    alt: m.alt,
    published: m.published,
    status: m.status,
    error: m.error,
    attempts: m.attempts,
    width: m.width,
    height: m.height,
    duration: m.duration,
    bytes: Number(m.output_bytes || m.source_bytes || 0),
    name: m.source_key.replace(/^\w+:/, '').split('/').pop(),
    thumb: thumbOf(m),
    preview: video ? cdnUrl(video.key) : null,
    sortOrder: m.sort_order,
  };
}

function adminProject(p) {
  return {
    id: p.id,
    slug: p.slug,
    name: p.name,
    nameAr: p.name_ar,
    category: p.category,
    sector: p.sector,
    summary: p.summary,
    published: p.published,
    sortOrder: p.sort_order,
    coverMediaId: p.cover_media_id,
    caseStudy: CASE_STUDY_SLUGS.has(p.slug),
    counts: p.counts,
    thumb: p.cover ? thumbOf(p.cover) : null,
  };
}

const uniqueSlug = (err) => {
  if (err?.code === '23505') throw new InputError('Another project already uses this slug');
  throw err;
};

// ---------------------------------------------------------------------------
// Projects
// ---------------------------------------------------------------------------

export async function listProjects() {
  const sql = getSql();
  const rows = await sql`
    select p.*,
      json_build_object(
        'ready', count(m.id) filter (where m.status = 'ready'),
        'pending', count(m.id) filter (where m.status in ('pending', 'processing')),
        'failed', count(m.id) filter (where m.status = 'failed'),
        'images', count(m.id) filter (where m.kind = 'image' and m.status = 'ready' and m.published),
        'videos', count(m.id) filter (where m.kind = 'video' and m.status = 'ready' and m.published)
      ) as counts,
      (select to_jsonb(c) from work_media c
        where c.project_id = p.id and c.status = 'ready' and c.kind in ('image', 'video')
        order by (c.id = p.cover_media_id) desc, (c.kind = 'image') desc, c.collection, c.sort_order, c.id
        limit 1) as cover
    from work_projects p
    left join work_media m on m.project_id = p.id
    group by p.id
    order by p.sort_order, p.name
  `;
  return rows.map(adminProject);
}

export async function getProject(id) {
  const sql = getSql();
  const [p] = await sql`select * from work_projects where id = ${id}`;
  if (!p) return null;
  const media = await sql`select * from work_media where project_id = ${id} order by collection, sort_order, id`;
  return { ...adminProject({ ...p, counts: null }), media: media.map(adminMedia) };
}

export async function createProject(body) {
  const data = projectInput(body);
  const sql = getSql();
  const [{ max }] = await sql`select coalesce(max(sort_order), 0) + 10 as max from work_projects`;
  const [row] = await sql`
    insert into work_projects ${sql({ ...data, sort_order: max })}
    returning id
  `.catch(uniqueSlug);
  return row.id;
}

export async function updateProject(id, body) {
  const data = projectInput(body, { partial: true });
  if ('coverMediaId' in body) {
    const cover = body.coverMediaId == null ? null : Number(body.coverMediaId);
    if (cover != null) {
      const [m] = await getSql()`select id from work_media where id = ${cover} and project_id = ${id}`;
      if (!m) throw new InputError('That media is not part of this project');
    }
    data.cover_media_id = cover;
  }
  if (!Object.keys(data).length) return false;
  const sql = getSql();
  const r = await sql`
    update work_projects set ${sql(data)}, updated_at = now() where id = ${id}
  `.catch(uniqueSlug);
  return r.count > 0;
}

export async function deleteProject(id) {
  const sql = getSql();
  const media = await sql`select * from work_media where project_id = ${id}`;
  const r = await sql`delete from work_projects where id = ${id}`;
  if (r.count) await removeFiles(media);
  return r.count > 0;
}

/** Saves a new order: ids in display order. */
export async function reorderProjects(ids) {
  const list = (Array.isArray(ids) ? ids : []).map(Number).filter(Number.isInteger);
  const sql = getSql();
  await sql.begin(async (tx) => {
    for (const [i, id] of list.entries()) await tx`update work_projects set sort_order = ${(i + 1) * 10} where id = ${id}`;
  });
}

// ---------------------------------------------------------------------------
// Media
// ---------------------------------------------------------------------------

export async function updateMedia(id, body) {
  const data = {};
  if ('alt' in body) data.alt = text(body.alt, 300);
  if ('title' in body) data.title = text(body.title, 200);
  if ('collection' in body) {
    const c = String(body.collection || '').trim().toLowerCase().replace(/[^a-z0-9/-]+/g, '-').replace(/^-+|-+$/g, '');
    if (c.length > 80) throw new InputError('Collection name is too long');
    data.collection = c;
  }
  if ('published' in body) data.published = Boolean(body.published);
  if (!Object.keys(data).length) return null;
  const sql = getSql();
  const [row] = await sql`update work_media set ${sql(data)}, updated_at = now() where id = ${id} returning project_id`;
  return row?.project_id ?? null;
}

/** Saves a new order for media of one project: ids in display order. */
export async function reorderMedia(projectId, ids) {
  const list = (Array.isArray(ids) ? ids : []).map(Number).filter(Number.isInteger);
  const sql = getSql();
  await sql.begin(async (tx) => {
    for (const [i, id] of list.entries()) {
      await tx`update work_media set sort_order = ${(i + 1) * 10} where id = ${id} and project_id = ${projectId}`;
    }
  });
}

export async function retryMedia(id) {
  const sql = getSql();
  const r = await sql`
    update work_media set status = 'pending', attempts = 0, error = null, locked_at = null, updated_at = now()
    where id = ${id} and status in ('failed', 'pending')
  `;
  if (r.count) await sql`select pg_notify('work_media', ${String(id)})`;
  return r.count > 0;
}

export async function deleteMedia(id) {
  const sql = getSql();
  const [row] = await sql`delete from work_media where id = ${id} returning *`;
  if (row) await removeFiles([row]);
  return row ? row.project_id : null;
}

/** Id of media with the same content in this project, or null. Throws if the project doesn't exist. */
export async function findDuplicate(projectId, hash) {
  const sql = getSql();
  const [p] = await sql`select id from work_projects where id = ${projectId}`;
  if (!p) throw new InputError('Project not found');
  const [dup] = await sql`select id from work_media where project_id = ${projectId} and source_hash = ${hash}`;
  return dup?.id ?? null;
}

/** Registers an uploaded original and wakes the worker. Returns { id }. */
export async function addUpload(projectId, { rel, hash, bytes, kind, collection }) {
  const sql = getSql();
  const [{ next }] = await sql`
    select coalesce(max(sort_order), 0) + 10 as next from work_media where project_id = ${projectId} and collection = ${collection}
  `;
  const [row] = await sql`
    insert into work_media (project_id, kind, collection, sort_order, published, source_key, source_hash, source_bytes)
    values (${projectId}, ${kind}, ${collection}, ${next}, ${kind !== 'document'}, ${'upload:' + rel}, ${hash}, ${bytes})
    returning id
  `;
  await sql`select pg_notify('work_media', ${String(row.id)})`;
  return { id: row.id };
}

/** Deletes processed variants (their hash folders) and dashboard-uploaded originals. */
async function removeFiles(rows) {
  const storage = await createStorage();
  for (const m of rows) {
    const dirs = new Set((m.variants || []).map((v) => path.posix.dirname(v.key)));
    for (const d of dirs) {
      if (!d || d === '.') continue;
      await storage.remove(d).catch(() => {});
      await storage.removeIfEmpty(path.posix.dirname(d)).catch(() => {}); // work/<slug>
    }
    if (m.source_key.startsWith('upload:')) {
      const file = safeJoin(originalsRoot(), m.source_key.slice('upload:'.length));
      if (file) await rm(file, { force: true }).catch(() => {});
    }
  }
}
