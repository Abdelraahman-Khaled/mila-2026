import { PROJECTS } from '@/lib/data';
import { safeWorkProjects } from '@/lib/work/queries';
import { safePosts } from '@/lib/blog/queries';

// Served at /sitemap.xml (proxy.js skips paths with an extension).
// Refreshed hourly, matching the blog-list fetch and the work-projects cache.
export const revalidate = 3600;

const SITE = (process.env.SITE_URL || 'https://mila-knight.com').replace(/\/+$/, '');

const url = (lang, path) => `${SITE}/${lang}${path}`;

/**
 * Both language versions of one page, each carrying the hreflang alternates
 * (same pair the pages' metadata declares; Arabic is the x-default).
 * paths = { en: '/work', ar: '/work' } — the path without the language prefix.
 */
function pair(paths, extra = {}) {
  const alternates = {
    languages: { en: url('en', paths.en), ar: url('ar', paths.ar), 'x-default': url('ar', paths.ar) },
  };
  return ['ar', 'en'].map((lang) => ({ url: url(lang, paths[lang]), alternates, ...extra }));
}

export default async function sitemap() {
  // /services/[problem] pages declare /services as their canonical, and the
  // /work/sector/* pages are filtered views, so neither is listed here.
  const statics = ['', '/work', '/services', '/approach', '/playbook', '/contact', '/privacy'];

  const db = await safeWorkProjects();
  const workSlugs = [...new Set([...PROJECTS.map((p) => p.slug), ...db.map((p) => p.slug)])];

  // One list call carries both languages' slugs (slugs: { en, ar }).
  const posts = await safePosts('en');

  return [
    ...statics.flatMap((p) => pair({ en: p, ar: p }, { priority: p === '' ? 1 : 0.8 })),
    ...workSlugs.flatMap((slug) => pair({ en: `/work/${slug}`, ar: `/work/${slug}` }, { priority: 0.7 })),
    ...posts.flatMap((a) =>
      pair(
        { en: `/playbook/${encodeURIComponent(a.slugs.en)}`, ar: `/playbook/${encodeURIComponent(a.slugs.ar)}` },
        { priority: 0.6, ...((a.updatedAt || a.publishedAt) && { lastModified: a.updatedAt || a.publishedAt }) },
      ),
    ),
  ];
}
