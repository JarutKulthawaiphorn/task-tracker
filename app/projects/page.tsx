import AppShell from '@/components/app-shell';
import NewProjectButton from '@/components/projects/new-project-button';
import ProjectGrid from '@/components/projects/project-grid';
import { requireAuth, getProjects } from '@/lib/queries';

/* Projects page — fetches real projects from DB */
export default async function ProjectsPage() {
  const userId = await requireAuth();
  const projects = await getProjects(userId);

  return (
    <AppShell title="Projects" actions={<NewProjectButton />}>
      <ProjectGrid projects={projects} />
    </AppShell>
  );
}
