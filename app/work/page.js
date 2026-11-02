import WorkIndex from '@/components/pages/WorkIndex';
import { routeMetadata } from '@/lib/routes';

export const metadata = routeMetadata('/work');

export default function Page() {
  return <WorkIndex />;
}
