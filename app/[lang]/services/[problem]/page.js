import ServicesPage from '@/components/pages/ServicesPage';
import { PROBLEMS } from '@/lib/data';
import { routeMetadata } from '@/lib/routes';

// /services/found, /services/convert … open the services game on that problem.
export const dynamicParams = false;
export const generateStaticParams = () => PROBLEMS.map((p) => ({ problem: p.id }));

export async function generateMetadata({ params }) {
  const { lang } = await params;
  return routeMetadata('/services', lang);
}

export default async function Page({ params }) {
  const { problem } = await params;
  return <ServicesPage problem={problem} />;
}
