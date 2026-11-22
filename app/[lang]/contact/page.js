import ContactPage from '@/components/pages/ContactPage';
import { routeMetadata } from '@/lib/routes';

export async function generateMetadata({ params }) {
  const { lang } = await params;
  return routeMetadata('/contact', lang);
}

export default function Page() {
  return <ContactPage />;
}
