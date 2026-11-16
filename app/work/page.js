import WorkIndex from '@/components/pages/WorkIndex';
import { getProject } from '@/lib/data';
import { routeMetadata } from '@/lib/routes';
import { safeWorkProjects } from '@/lib/work/queries';

export const metadata = routeMetadata('/work');
export const revalidate = 3600;

export default async function Page() {
  const extra = (await safeWorkProjects()).filter((p) => !getProject(p.slug));
  return <WorkIndex extra={extra} />;
}
