import ServicesPage from '@/components/pages/ServicesPage';
import { routeMetadata } from '@/lib/routes';

export async function generateMetadata({ params }) {
  const { lang } = await params;
  return routeMetadata('/services', lang);
}

export default function Page() {
  return <ServicesPage />;
}
