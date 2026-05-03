import AppShell from '@/components/app-shell';
import SearchView from '@/components/search/search-view';
import { requireAuth, getSearchTasks, getProjects, getUsersBasic } from '@/lib/queries';

/* Search page — fetches all tasks and projects from DB */
export default async function SearchPage() {
  const userId = await requireAuth();

  const [tasks, projects, users] = await Promise.all([
    getSearchTasks(userId),
    getProjects(userId),
    getUsersBasic(),
  ]);

  return (
    <AppShell title="Search">
      <SearchView tasks={tasks} projects={projects} users={users} />
    </AppShell>
  );
}
