import PlaybookIndex from '@/components/pages/PlaybookIndex';
import FinalCta from '@/components/FinalCta';
import { routeMetadata } from '@/lib/routes';

export const metadata = routeMetadata('/playbook');

export default function Page() {
  return (
    <>
      <PlaybookIndex />
      <FinalCta />
    </>
  );
}
