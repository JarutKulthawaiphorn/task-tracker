import Icon from '@/components/icon';
import styles from './settings-nav.module.css';

export type WorkspaceTabId = 'general' | 'members' | 'billing';

export type SettingsNavProps = {
  activeTab: WorkspaceTabId;
  onTabChange: (id: WorkspaceTabId) => void;
};

const TABS: { id: WorkspaceTabId; label: string; icon: string }[] = [
  { id: 'general', label: 'General', icon: 'workspace' },
  { id: 'members', label: 'Members', icon: 'user' },
  { id: 'billing', label: 'Billing',  icon: 'calendar' },
];

/* Vertical sidebar navigation for workspace settings */
export default function SettingsNav({ activeTab, onTabChange }: SettingsNavProps) {
  return (
    <nav className={styles.subNav}>
      {TABS.map((tab) => (
        <button
          key={tab.id}
          onClick={() => onTabChange(tab.id)}
          className={`${styles.subNavItem} ${activeTab === tab.id ? styles.subNavItemActive : ''}`}
        >
          <Icon name={tab.icon} size={15} />
          {tab.label}
        </button>
      ))}
    </nav>
  );
}
