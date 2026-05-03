'use client';

import styles from './topbar.module.css';

interface TopbarProps {
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
}

/* Page topbar with title, optional search, and action slot */
export default function Topbar({ title, subtitle, actions }: TopbarProps) {
  return (
    <header className={styles.topbar}>
      <div className={styles.titleBlock}>
        <h1 className={styles.title}>{title}</h1>
        {subtitle && <p className={styles.subtitle}>{subtitle}</p>}
      </div>

      {actions && <div className={styles.actions}>{actions}</div>}
    </header>
  );
}
