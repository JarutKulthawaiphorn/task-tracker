import styles from './app-page-loading.module.css';

interface AppPageLoadingProps {
  title?: string;
}

/* Route-level fallback shown immediately while a server-rendered page loads. */
export default function AppPageLoading({ title = 'Loading' }: AppPageLoadingProps) {
  return (
    <div className={styles.shell} aria-label={`${title} page loading`}>
      <aside className={styles.sidebar}>
        <div className={styles.logoRow}>
          <div className={styles.logoMark} />
          <div className={styles.logoText} />
        </div>
        <div className={styles.navList}>
          <div className={styles.navItem} />
          <div className={styles.navItem} />
          <div className={styles.navItem} />
        </div>
        <div className={styles.projectList}>
          <div className={styles.sectionLabel} />
          <div className={styles.projectItem} />
          <div className={styles.projectItem} />
          <div className={styles.projectItem} />
        </div>
        <div className={styles.sidebarFooter}>
          <div className={styles.navItem} />
          <div className={styles.userRow}>
            <div className={styles.avatar} />
            <div className={styles.userLines}>
              <div />
              <div />
            </div>
          </div>
        </div>
      </aside>

      <main className={styles.main}>
        <header className={styles.topbar}>
          <div>
            <p className={styles.kicker}>{title}</p>
            <div className={styles.titleLine} />
          </div>
          <div className={styles.actionLine} />
        </header>

        <div className={styles.content}>
          <div className={styles.statGrid}>
            <div className={styles.statCard} />
            <div className={styles.statCard} />
            <div className={styles.statCard} />
          </div>
          <div className={styles.bodyGrid}>
            <div className={styles.largePanel} />
            <div className={styles.sideStack}>
              <div className={styles.smallPanel} />
              <div className={styles.smallPanel} />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
