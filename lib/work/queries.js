import 'server-only';
import { unstable_cache } from 'next/cache';
import { getSql } from '@/lib/db';
import { CDN_BASE, cdnUrl } from '@/lib/cdn';

export const WORK_TAG = 'work';

// ---------------------------------------------------------------------------
// Shaping: DB rows -> what the frontend renders
// ---------------------------------------------------------------------------

const MIME = { avif: 'image/avif', webp: 'image/webp', mp4: 'video/mp4', pdf: 'application/pdf' };

function srcSet(variants, format) {
  return variants
    .filter((v) => v.format === format)
    .sort((a, b) => a.width - b.width)
    .map((v) => `${cdnUrl(v.key)} ${v.width}w`)
    .join(', ');
}

// Picks the variant closest to `target` width without going under it when possible.
function pick(variants, target) {
  const sorted = [...variants].sort((a, b) => a.width - b.width);
  return sorted.find((v) => v.width >= target) || sorted.at(-1) || null;
}

export function shapeMedia(row) {
  const variants = row.variants || [];
  const base = {
    id: row.id,
    kind: row.kind,
    collection: row.collection,
    title: row.title,
    alt: row.alt || row.title || '',
    width: row.width,
    height: row.height,
    blur: row.blur,
  };

  if (row.kind === 'image') {
    const images = variants.filter((v) => v.role === 'image');
    const fallback = pick(images.filter((v) => v.format === 'webp'), 1600);
    return {
      ...base,
      src: cdnUrl(fallback?.key),
      // Render as <picture>: one <source> per entry, then <img src={src}>.
      sources: ['avif', 'webp']
        .map((f) => ({ type: MIME[f], srcSet: srcSet(images, f) }))
        .filter((s) => s.srcSet),
    };
  }

  if (row.kind === 'video') {
    const poster = pick(variants.filter((v) => v.role === 'poster'), 1280);
    return {
      ...base,
      duration: row.duration,
      poster: cdnUrl(poster?.key),
      // Largest first; pick by viewport on the client (e.g. smaller one on mobile).
      sources: variants
        .filter((v) => v.role === 'video')
        .sort((a, b) => b.width * b.height - a.width * a.height)
        .map((v) => ({ src: cdnUrl(v.key), type: MIME[v.format], width: v.width, height: v.height, bytes: v.bytes })),
    };
  }

  const file = variants.find((v) => v.role === 'file');
  return { ...base, src: cdnUrl(file?.key), type: MIME[file?.format] || 'application/octet-stream', bytes: file?.bytes };
}

function shapeProject(p, cover) {
  return {
    slug: p.slug,
    name: p.name,
    nameAr: p.name_ar,
    category: p.category,
    sector: p.sector,
    summary: p.summary,
    cover: cover ? shapeMedia(cover) : null,
    counts: { images: Number(p.images || 0), videos: Number(p.videos || 0), documents: Number(p.documents || 0) },
  };
}

// ---------------------------------------------------------------------------
// Queries
// ---------------------------------------------------------------------------

async function fetchProjects({ category } = {}) {
  const sql = getSql();
  const rows = await sql`
    select p.*, n.images, n.videos, n.documents, to_jsonb(c) as cover
    from work_projects p
    left join lateral (
      select
        count(*) filter (where m.kind = 'image')    as images,
        count(*) filter (where m.kind = 'video')    as videos,
        count(*) filter (where m.kind = 'document') as documents
      from work_media m
      where m.project_id = p.id and m.status = 'ready' and m.published
    ) n on true
    left join lateral (
      select * from work_media cm
      where cm.project_id = p.id and cm.status = 'ready' and cm.published
        and (cm.id = p.cover_media_id or cm.kind in ('image', 'video'))
      order by (cm.id = p.cover_media_id) desc nulls last, (cm.kind = 'image') desc,
        cm.collection, cm.sort_order, cm.id
      limit 1
    ) c on true
    where p.published and n.images + n.videos + n.documents > 0
      ${category ? sql`and lower(p.category) = lower(${category})` : sql``}
    order by p.sort_order, p.name
  `;
  return rows.map((r) => shapeProject(r, r.cover));
}

async function fetchProject(slug) {
  const sql = getSql();
  const [p] = await sql`select * from work_projects where slug = ${slug} and published`;
  if (!p) return null;

  const media = await sql`
    select * from work_media
    where project_id = ${p.id} and status = 'ready' and published
    order by collection, sort_order, id
  `;

  const shaped = media.map(shapeMedia);
  const cover =
    media.find((m) => m.id === p.cover_media_id) ||
    media.find((m) => m.kind === 'image') ||
    media.find((m) => m.kind === 'video') ||
    null;

  const collections = [];
  for (const item of shaped) {
    let group = collections.at(-1);
    if (!group || group.id !== item.collection) collections.push((group = { id: item.collection, media: [] }));
    group.media.push(item);
  }

  return {
    ...shapeProject(
      {
        ...p,
        images: media.filter((m) => m.kind === 'image').length,
        videos: media.filter((m) => m.kind === 'video').length,
        documents: media.filter((m) => m.kind === 'document').length,
      },
      cover,
    ),
    collections,
  };
}

// Cached for an hour; the media worker and (later) the dashboard call
// POST /api/revalidate to refresh immediately after a change.
//
// The shaped results contain full media URLs, so the CDN base is part of the
// cache key: changing CDN_BASE_URL starts a fresh cache instead of serving
// stale links (Vercel's data cache survives deployments).
const cacheKey = (name) => [name, CDN_BASE];
export const getWorkProjects = unstable_cache(fetchProjects, cacheKey('work-projects'), { tags: [WORK_TAG], revalidate: 3600 });
export const getWorkProject = unstable_cache(fetchProject, cacheKey('work-project'), { tags: [WORK_TAG], revalidate: 3600 });

// For pages: never let a missing/unreachable database break a build or a page.
// The page simply renders without the DB projects until it comes back.
export async function safeWorkProjects(opts) {
  if (!process.env.DATABASE_URL) return [];
  try {
    return await getWorkProjects(opts);
  } catch (err) {
    console.error('[work] projects unavailable:', err.message);
    return [];
  }
}

export async function safeWorkProject(slug) {
  if (!process.env.DATABASE_URL) return null;
  try {
    return await getWorkProject(slug);
  } catch (err) {
    console.error(`[work] project "${slug}" unavailable:`, err.message);
    return null;
  }
}
