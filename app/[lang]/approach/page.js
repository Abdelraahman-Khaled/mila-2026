import ApproachPage from '@/components/pages/ApproachPage';
import { routeMetadata } from '@/lib/routes';

export async function generateMetadata({ params }) {
  const { lang } = await params;
  return routeMetadata('/approach', lang);
}

export default function Page() {
  return <ApproachPage />;
}
