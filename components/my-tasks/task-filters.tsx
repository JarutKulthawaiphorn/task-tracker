import styles from './task-filters.module.css';

const FILTERS = ['Status ▾', 'Priority ▾', 'Due date ▾', 'Project ▾', 'Assignee ▾'];

/* Filter button row for narrowing tasks by field */
export default function TaskFilters() {
  return (
    <div className={styles.filters}>
      {FILTERS.map((f) => (
        <button key={f} className={styles.filterBtn}>{f}</button>
      ))}
    </div>
  );
}
