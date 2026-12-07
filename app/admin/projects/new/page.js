import { requireAdminPage } from '@/lib/admin/auth';
import { CATEGORIES } from '@/lib/i18n';
import { SECTORS } from '@/lib/data';
import AdminBar from '@/components/admin/AdminBar';
import ProjectForm from '@/components/admin/ProjectForm';

export const dynamic = 'force-dynamic';

export default async function NewProject() {
  await requireAdminPage();
  return (
    <>
      <AdminBar back />
      <main className="adm-main">
        <h1>New project</h1>
        <ProjectForm categories={CATEGORIES} sectors={SECTORS.map(({ id, name }) => ({ id, name }))} />
      </main>
    </>
  );
}
