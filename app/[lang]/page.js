import HomePage from '@/components/home/HomePage';
import { routeMetadata } from '@/lib/routes';
import { safePosts } from '@/lib/blog/queries';
import { safeWorkProjects } from '@/lib/work/queries';
import { getProject } from '@/lib/data';

// Latest posts come from the blog API (app/api/blog.js); cached for an hour.
export const revalidate = 3600;

export async function generateMetadata({ params }) {
  const { lang } = await params;
  return routeMetadata('/', lang);
}

export default async function Page({ params }) {
  const { lang } = await params;
  const [articles, work] = await Promise.all([safePosts(lang), safeWorkProjects()]);
  // Only projects that have no written case study (those come from lib/data).
  const extra = work.filter((p) => !getProject(p.slug));
  return <HomePage articles={articles} extra={extra} />;
}
