import WorkIndex from '@/components/pages/WorkIndex';
import { getProject } from '@/lib/data';
import { routeMetadata } from '@/lib/routes';
import { safeWorkProjects } from '@/lib/work/queries';

export const revalidate = 3600;

export async function generateMetadata({ params }) {
  const { lang } = await params;
  return routeMetadata('/work', lang);
}

export default async function Page() {
  const extra = (await safeWorkProjects()).filter((p) => !getProject(p.slug));
  return <WorkIndex extra={extra} />;
}
