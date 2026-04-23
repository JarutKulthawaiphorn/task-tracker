import type { TaskStatus } from '@/types';
import styles from './search-filters.module.css';

export type FilterId = 'all' | TaskStatus;

export type SearchFiltersProps = {
  activeFilter: FilterId;
  onFilterChange: (id: FilterId) => void;
};

const STATUS_FILTERS: { id: FilterId; label: string }[] = [
  { id: 'all',         label: 'All' },
  { id: 'todo',        label: 'To Do' },
  { id: 'in_progress', label: 'In Progress' },
  { id: 'done',        label: 'Done' },
];

/* Status filter chips for the search page */
export default function SearchFilters({ activeFilter, onFilterChange }: SearchFiltersProps) {
  return (
    <div className={styles.chips}>
      {STATUS_FILTERS.map((f) => (
        <button
          key={f.id}
          onClick={() => onFilterChange(f.id)}
          className={`${styles.chip} ${activeFilter === f.id ? styles.chipActive : ''}`}
        >
          {f.label}
        </button>
      ))}
      <button className={styles.chip}>Priority ▾</button>
      <button className={styles.chip}>Due date ▾</button>
    </div>
  );
}
