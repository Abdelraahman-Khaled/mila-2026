import WorkIndex from '@/components/pages/WorkIndex';
import { SECTORS, getProject } from '@/lib/data';
import { routeMetadata } from '@/lib/routes';
import { safeWorkProjects } from '@/lib/work/queries';

export const dynamicParams = false;
export const revalidate = 3600;
export const generateStaticParams = () => SECTORS.map((s) => ({ sector: s.id }));

export async function generateMetadata({ params }) {
  const { lang, sector } = await params;
  return routeMetadata('/work/sector/' + sector, lang);
}

export default async function Page() {
  const extra = (await safeWorkProjects()).filter((p) => !getProject(p.slug));
  return <WorkIndex extra={extra} />;
}
