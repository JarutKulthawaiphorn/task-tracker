import Sidebar from './sidebar';
import Topbar from './topbar';
import styles from './app-shell.module.css';

interface AppShellProps {
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
  showSearch?: boolean;
  children: React.ReactNode;
}

/* Main authenticated layout — sidebar + topbar + scrollable content */
export default function AppShell({
  title,
  subtitle,
  actions,
  showSearch = true,
  children,
}: AppShellProps) {
  return (
    <div className={styles.shell}>
      <Sidebar />
      <div className={styles.main}>
        <Topbar title={title} subtitle={subtitle} actions={actions} showSearch={showSearch} />
        <div className={styles.content}>{children}</div>
      </div>
    </div>
  );
}
