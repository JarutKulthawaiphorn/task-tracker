import AppShell from '@/components/app-shell';
import SearchView from '@/components/search/search-view';
import { requireAuth, getSearchTasks, getProjects, getUsersBasic, getSidebarData } from '@/lib/queries';

/* Search page — fetches all tasks and projects from DB */
export default async function SearchPage() {
  const userId = await requireAuth();

  const [shellData, tasks, projects, users] = await Promise.all([
    getSidebarData(userId),
    getSearchTasks(userId),
    getProjects(userId),
    getUsersBasic(userId),
  ]);

  return (
    <AppShell title="Search" shellData={shellData}>
      <SearchView tasks={tasks} projects={projects} users={users} />
    </AppShell>
  );
}
