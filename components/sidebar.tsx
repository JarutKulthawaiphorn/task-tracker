'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import Icon from './icon';
import Avatar from './avatar';
import { PROJECTS } from '@/lib/data';
import styles from './sidebar.module.css';

/* Main left navigation sidebar */
export default function Sidebar() {
  const pathname = usePathname();

  const mainNav = [
    { href: '/dashboard',  label: 'Dashboard', icon: 'home' },
    { href: '/my-tasks',   label: 'My Tasks',  icon: 'checkSquare' },
    // { href: '/inbox',      label: 'Inbox',     icon: 'inbox', badge: 3 },
    { href: '/search',     label: 'Search',    icon: 'search' },
  ];

  return (
    <aside className={styles.sidebar}>
      {/* Logo */}
      <div className={styles.logo}>
        <div className={styles.logoIcon}>
          <Icon name="checkSquare" size={14} color="#fff" />
        </div>
        <span className={styles.logoText}>Taskr</span>
      </div>

      {/* Main nav */}
      <nav className={styles.mainNav}>
        {mainNav.map((item) => {
          const active = pathname === item.href || pathname.startsWith(item.href + '/');
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`${styles.navItem} ${active ? styles.navItemActive : ''}`}
            >
              <Icon name={item.icon} size={15} />
              <span className={styles.navLabel}>{item.label}</span>
              {/* {item.badge && (
                <span className={styles.badge}>{item.badge}</span>
              )} */}
            </Link>
          );
        })}
      </nav>

      {/* Projects section */}
      <div className={styles.projectsSection}>
        <div className={styles.projectsHeader}>
          <span className={styles.projectsLabel}>Projects</span>
          <Link href="/projects" className={styles.projectsPlus}>
            <Icon name="plus" size={14} />
          </Link>
        </div>

        {PROJECTS.map((p) => {
          const active = pathname === `/project-board?id=${p.id}`;
          return (
            <Link
              key={p.id}
              href="/projects"
              className={`${styles.navItem} ${active ? styles.navItemActive : ''}`}
            >
              <span className={styles.projectDot} style={{ background: p.color }} />
              <span className={styles.projectName}>{p.name}</span>
              <span className={styles.projectCount}>{p.taskCount}</span>
            </Link>
          );
        })}

        <Link href="/projects" className={styles.allProjects}>z
          <Icon name="plus" size={13} />
          All projects
        </Link>
      </div>

      <div className={styles.spacer} />

      {/* Settings + user row */}
      <div className={styles.bottomSection}>
        <Link
          href="/profile-settings"
          className={`${styles.navItem} ${pathname === '/profile-settings' ? styles.navItemActive : ''}`}
        >
          <Icon name="settings" size={15} />
          <span className={styles.navLabel}>Settings</span>
        </Link>

        <Link href="/profile-settings" className={styles.userRow}>
          <Avatar userId="u1" size={26} />
          <div className={styles.userInfo}>
            <div className={styles.userName}>Alex Kim</div>
            <div className={styles.userEmail}>alex@taskr.io</div>
          </div>
        </Link>
      </div>
    </aside>
  );
}
