import PrivacyPage from '@/components/pages/PrivacyPage';
import { routeMetadata } from '@/lib/routes';

export async function generateMetadata({ params }) {
  const { lang } = await params;
  return routeMetadata('/privacy', lang);
}

export default async function Page({ params }) {
  const { lang } = await params;
  return <PrivacyPage lang={lang} />;
}
