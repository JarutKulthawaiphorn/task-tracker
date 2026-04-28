import { redirect } from 'next/navigation';
import { auth } from '@/lib/auth';
import { getSidebarData } from '@/lib/queries';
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

/* Main authenticated layout — fetches sidebar data, renders sidebar + topbar + content */
export default async function AppShell({
  title,
  subtitle,
  actions,
  showSearch = true,
  children,
}: AppShellProps) {
  const session = await auth();
  if (!session?.user?.id) redirect('/login');

  const { user, projects } = await getSidebarData(session.user.id);

  return (
    <div className={styles.shell}>
      <Sidebar user={user} projects={projects} />
      <div className={styles.main}>
        <Topbar title={title} subtitle={subtitle} actions={actions} showSearch={showSearch} />
        <div className={styles.content}>{children}</div>
      </div>
    </div>
  );
}
