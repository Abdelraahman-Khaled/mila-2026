import HomePage from '@/components/home/HomePage';
import { routeMetadata } from '@/lib/routes';

export const metadata = routeMetadata('/');

export default function Page() {
  return <HomePage />;
}
