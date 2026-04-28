import Avatar from '@/components/avatar';
import PriorityBadge from '@/components/priority-badge';
import StatusBadge from '@/components/status-badge';
import Icon from '@/components/icon';
import type { Task, Project } from '@/types';
import styles from './search-results.module.css';

export type GroupedResult = {
  project: Project;
  tasks: Task[];
};

export type SearchResultsProps = {
  query: string;
  grouped: GroupedResult[];
  isEmpty: boolean;
  noResults: boolean;
  onOpenTask: (t: Task) => void;
};

/* Grouped search results with empty states */
export default function SearchResults({ query, grouped, isEmpty, noResults, onOpenTask }: SearchResultsProps) {
  if (isEmpty) {
    return (
      <div className={styles.emptyState}>
        <Icon name="search" size={36} color="var(--text-xs)" />
        <p className={styles.emptyTitle}>Search for tasks, projects, or comments</p>
        <p className={styles.emptyHint}>Try &quot;design tokens&quot; or &quot;PR review&quot;</p>
      </div>
    );
  }

  if (noResults) {
    return (
      <div className={styles.emptyState}>
        <Icon name="alert" size={36} color="var(--text-xs)" />
        <p className={styles.emptyTitle}>No results for &quot;{query}&quot;</p>
        <p className={styles.emptyHint}>Try different keywords or clear filters</p>
      </div>
    );
  }

  return (
    <>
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
                onClick={() => onOpenTask(task)}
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
                  {task.assignees.slice(0, 2).map((u, j) => (
                    <div key={u.id} style={{ marginLeft: j === 0 ? 0 : -5 }}>
                      <Avatar name={u.name} avatarUrl={u.avatarUrl} size={20} />
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </>
  );
}
