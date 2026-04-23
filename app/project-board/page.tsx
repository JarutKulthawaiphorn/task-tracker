import AppShell from '@/components/app-shell';
import Btn from '@/components/btn';
import ProjectBoardView from '@/components/project-board/project-board-view';
import { TASKS, PROJECTS } from '@/lib/data';

/* Project Board page — resolves project + tasks, passes to interactive view */
export default function ProjectBoardPage() {
  const project = PROJECTS[0];

  return (
    <AppShell
      title={project.name}
      subtitle={project.description}
      actions={
        <>
          <Btn variant="secondary" size="sm">Invite</Btn>
          <Btn icon="plus" size="sm">Add task</Btn>
        </>
      }
    >
      <ProjectBoardView project={project} tasks={TASKS} />
    </AppShell>
  );
}
