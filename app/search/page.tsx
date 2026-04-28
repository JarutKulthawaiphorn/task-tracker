import AppShell from '@/components/app-shell';
import SearchView from '@/components/search/search-view';
import { requireAuth, getSearchTasks, getProjects } from '@/lib/queries';

/* Search page — fetches all tasks and projects from DB */
export default async function SearchPage() {
  const userId = await requireAuth();

  const [tasks, projects] = await Promise.all([
    getSearchTasks(userId),
    getProjects(userId),
  ]);

  return (
    <AppShell title="Search" showSearch={false}>
      <SearchView tasks={tasks} projects={projects} />
    </AppShell>
  );
}
