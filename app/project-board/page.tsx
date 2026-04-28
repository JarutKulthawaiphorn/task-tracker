import { redirect } from 'next/navigation';
import AppShell from '@/components/app-shell';
import Btn from '@/components/btn';
import ProjectBoardView from '@/components/project-board/project-board-view';
import { requireAuth, getProjectForUser, getUsersBasic } from '@/lib/queries';

/* Project Board page — loads a specific project by ?id= query param */
export default async function ProjectBoardPage({
  searchParams,
}: {
  searchParams: Promise<{ id?: string }>;
}) {
  const userId = await requireAuth();
  const { id } = await searchParams;

  if (!id) redirect('/projects');

  const [result, users] = await Promise.all([
    getProjectForUser(id, userId),
    getUsersBasic(),
  ]);

  if (!result) redirect('/projects');

  const { project, tasks } = result;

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
      <ProjectBoardView project={project} tasks={tasks} users={users} />
    </AppShell>
  );
}
