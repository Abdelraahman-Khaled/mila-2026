import { notFound } from 'next/navigation';
import { requireAdminPage } from '@/lib/admin/auth';
import { getProject } from '@/lib/admin/works';
import { CATEGORIES } from '@/lib/i18n';
import { SECTORS } from '@/lib/data';
import AdminBar from '@/components/admin/AdminBar';
import ProjectForm from '@/components/admin/ProjectForm';
import MediaManager from '@/components/admin/MediaManager';

export const dynamic = 'force-dynamic';

export default async function EditProject({ params }) {
  await requireAdminPage();
  const id = Number((await params).id);
  const project = Number.isInteger(id) && id > 0 ? await getProject(id) : null;
  if (!project) notFound();
  return (
    <>
      <AdminBar back />
      <main className="adm-main">
        <h1>
          {project.name} {project.nameAr && <span className="adm-ar">{project.nameAr}</span>}
        </h1>
        <p className="adm-sub">
          <a href={`/en/work/${project.slug}`} target="_blank" rel="noreferrer">View on site ↗</a>
          {project.caseStudy && <span className="adm-note">This slug feeds a written case study; keep it unchanged.</span>}
        </p>
        <ProjectForm project={project} categories={CATEGORIES} sectors={SECTORS.map(({ id, name }) => ({ id, name }))} />
        <MediaManager project={project} />
      </main>
    </>
  );
}
