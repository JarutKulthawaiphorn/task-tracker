import AppShell from '@/components/app-shell';
import SearchView from '@/components/search/search-view';
import { TASKS, PROJECTS } from '@/lib/data';

/* Search page — resolves task and project data, passes to interactive view */
export default function SearchPage() {
  return (
    <AppShell title="Search" showSearch={false}>
      <SearchView tasks={TASKS} projects={PROJECTS} />
    </AppShell>
  );
}
