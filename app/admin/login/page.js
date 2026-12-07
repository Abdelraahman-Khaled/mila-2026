import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { COOKIE, readSession } from '@/lib/admin/auth';
import LoginForm from '@/components/admin/LoginForm';

export const dynamic = 'force-dynamic';

export default async function LoginPage() {
  if (readSession((await cookies()).get(COOKIE)?.value)) redirect('/admin');
  return (
    <main className="adm-login">
      <LoginForm />
    </main>
  );
}
