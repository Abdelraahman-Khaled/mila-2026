import { requireAdminPage } from '@/lib/admin/auth';
import { listProjects } from '@/lib/admin/works';
import AdminBar from '@/components/admin/AdminBar';
import ProjectList from '@/components/admin/ProjectList';

export const dynamic = 'force-dynamic';

export default async function AdminHome() {
  await requireAdminPage();
  const projects = await listProjects();
  return (
    <>
      <AdminBar />
      <main className="adm-main">
        <ProjectList initial={projects} />
      </main>
    </>
  );
}
