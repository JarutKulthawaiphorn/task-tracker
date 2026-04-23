import styles from './task-tabs.module.css';

export type TabId = 'all' | 'today' | 'upcoming' | 'overdue';

export type TaskTabsProps = {
  activeTab: TabId;
  overdueCount: number;
  onTabChange: (id: TabId) => void;
};

const TAB_LIST: { id: TabId; label: string }[] = [
  { id: 'all',      label: 'All' },
  { id: 'today',    label: 'Today' },
  { id: 'upcoming', label: 'Upcoming' },
  { id: 'overdue',  label: 'Overdue' },
];

/* Tab bar for switching between task views */
export default function TaskTabs({ activeTab, overdueCount, onTabChange }: TaskTabsProps) {
  return (
    <div className={styles.tabBar}>
      <div className={styles.tabs}>
        {TAB_LIST.map((tab) => (
          <button
            key={tab.id}
            onClick={() => onTabChange(tab.id)}
            className={`${styles.tab} ${activeTab === tab.id ? styles.tabActive : ''}`}
          >
            {tab.label}
            {tab.id === 'overdue' && overdueCount > 0 ? (
              <span className={styles.overdueBadge}>{overdueCount}</span>
            ) : null}
          </button>
        ))}
      </div>
    </div>
  );
}
