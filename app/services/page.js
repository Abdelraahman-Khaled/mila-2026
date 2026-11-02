import ServicesPage from '@/components/pages/ServicesPage';
import { routeMetadata } from '@/lib/routes';

export const metadata = routeMetadata('/services');

export default function Page() {
  return <ServicesPage />;
}
