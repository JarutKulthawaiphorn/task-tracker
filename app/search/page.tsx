'use client';

import { useState } from 'react';
import AppShell from '@/components/app-shell';
import Avatar from '@/components/avatar';
import PriorityBadge from '@/components/priority-badge';
import StatusBadge from '@/components/status-badge';
import Icon from '@/components/icon';
import TaskDetailPanel from '@/components/task-detail-panel';
import { TASKS, PROJECTS } from '@/lib/data';
import type { Task, TaskStatus } from '@/types';
import styles from './search.module.css';

type FilterId = 'all' | TaskStatus;

/* Search page — full-width search bar, filter chips, grouped results */
export default function SearchPage() {
  const [query, setQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<FilterId>('all');
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);

  const filters: { id: FilterId; label: string }[] = [
    { id: 'all',         label: 'All' },
    { id: 'todo',        label: 'To Do' },
    { id: 'in_progress', label: 'In Progress' },
    { id: 'done',        label: 'Done' },
  ];

  /* Filter tasks by query + status chip */
  const results = TASKS.filter((t) => {
    const matchesQuery = !query || t.title.toLowerCase().includes(query.toLowerCase());
    const matchesFilter = activeFilter === 'all' || t.status === activeFilter;
    return matchesQuery && matchesFilter;
  });

  /* Group results by project */
  const grouped = PROJECTS.map((p) => ({
    project: p,
    tasks: results.filter((t) => t.project === p.id),
  })).filter((g) => g.tasks.length > 0);

  const isEmpty = !query && results.length === 0;
  const noResults = query && results.length === 0;

  return (
    <AppShell title="Search" showSearch={false}>
      <div className={styles.content}>
        {/* Big search bar */}
        <div className={styles.searchWrap}>
          <span className={styles.searchIcon}>
            <Icon name="search" size={18} />
          </span>
          <input
            autoFocus
            placeholder="Search tasks, projects, comments…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className={styles.searchInput}
          />
          {query && (
            <button className={styles.clearBtn} onClick={() => setQuery('')}>
              <Icon name="x" size={16} />
            </button>
          )}
        </div>

        {/* Filter chips */}
        <div className={styles.chips}>
          {filters.map((f) => (
            <button
              key={f.id}
              onClick={() => setActiveFilter(f.id)}
              className={`${styles.chip} ${activeFilter === f.id ? styles.chipActive : ''}`}
            >
              {f.label}
            </button>
          ))}
          <button className={styles.chip}>Priority ▾</button>
          <button className={styles.chip}>Due date ▾</button>
        </div>

        {/* Empty state — no query */}
        {isEmpty && (
          <div className={styles.emptyState}>
            <Icon name="search" size={36} color="var(--text-xs)" />
            <p className={styles.emptyTitle}>Search for tasks, projects, or comments</p>
            <p className={styles.emptyHint}>Try &quot;design tokens&quot; or &quot;PR review&quot;</p>
          </div>
        )}

        {/* Empty state — no results */}
        {noResults && (
          <div className={styles.emptyState}>
            <Icon name="alert" size={36} color="var(--text-xs)" />
            <p className={styles.emptyTitle}>No results for &quot;{query}&quot;</p>
            <p className={styles.emptyHint}>Try different keywords or clear filters</p>
          </div>
        )}

        {/* Grouped results */}
        {grouped.map(({ project, tasks }) => (
          <div key={project.id} className={styles.group}>
            <div className={styles.groupHeader}>
              <span className={styles.groupDot} style={{ background: project.color }} />
              <span className={styles.groupName}>{project.name}</span>
              <span className={styles.groupCount}>{tasks.length}</span>
            </div>
            <div className={styles.resultCard}>
              {tasks.map((task, i) => (
                <div
                  key={task.id}
                  className={styles.resultRow}
                  style={{ borderBottom: i < tasks.length - 1 ? '1px solid var(--border)' : 'none' }}
                  onClick={() => setSelectedTask(task)}
                >
                  <div
                    className={styles.checkbox}
                    style={{
                      borderColor: task.status === 'done' ? 'var(--success)' : 'var(--border)',
                      background: task.status === 'done' ? 'var(--success)' : 'transparent',
                    }}
                    onClick={(e) => e.stopPropagation()}
                  >
                    {task.status === 'done' && <Icon name="check" size={9} color="#fff" />}
                  </div>
                  <span
                    className={styles.resultTitle}
                    style={{
                      color: task.status === 'done' ? 'var(--text-muted)' : 'var(--text)',
                      textDecoration: task.status === 'done' ? 'line-through' : 'none',
                    }}
                  >
                    {task.title}
                  </span>
                  <PriorityBadge priority={task.priority} />
                  <span
                    className={styles.dueDate}
                    style={{ color: task.overdue ? 'var(--danger)' : 'var(--text-xs)' }}
                  >
                    {task.dueDate}
                  </span>
                  <StatusBadge status={task.status} />
                  <div className={styles.assignees}>
                    {task.assignees.slice(0, 2).map((uid, j) => (
                      <div key={uid} style={{ marginLeft: j === 0 ? 0 : -5 }}>
                        <Avatar userId={uid} size={20} />
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {selectedTask && (
        <TaskDetailPanel task={selectedTask} onClose={() => setSelectedTask(null)} />
      )}
    </AppShell>
  );
}
