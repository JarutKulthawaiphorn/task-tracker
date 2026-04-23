import AppShell from '@/components/app-shell';
import Btn from '@/components/btn';
import ProjectGrid from '@/components/projects/project-grid';
import { PROJECTS } from '@/lib/data';

/* Projects page — resolves project data, passes to grid component */
export default function ProjectsPage() {
  return (
    <AppShell title="Projects" actions={<Btn icon="plus">New project</Btn>}>
      <ProjectGrid projects={PROJECTS} />
    </AppShell>
  );
}
