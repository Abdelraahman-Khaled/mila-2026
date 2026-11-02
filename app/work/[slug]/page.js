import { notFound } from 'next/navigation';
import CaseStudy from '@/components/pages/CaseStudy';
import { PROJECTS, getProject } from '@/lib/data';
import { routeMetadata } from '@/lib/routes';

export const dynamicParams = false;
export const generateStaticParams = () => PROJECTS.map((p) => ({ slug: p.slug }));

export async function generateMetadata({ params }) {
  const { slug } = await params;
  return routeMetadata('/work/' + slug);
}

export default async function Page({ params }) {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) notFound();
  return <CaseStudy project={project} />;
}
