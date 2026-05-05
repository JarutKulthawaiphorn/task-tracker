import AppShell from '@/components/app-shell';
import NewTaskButton from '@/components/tasks/new-task-button';
import MyTasksView from '@/components/my-tasks/my-tasks-view';
import { requireAuth, getMyTasks, getProjects, getUsersBasic, getSidebarData } from '@/lib/queries';

/* My Tasks page - fetches real tasks, projects, and users from DB */
export default async function MyTasksPage() {
  const userId = await requireAuth();

  const [shellData, tasks, projects, users] = await Promise.all([
    getSidebarData(userId),
    getMyTasks(userId),
    getProjects(userId),
    getUsersBasic(userId),
  ]);

  return (
    <AppShell title="My Tasks" shellData={shellData} actions={<NewTaskButton projects={projects} />}>
      <MyTasksView tasks={tasks} projects={projects} users={users} />
    </AppShell>
  );
}
