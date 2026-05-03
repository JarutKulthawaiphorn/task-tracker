import Link from 'next/link';
import Icon from '@/components/icon';
import type { TaskPriority, UserBasic } from '@/types';
import styles from './board-toolbar.module.css';

export type ViewId = 'list' | 'board';
export type BoardDueFilter = 'all' | 'today' | 'upcoming' | 'overdue' | 'none';
export type BoardPriorityFilter = 'all' | TaskPriority;

export type BoardFilterState = {
  priority: BoardPriorityFilter;
  assigneeId: string;
  due: BoardDueFilter;
};

export type BoardToolbarProps = {
  projectName: string;
  view: ViewId;
  filters: BoardFilterState;
  users: UserBasic[];
  onViewChange: (id: ViewId) => void;
  onFilterChange: <Key extends keyof BoardFilterState>(key: Key, value: BoardFilterState[Key]) => void;
  onClearFilters: () => void;
};

const VIEW_OPTIONS: { id: ViewId; icon: string; label: string }[] = [
  { id: 'list', icon: 'list', label: 'List' },
  { id: 'board', icon: 'columns', label: 'Board' },
];

const PRIORITY_OPTIONS: { value: BoardPriorityFilter; label: string }[] = [
  { value: 'all', label: 'All priorities' },
  { value: 'low', label: 'Low' },
  { value: 'medium', label: 'Medium' },
  { value: 'high', label: 'High' },
  { value: 'urgent', label: 'Urgent' },
];

const DUE_OPTIONS: { value: BoardDueFilter; label: string }[] = [
  { value: 'all', label: 'Any due date' },
  { value: 'today', label: 'Due today' },
  { value: 'upcoming', label: 'Upcoming' },
  { value: 'overdue', label: 'Overdue' },
  { value: 'none', label: 'No due date' },
];

/* Breadcrumb + filter selects + view toggle for the project board */
export default function BoardToolbar({
  projectName,
  view,
  filters,
  users,
  onViewChange,
  onFilterChange,
  onClearFilters,
}: BoardToolbarProps) {
  const hasActiveFilter = Object.values(filters).some((value) => value !== 'all');

  return (
    <div className={styles.toolbar}>
      <Link href="/projects" className={styles.breadcrumbLink}>Projects</Link>
      <span className={styles.breadcrumbSep}>
        <Icon name="chevRight" size={12} color="var(--text-xs)" />
      </span>
      <span className={styles.breadcrumbCurrent}>{projectName}</span>

      <div className={styles.toolbarSpacer} />

      <FilterSelect
        label="Priority"
        value={filters.priority}
        onChange={(value) => onFilterChange('priority', value as BoardPriorityFilter)}
      >
        {PRIORITY_OPTIONS.map((option) => (
          <option key={option.value} value={option.value}>{option.label}</option>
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

      <FilterSelect
        label="Due"
        value={filters.due}
        onChange={(value) => onFilterChange('due', value as BoardDueFilter)}
      >
        {DUE_OPTIONS.map((option) => (
          <option key={option.value} value={option.value}>{option.label}</option>
        ))}
      </FilterSelect>

      {hasActiveFilter && (
        <button type="button" className={styles.clearBtn} onClick={onClearFilters}>
          Clear
        </button>
      )}

      <div className={styles.divider} />

      {VIEW_OPTIONS.map((v) => (
        <button
          key={v.id}
          type="button"
          onClick={() => onViewChange(v.id)}
          className={`${styles.viewBtn} ${view === v.id ? styles.viewBtnActive : ''}`}
        >
          <Icon name={v.icon} size={13} />
          {v.label}
        </button>
      ))}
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
