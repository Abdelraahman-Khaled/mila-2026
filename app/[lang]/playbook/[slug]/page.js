import { notFound, permanentRedirect } from 'next/navigation';
import ArticlePage from '@/components/pages/ArticlePage';
import { getPost, safePost, safePosts } from '@/lib/blog/queries';
import { isDeleted, isMissing } from '@/app/api/blog';
import { localize } from '@/lib/i18n';

// Posts are read live from the blog API (no-store), as on the old site: a cached
// copy of a post deleted later would otherwise keep being served.
export const dynamic = 'force-dynamic';
// Every slug here comes from the API; posts published after the build render on first visit.
export const dynamicParams = true;

const decode = (slug) => {
  try {
    return decodeURIComponent(slug);
  } catch {
    return null;
  }
};

export async function generateMetadata({ params }) {
  const { lang, slug } = await params;
  const decoded = decode(slug);
  const a = decoded && (await safePost(decoded, lang));
  if (!a) return { title: lang === 'ar' ? 'الصفحة غير موجودة · ميلا نايت' : 'Not found · Mila Knight' };
  const title = a.metaTitle || (lang === 'ar' ? `${a.title} · دليل اللعب · ميلا نايت` : `${a.title} · The Playbook · Mila Knight`);
  const description = a.metaDescription || a.dek;
  return {
    title,
    description,
    alternates: {
      canonical: localize(`/playbook/${a.slug}`, lang),
      languages: {
        en: localize(`/playbook/${a.slugs.en}`, 'en'),
        ar: localize(`/playbook/${a.slugs.ar}`, 'ar'),
        'x-default': localize(`/playbook/${a.slugs.ar}`, 'ar'),
      },
    },
    openGraph: {
      type: 'article',
      title,
      description,
      publishedTime: a.publishedAt || undefined,
      modifiedTime: a.updatedAt || undefined,
      images: a.cover ? [{ url: a.cover.url, width: a.cover.width, height: a.cover.height, alt: a.cover.alt }] : undefined,
    },
  };
}

export default async function Page({ params }) {
  const { lang, slug } = await params;
  const decoded = decode(slug);
  if (!decoded) notFound();

  let article;
  try {
    article = await getPost(decoded, lang);
  } catch (error) {
    // A deleted post sends the visitor home rather than to a dead end (as on the old site).
    if (isDeleted(error)) permanentRedirect(localize('/', lang));
    if (isMissing(error)) notFound();
    // A transient failure (500, network blip) must not become a 404 or a
    // permanent redirect — both stick in caches long after the API recovers.
    console.error(`Blog fetch failed for "${decoded}" (status ${error.response?.status ?? 'n/a'}):`, error.response?.data ?? error);
    throw error;
  }
  if (!article) notFound();

  // The URL's locale decides the language; only the slug is corrected
  // (e.g. the language toggle on /ar/playbook/<english-slug>).
  if (decoded !== article.slug) permanentRedirect(localize(`/playbook/${encodeURIComponent(article.slug)}`, lang));

  const more = (await safePosts(lang)).filter((a) => a.slug !== article.slug).slice(0, 3);
  return <ArticlePage article={article} more={more} lang={lang} />;
}
