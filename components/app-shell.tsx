import Sidebar from './sidebar';
import Topbar from './topbar';
import styles from './app-shell.module.css';

export interface AppShellData {
  user: {
    name: string;
    email: string;
    avatarUrl: string | null;
  };
  projects: {
    id: string;
    name: string;
    color: string;
    taskCount: number;
  }[];
}

interface AppShellProps {
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
  shellData: AppShellData;
  children: React.ReactNode;
}

/* Main authenticated layout. Pages pass data in so route work can run in parallel. */
export default function AppShell({
  title,
  subtitle,
  actions,
  shellData,
  children,
}: AppShellProps) {
  return (
    <div className={styles.shell}>
      <Sidebar user={shellData.user} projects={shellData.projects} />
      <div className={styles.main}>
        <Topbar title={title} subtitle={subtitle} actions={actions} />
        <div className={styles.content}>{children}</div>
      </div>
    </div>
  );
}
