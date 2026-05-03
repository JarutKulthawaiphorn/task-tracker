import type { Project, TaskPriority, TaskStatus, UserBasic } from '@/types';
import styles from './task-filters.module.css';

export type DueFilter = 'all' | 'today' | 'upcoming' | 'overdue' | 'none';
export type StatusFilter = 'all' | TaskStatus;
export type PriorityFilter = 'all' | TaskPriority;

export type TaskFilterState = {
  status: StatusFilter;
  priority: PriorityFilter;
  due: DueFilter;
  projectId: string;
  assigneeId: string;
};

export type TaskFiltersProps = {
  filters: TaskFilterState;
  projects: Project[];
  users: UserBasic[];
  onFilterChange: <Key extends keyof TaskFilterState>(key: Key, value: TaskFilterState[Key]) => void;
  onClearFilters: () => void;
};

const STATUS_OPTIONS: { value: StatusFilter; label: string }[] = [
  { value: 'all', label: 'All statuses' },
  { value: 'todo', label: 'To Do' },
  { value: 'in_progress', label: 'In Progress' },
  { value: 'done', label: 'Done' },
  { value: 'archived', label: 'Archived' },
];

const PRIORITY_OPTIONS: { value: PriorityFilter; label: string }[] = [
  { value: 'all', label: 'All priorities' },
  { value: 'low', label: 'Low' },
  { value: 'medium', label: 'Medium' },
  { value: 'high', label: 'High' },
  { value: 'urgent', label: 'Urgent' },
];

const DUE_OPTIONS: { value: DueFilter; label: string }[] = [
  { value: 'all', label: 'Any due date' },
  { value: 'today', label: 'Due today' },
  { value: 'upcoming', label: 'Upcoming' },
  { value: 'overdue', label: 'Overdue' },
  { value: 'none', label: 'No due date' },
];

/* Filter row for narrowing tasks by field */
export default function TaskFilters({
  filters,
  projects,
  users,
  onFilterChange,
  onClearFilters,
}: TaskFiltersProps) {
  const hasActiveFilter = Object.values(filters).some((value) => value !== 'all');

  return (
    <div className={styles.filters}>
      <FilterSelect
        label="Status"
        value={filters.status}
        onChange={(value) => onFilterChange('status', value as StatusFilter)}
      >
        {STATUS_OPTIONS.map((option) => (
          <option key={option.value} value={option.value}>{option.label}</option>
        ))}
      </FilterSelect>

      <FilterSelect
        label="Priority"
        value={filters.priority}
        onChange={(value) => onFilterChange('priority', value as PriorityFilter)}
      >
        {PRIORITY_OPTIONS.map((option) => (
          <option key={option.value} value={option.value}>{option.label}</option>
        ))}
      </FilterSelect>

      <FilterSelect
        label="Due"
        value={filters.due}
        onChange={(value) => onFilterChange('due', value as DueFilter)}
      >
        {DUE_OPTIONS.map((option) => (
          <option key={option.value} value={option.value}>{option.label}</option>
        ))}
      </FilterSelect>

      <FilterSelect
        label="Project"
        value={filters.projectId}
        onChange={(value) => onFilterChange('projectId', value)}
      >
        <option value="all">All projects</option>
        {projects.map((project) => (
          <option key={project.id} value={project.id}>{project.name}</option>
        ))}
      </FilterSelect>

      <FilterSelect
        label="Assignee"
        value={filters.assigneeId}
        onChange={(value) => onFilterChange('assigneeId', value)}
      >
        <option value="all">All assignees</option>
        {users.map((user) => (
          <option key={user.id} value={user.id}>{user.name}</option>
        ))}
      </FilterSelect>

      {hasActiveFilter && (
        <button type="button" className={styles.clearBtn} onClick={onClearFilters}>
          Clear
        </button>
      )}
    </div>
  );
}

function FilterSelect({
  label,
  value,
  onChange,
  children,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  children: React.ReactNode;
}) {
  return (
    <label className={styles.filterField}>
      <span className={styles.filterLabel}>{label}</span>
      <select className={styles.filterSelect} value={value} onChange={(event) => onChange(event.target.value)}>
        {children}
      </select>
    </label>
  );
}
