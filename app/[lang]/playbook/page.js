import PlaybookIndex from '@/components/pages/PlaybookIndex';
import FinalCta from '@/components/FinalCta';
import { routeMetadata } from '@/lib/routes';
import { safePosts } from '@/lib/blog/queries';

export async function generateMetadata({ params }) {
  const { lang } = await params;
  return routeMetadata('/playbook', lang);
}

// Posts come from the blog API (app/api/blog.js); the list is cached for an hour.
export const revalidate = 3600;

export default async function Page({ params }) {
  const { lang } = await params;
  const articles = await safePosts(lang);
  return (
    <>
      <PlaybookIndex articles={articles} />
      <FinalCta />
    </>
  );
}
