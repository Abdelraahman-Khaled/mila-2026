import ServicesPage from '@/components/pages/ServicesPage';
import { PROBLEMS } from '@/lib/data';
import { routeMetadata } from '@/lib/routes';

// /services/found, /services/convert … open the services game on that problem.
export const dynamicParams = false;
export const generateStaticParams = () => PROBLEMS.map((p) => ({ problem: p.id }));
export const metadata = routeMetadata('/services');

export default async function Page({ params }) {
  const { problem } = await params;
  return <ServicesPage problem={problem} />;
}
