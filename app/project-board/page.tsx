import { redirect } from 'next/navigation';
import AppShell from '@/components/app-shell';
import NewTaskButton from '@/components/tasks/new-task-button';
import ProjectBoardView from '@/components/project-board/project-board-view';
import { requireAuth, getProjectForUser, getUsersBasic, getSidebarData } from '@/lib/queries';

/* Project Board page — loads a specific project by ?id= query param. ?taskId= opens that task's detail panel. */
export default async function ProjectBoardPage({
  searchParams,
}: {
  searchParams: Promise<{ id?: string; taskId?: string }>;
}) {
  const userId = await requireAuth();
  const { id, taskId } = await searchParams;

  if (!id) redirect('/projects');

  const [shellData, result, users] = await Promise.all([
    getSidebarData(userId),
    getProjectForUser(id, userId),
    getUsersBasic(userId),
  ]);

  if (!result) redirect('/projects');

  const { project, tasks } = result;

  return (
    <AppShell
      title={project.name}
      subtitle={project.description}
      shellData={shellData}
      actions={
        <NewTaskButton projects={[project]} defaultProjectId={project.id} size="sm" label="Add task" />
      }
    >
      <ProjectBoardView project={project} tasks={tasks} users={users} initialTaskId={taskId ?? null} />
    </AppShell>
  );
}
