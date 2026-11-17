import { notFound } from 'next/navigation';
import CaseStudy from '@/components/pages/CaseStudy';
import WorkProject from '@/components/pages/WorkProject';
import { PROJECTS, getProject, getSector } from '@/lib/data';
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
  const { slug } = await params;
  if (getProject(slug)) return routeMetadata('/work/' + slug);
  const p = await safeWorkProject(slug);
  if (!p) return routeMetadata('/work/' + slug);
  return {
    title: `${p.name} · Work · Mila Knight`,
    description: p.summary || `${p.name}: ${p.category.toLowerCase()} work by Mila Knight.`,
  };
}

// "Next game" follows the /work page order: written case studies, then the
// database-only projects, looping back to the start.
async function nextGame(slug) {
  const extra = (await safeWorkProjects()).filter((p) => !getProject(p.slug));
  const order = [
    ...PROJECTS.map((p) => ({ slug: p.slug, name: p.short, label: getSector(p.sector)?.name })),
    ...extra.map((p) => ({ slug: p.slug, name: p.name, label: getSector(p.sector)?.name || p.category })),
  ];
  const i = order.findIndex((p) => p.slug === slug);
  return order.length > 1 ? order[(i + 1) % order.length] : null;
}

export default async function Page({ params }) {
  const { slug } = await params;
  const written = getProject(slug);
  const media = await safeWorkProject(slug);
  if (!written && !media) notFound();

  const next = await nextGame(slug);
  if (written) return <CaseStudy project={written} media={media} next={next} />;
  return <WorkProject project={media} next={next} />;
}
