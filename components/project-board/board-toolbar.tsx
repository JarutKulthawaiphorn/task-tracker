import Link from 'next/link';
import Icon from '@/components/icon';
import styles from './board-toolbar.module.css';

export type ViewId = 'list' | 'board' | 'calendar';

export type BoardToolbarProps = {
  projectName: string;
  view: ViewId;
  onViewChange: (id: ViewId) => void;
};

const VIEW_OPTIONS: { id: ViewId; icon: string; label: string }[] = [
  { id: 'list',     icon: 'list',     label: 'List' },
  { id: 'board',    icon: 'columns',  label: 'Board' },
  { id: 'calendar', icon: 'calendar', label: 'Cal' },
];

const FILTERS = ['Priority ▾', 'Assignee ▾', 'Due date ▾'];

/* Breadcrumb + filter buttons + view toggle for the project board */
export default function BoardToolbar({ projectName, view, onViewChange }: BoardToolbarProps) {
  return (
    <div className={styles.toolbar}>
      <Link href="/projects" className={styles.breadcrumbLink}>Projects</Link>
      <span className={styles.breadcrumbSep}>
        <Icon name="chevRight" size={12} color="var(--text-xs)" />
      </span>
      <span className={styles.breadcrumbCurrent}>{projectName}</span>

      <div className={styles.toolbarSpacer} />

      {FILTERS.map((f, i) => (
        <button key={i} className={styles.filterBtn}>{f}</button>
      ))}

      <div className={styles.divider} />

      {VIEW_OPTIONS.map((v, i) => (
        <button
          key={i}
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
