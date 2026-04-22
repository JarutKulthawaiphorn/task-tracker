'use client';

import { useRouter } from 'next/navigation';
import Icon from './icon';
import styles from './topbar.module.css';

interface TopbarProps {
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
  showSearch?: boolean;
}

/* Page topbar with title, optional search, and action slot */
export default function Topbar({ title, subtitle, actions, showSearch = true }: TopbarProps) {
  const router = useRouter();

  return (
    <header className={styles.topbar}>
      <div className={styles.titleBlock}>
        <h1 className={styles.title}>{title}</h1>
        {subtitle && <p className={styles.subtitle}>{subtitle}</p>}
      </div>

      {showSearch && (
        <div className={styles.searchWrap}>
          <span className={styles.searchIcon}>
            <Icon name="search" size={14} />
          </span>
          <input
            placeholder="Search..."
            className={styles.searchInput}
            onFocus={() => router.push('/search')}
            readOnly
          />
        </div>
      )}

      <div className={styles.bellWrap}>
        <Icon name="bell" size={18} />
        <span className={styles.bellDot} />
      </div>

      {actions && <div className={styles.actions}>{actions}</div>}
    </header>
  );
}
