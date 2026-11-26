import NotFound from '@/components/NotFound';

// Arabic is the default language; the client sets the English title on /en pages (Shell -> describeRoute).
export const metadata = { title: 'الصفحة غير موجودة · ميلا نايت', robots: { index: false } };

export default function NotFoundPage() {
  return <NotFound />;
}
