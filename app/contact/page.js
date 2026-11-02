import ContactPage from '@/components/pages/ContactPage';
import { routeMetadata } from '@/lib/routes';

export const metadata = routeMetadata('/contact');

export default function Page() {
  return <ContactPage />;
}
