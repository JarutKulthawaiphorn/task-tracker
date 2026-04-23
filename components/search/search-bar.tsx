import Icon from '@/components/icon';
import styles from './search-bar.module.css';

export type SearchBarProps = {
  query: string;
  onQueryChange: (q: string) => void;
};

/* Full-width search input with clear button */
export default function SearchBar({ query, onQueryChange }: SearchBarProps) {
  return (
    <div className={styles.searchWrap}>
      <span className={styles.searchIcon}>
        <Icon name="search" size={18} />
      </span>
      <input
        autoFocus
        placeholder="Search tasks, projects, comments…"
        value={query}
        onChange={(e) => onQueryChange(e.target.value)}
        className={styles.searchInput}
      />
      {query && (
        <button className={styles.clearBtn} onClick={() => onQueryChange('')}>
          <Icon name="x" size={16} />
        </button>
      )}
    </div>
  );
}
