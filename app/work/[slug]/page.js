import { notFound } from 'next/navigation';
import CaseStudy from '@/components/pages/CaseStudy';
import WorkProject from '@/components/pages/WorkProject';
import { PROJECTS, getProject } from '@/lib/data';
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

export default async function Page({ params }) {
  const { slug } = await params;
  const written = getProject(slug);
  const media = await safeWorkProject(slug);

  if (written) return <CaseStudy project={written} media={media} />;
  if (!media) notFound();

  const all = await safeWorkProjects();
  const extra = all.filter((p) => !getProject(p.slug));
  const i = extra.findIndex((p) => p.slug === slug);
  const next = extra.length > 1 ? extra[(i + 1) % extra.length] : null;
  return <WorkProject project={media} next={next} />;
}
