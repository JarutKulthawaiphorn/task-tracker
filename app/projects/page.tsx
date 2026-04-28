import AppShell from '@/components/app-shell';
import Btn from '@/components/btn';
import ProjectGrid from '@/components/projects/project-grid';
import { requireAuth, getProjects } from '@/lib/queries';

/* Projects page — fetches real projects from DB */
export default async function ProjectsPage() {
  const userId = await requireAuth();
  const projects = await getProjects(userId);

  return (
    <AppShell title="Projects" actions={<Btn icon="plus">New project</Btn>}>
      <ProjectGrid projects={projects} />
    </AppShell>
  );
}
