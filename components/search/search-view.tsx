'use client';

import { useState } from 'react';
import TaskDetailPanel from '@/components/task-detail-panel';
import SearchBar from './search-bar';
import SearchFilters, { type SearchFilterState } from './search-filters';
import SearchResults from './search-results';
import type { Task, Project, UserBasic } from '@/types';
import styles from './search-view.module.css';

export type SearchViewProps = {
  tasks: Task[];
  projects: Project[];
  users: UserBasic[];
};

/* Orchestrates search state, filtering, and grouping */
export default function SearchView({ tasks, projects, users }: SearchViewProps) {
  const [query, setQuery] = useState('');
  const [filters, setFilters] = useState<SearchFilterState>({
    status: 'all',
    priority: 'all',
    due: 'all',
  });
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const now = new Date();
  const todayInput = [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, '0'),
    String(now.getDate()).padStart(2, '0'),
  ].join('-');

  const results = tasks.filter((t) => {
    const lowerQuery = query.toLowerCase();
    const project = projects.find((item) => item.id === t.project);
    const matchesQuery =
      !lowerQuery ||
      t.title.toLowerCase().includes(lowerQuery) ||
      t.description.toLowerCase().includes(lowerQuery) ||
      project?.name.toLowerCase().includes(lowerQuery);

    if (!matchesQuery) return false;
    if (filters.status !== 'all' && t.status !== filters.status) return false;
    if (filters.priority !== 'all' && t.priority !== filters.priority) return false;
    if (filters.due === 'today' && t.dueDateInput !== todayInput) return false;
    if (filters.due === 'upcoming' && (!t.dueDateInput || t.overdue || t.dueDateInput === todayInput)) return false;
    if (filters.due === 'overdue' && !t.overdue) return false;
    if (filters.due === 'none' && t.dueDateInput) return false;
    return true;
  });

  /* Group results by project */
  const grouped = projects
    .map((p) => ({ project: p, tasks: results.filter((t) => t.project === p.id) }))
    .filter((g) => g.tasks.length > 0);

  const isEmpty = !query && results.length === 0;
  const noResults = !!query && results.length === 0;

  return (
    <div className={styles.content}>
      <SearchBar query={query} onQueryChange={setQuery} />
      <SearchFilters
        filters={filters}
        onFilterChange={(key, value) => setFilters((current) => ({ ...current, [key]: value }))}
        onClearFilters={() => setFilters({ status: 'all', priority: 'all', due: 'all' })}
      />
      <SearchResults
        query={query}
        grouped={grouped}
        isEmpty={isEmpty}
        noResults={noResults}
        onOpenTask={setSelectedTask}
      />
      {selectedTask && (
        <TaskDetailPanel
          key={selectedTask.id}
          task={selectedTask}
          onClose={() => setSelectedTask(null)}
          projects={projects}
          users={users}
        />
      )}
    </div>
  );
}
