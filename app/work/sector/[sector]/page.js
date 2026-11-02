import WorkIndex from '@/components/pages/WorkIndex';
import { SECTORS } from '@/lib/data';
import { routeMetadata } from '@/lib/routes';

export const dynamicParams = false;
export const generateStaticParams = () => SECTORS.map((s) => ({ sector: s.id }));

export async function generateMetadata({ params }) {
  const { sector } = await params;
  return routeMetadata('/work/sector/' + sector);
}

export default function Page() {
  return <WorkIndex />;
}
