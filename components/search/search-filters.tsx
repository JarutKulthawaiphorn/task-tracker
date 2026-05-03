import type { TaskPriority, TaskStatus } from '@/types';
import styles from './search-filters.module.css';

export type SearchDueFilter = 'all' | 'today' | 'upcoming' | 'overdue' | 'none';
export type SearchStatusFilter = 'all' | TaskStatus;
export type SearchPriorityFilter = 'all' | TaskPriority;

export type SearchFilterState = {
  status: SearchStatusFilter;
  priority: SearchPriorityFilter;
  due: SearchDueFilter;
};

export type SearchFiltersProps = {
  filters: SearchFilterState;
  onFilterChange: <Key extends keyof SearchFilterState>(key: Key, value: SearchFilterState[Key]) => void;
  onClearFilters: () => void;
};

const STATUS_OPTIONS: { value: SearchStatusFilter; label: string }[] = [
  { value: 'all', label: 'All statuses' },
  { value: 'todo', label: 'To Do' },
  { value: 'in_progress', label: 'In Progress' },
  { value: 'done', label: 'Done' },
  { value: 'archived', label: 'Archived' },
];

const PRIORITY_OPTIONS: { value: SearchPriorityFilter; label: string }[] = [
  { value: 'all', label: 'All priorities' },
  { value: 'low', label: 'Low' },
  { value: 'medium', label: 'Medium' },
  { value: 'high', label: 'High' },
  { value: 'urgent', label: 'Urgent' },
];

const DUE_OPTIONS: { value: SearchDueFilter; label: string }[] = [
  { value: 'all', label: 'Any due date' },
  { value: 'today', label: 'Due today' },
  { value: 'upcoming', label: 'Upcoming' },
  { value: 'overdue', label: 'Overdue' },
  { value: 'none', label: 'No due date' },
];

/* Search filter controls */
export default function SearchFilters({ filters, onFilterChange, onClearFilters }: SearchFiltersProps) {
  const hasActiveFilter = Object.values(filters).some((value) => value !== 'all');

  return (
    <div className={styles.chips}>
      <FilterSelect
        label="Status"
        value={filters.status}
        onChange={(value) => onFilterChange('status', value as SearchStatusFilter)}
      >
        {STATUS_OPTIONS.map((option) => (
          <option key={option.value} value={option.value}>{option.label}</option>
        ))}
      </FilterSelect>

      <FilterSelect
        label="Priority"
        value={filters.priority}
        onChange={(value) => onFilterChange('priority', value as SearchPriorityFilter)}
      >
        {PRIORITY_OPTIONS.map((option) => (
          <option key={option.value} value={option.value}>{option.label}</option>
        ))}
      </FilterSelect>

      <FilterSelect
        label="Due"
        value={filters.due}
        onChange={(value) => onFilterChange('due', value as SearchDueFilter)}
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
      <select className={styles.select} value={value} onChange={(event) => onChange(event.target.value)}>
        {children}
      </select>
    </label>
  );
}
