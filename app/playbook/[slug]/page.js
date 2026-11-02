import { notFound } from 'next/navigation';
import ArticlePage from '@/components/pages/ArticlePage';
import { ARTICLES, getArticle } from '@/lib/data';
import { routeMetadata } from '@/lib/routes';

export const dynamicParams = false;
export const generateStaticParams = () => ARTICLES.map((a) => ({ slug: a.slug }));

export async function generateMetadata({ params }) {
  const { slug } = await params;
  return routeMetadata('/playbook/' + slug);
}

export default async function Page({ params }) {
  const { slug } = await params;
  const article = getArticle(slug);
  if (!article) notFound();
  return <ArticlePage article={article} />;
}
