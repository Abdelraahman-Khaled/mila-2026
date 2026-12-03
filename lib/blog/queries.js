import 'server-only';
import { getBlogs, getBlogDetails, isGone } from '@/app/api/blog';
import { cleanHtml, isEmptyHtml, plainText } from './sanitize';
import { formatContent } from './format';
import { addHeadingIds } from './toc';
import { dirOf, plural } from '@/lib/i18n';
import { safeImageUrl } from '@/lib/security/html.mjs';

// The Playbook (blog). Posts come from the blog API (app/api/blog.js, same
// endpoints as the old site); this file maps the API's bilingual records
// (title_en / title_ar, slug / slug_ar, ...) to the shape the pages expect:
//
//   card: { slug, lang, dir, title, dek, kicker, read, cover, metaTitle,
//           metaDescription, publishedAt, updatedAt, slugs: { en, ar } }
//         cover = { url, smUrl, width, height, alt } | null
//   post: card + { sections: [{ id, html, photos: [cover-like] }], toc: [{ id, title }], faqs: [{ q, a }] }

const normLang = (lang) => (lang === 'ar' ? 'ar' : 'en');

/** Picks the field for a language, falling back to the other one. */
const pick = (obj, base, lang) => {
  const [first, second] = lang === 'ar' ? [`${base}_ar`, `${base}_en`] : [`${base}_en`, `${base}_ar`];
  return obj?.[first] || obj?.[second] || '';
};

// Category values used by the backend (same as the old site's blog filters).
const CATEGORIES = {
  Branding: ['Branding & Identity', 'العلامة التجارية والهوية'],
  Web_design: ['Web Design', 'تصميم المواقع'],
  Graphic_design: ['Graphic Design', 'التصميم الجرافيكي'],
  digital_marketing: ['Digital Marketing', 'التسويق الرقمي'],
  e_commerce: ['E-commerce', 'التجارة الإلكترونية'],
};
const kickerOf = (cat, lang) => {
  const names = CATEGORIES[cat];
  if (names) return names[lang === 'ar' ? 1 : 0];
  return cat ? String(cat).replace(/_/g, ' ') : lang === 'ar' ? 'مقال' : 'Article';
};

/** Both slugs of a record; the API keeps the English one in `slug`. */
export const slugsOf = (b) => ({ en: b.slug || b.slug_ar, ar: b.slug_ar || b.slug });

const photoOf = (p, alt) => {
  const url = safeImageUrl(p?.url);
  return url ? { url, smUrl: url, width: undefined, height: undefined, alt: alt || '' } : null;
};

function coverOf(b, lang) {
  const photo = b.photos?.find((p) => p.is_arabic === (lang === 'ar')) || b.photos?.[0];
  const url = photo?.url || b.photo_url;
  if (!url) return null;
  return photoOf({ url }, photo?.alt || pick(b, 'image_alt_text', lang));
}

const contentOf = (section, lang) => pick(section, 'content', lang);

function readTime(b, lang) {
  const text = (b.contents || []).map((s) => plainText(contentOf(s, lang))).join(' ') || pick(b, 'description', lang);
  const words = plainText(text).split(' ').filter(Boolean).length;
  // The list endpoint carries no text, so cards get no read time rather than a made-up one.
  if (!words) return null;
  const min = Math.max(1, Math.round(words / 200));
  return lang === 'ar'
    ? `${plural('ar', min, [], ['دقيقة واحدة', 'دقيقتان', 'دقائق', 'دقيقة'])} قراءة`
    : `${min} min`;
}

function toCard(b, lang) {
  const slugs = slugsOf(b);
  const metaDescription = pick(b, 'meta_description', lang);
  return {
    id: b.id,
    slug: slugs[lang],
    slugs,
    lang,
    dir: dirOf(lang),
    title: pick(b, 'title', lang),
    dek: plainText(pick(b, 'description', lang)) || plainText(metaDescription),
    kicker: kickerOf(b.category, lang),
    read: readTime(b, lang),
    cover: coverOf(b, lang),
    metaTitle: pick(b, 'meta_title', lang),
    metaDescription,
    publishedAt: b.published_at || b.created_at || null,
    updatedAt: b.updated_at || null,
  };
}

function toPost(b, lang) {
  const raw = (b.contents || [])
    .map((s, i) => {
      const html = cleanHtml(formatContent(contentOf(s, lang)));
      const photos = (s.photos || []).map((p) => photoOf(p, pick(p, 'alt', lang))).filter(Boolean);
      return { id: s.id ?? i, html: isEmptyHtml(html) ? '' : html, photos };
    })
    .filter((s) => s.html || s.photos.length);

  const faqs = (b.faqs || [])
    .map((f) => ({ q: plainText(pick(f, 'question', lang)), a: cleanHtml(pick(f, 'answer', lang)) }))
    .filter((f) => f.q && f.a);

  const { sections, toc } = addHeadingIds(raw);
  return { ...toCard(b, lang), sections, toc, faqs };
}

/** All posts as cards. Never throws: a down API shows an empty Playbook, not an error page. */
export async function safePosts(lang = 'en') {
  const l = normLang(lang);
  try {
    const data = await getBlogs();
    const list = Array.isArray(data) ? data : data?.data || [];
    return list.filter((b) => b && (b.slug || b.slug_ar)).map((b) => toCard(b, l));
  } catch (error) {
    console.error('Blog list fetch failed:', error);
    return [];
  }
}

/**
 * One post. Throws the API error (see isDeleted / isMissing in app/api/blog.js)
 * so the page can tell a deleted post from a transient failure.
 */
export async function getPost(slug, lang = 'en') {
  const b = await getBlogDetails(slug);
  if (!b || Object.keys(b).length === 0) return null;
  return toPost(b, normLang(lang));
}

/** One post, or null on any failure (for metadata). */
export async function safePost(slug, lang = 'en') {
  try {
    return await getPost(slug, lang);
  } catch (error) {
    if (!isGone(error)) console.error(`Blog fetch failed for "${slug}":`, error);
    return null;
  }
}
