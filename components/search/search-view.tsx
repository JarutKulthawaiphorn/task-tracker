'use client';

import { useState } from 'react';
import TaskDetailPanel from '@/components/task-detail-panel';
import SearchBar from './search-bar';
import SearchFilters, { type FilterId } from './search-filters';
import SearchResults from './search-results';
import type { Task, Project } from '@/types';
import styles from './search-view.module.css';

export type SearchViewProps = {
  tasks: Task[];
  projects: Project[];
};

/* Orchestrates search state, filtering, and grouping */
export default function SearchView({ tasks, projects }: SearchViewProps) {
  const [query, setQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<FilterId>('all');
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);

  /* Filter tasks by query + status chip */
  const results = tasks.filter((t) => {
    const matchesQuery = !query || t.title.toLowerCase().includes(query.toLowerCase());
    const matchesFilter = activeFilter === 'all' || t.status === activeFilter;
    return matchesQuery && matchesFilter;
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
      <SearchFilters activeFilter={activeFilter} onFilterChange={setActiveFilter} />
      <SearchResults
        query={query}
        grouped={grouped}
        isEmpty={isEmpty}
        noResults={noResults}
        onOpenTask={setSelectedTask}
      />
      {selectedTask && (
        <TaskDetailPanel key={selectedTask.id} task={selectedTask} onClose={() => setSelectedTask(null)} />
      )}
    </div>
  );
}
