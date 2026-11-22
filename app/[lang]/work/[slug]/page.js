import { notFound } from 'next/navigation';
import CaseStudy from '@/components/pages/CaseStudy';
import WorkProject from '@/components/pages/WorkProject';
import { PROJECTS, getProject } from '@/lib/data';
import { content } from '@/lib/content';
import { categoryName, tr } from '@/lib/i18n';
import { routeMetadata } from '@/lib/routes';
import { safeWorkProject, safeWorkProjects } from '@/lib/work/queries';

// Written case studies are prebuilt; projects added later in the database
// render on first visit and are then cached (refreshed by /api/revalidate).
export const dynamicParams = true;
export const revalidate = 3600;

export async function generateStaticParams() {
  const db = await safeWorkProjects();
  const slugs = new Set([...PROJECTS.map((p) => p.slug), ...db.map((p) => p.slug)]);
  return [...slugs].map((slug) => ({ slug }));
}

export async function generateMetadata({ params }) {
  const { lang, slug } = await params;
  if (getProject(slug)) return routeMetadata('/work/' + slug, lang);
  const p = await safeWorkProject(slug);
  if (!p) return routeMetadata('/work/' + slug, lang);
  const t = tr(lang);
  const name = (lang === 'ar' && p.nameAr) || p.name;
  return {
    ...routeMetadata('/work/' + slug, lang),
    title: `${name} · ${t('Work', 'أعمالنا')} · ${t('Mila Knight', 'ميلا نايت')}`,
    description: p.summary || t(`${p.name}: ${p.category.toLowerCase()} work by Mila Knight.`, `${name}: من أعمال ميلا نايت.`),
  };
}

// "Next game" follows the /work page order: written case studies, then the
// database-only projects, looping back to the start.
async function nextGame(slug, lang) {
  const { PROJECTS: list, getSector: sector } = content(lang);
  const extra = (await safeWorkProjects()).filter((p) => !getProject(p.slug));
  const order = [
    ...list.map((p) => ({ slug: p.slug, name: p.short, label: sector(p.sector)?.name })),
    ...extra.map((p) => ({
      slug: p.slug,
      name: (lang === 'ar' && p.nameAr) || p.name,
      label: sector(p.sector)?.name || categoryName(lang, p.category),
    })),
  ];
  const i = order.findIndex((p) => p.slug === slug);
  return order.length > 1 ? order[(i + 1) % order.length] : null;
}

export default async function Page({ params }) {
  const { lang, slug } = await params;
  const written = content(lang).getProject(slug);
  const media = await safeWorkProject(slug);
  if (!written && !media) notFound();

  const next = await nextGame(slug, lang);
  if (written) return <CaseStudy project={written} media={media} next={next} />;
  return <WorkProject project={media} next={next} />;
}
