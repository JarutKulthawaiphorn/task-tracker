import Link from 'next/link';
import AppShell from '@/components/app-shell';
import Avatar from '@/components/avatar';
import PriorityBadge from '@/components/priority-badge';
import StatusBadge from '@/components/status-badge';
import Icon from '@/components/icon';
import Btn from '@/components/btn';
import { TASKS, PROJECTS, USERS } from '@/lib/data';
import styles from './dashboard.module.css';

/* Dashboard page — stats, recent tasks, projects, activity */
export default function DashboardPage() {
  const open = TASKS.filter((t) => t.status !== 'done').length;
  const overdue = TASKS.filter((t) => t.overdue).length;
  const done = TASKS.filter((t) => t.status === 'done').length;
  const recent = TASKS.slice(0, 5);

  const recentActivity = [
    { userId: 'u2', action: 'completed "Color tokens"',        time: '2h ago' },
    { userId: 'u3', action: 'commented on "Onboarding copy"',  time: '3h ago' },
    { userId: 'u1', action: 'created "Fix nav bug"',           time: '4h ago' },
    { userId: 'u4', action: 'joined Marketing Site',           time: '1d ago' },
  ];

  return (
    <AppShell
      title="Dashboard"
      subtitle="Mon, Apr 21, 2026"
      actions={
        <Link href="/my-tasks">
          <Btn icon="plus">New task</Btn>
        </Link>
      }
    >
      <div className={styles.content}>
        {/* Greeting */}
        <div className={styles.greeting}>
          <h2 className={styles.greetingTitle}>Good morning, Alex 👋</h2>
          <p className={styles.greetingSub}>Here&apos;s what needs your attention today.</p>
        </div>

        {/* Stats row */}
        <div className={styles.stats}>
          <StatCard label="Open tasks"          value={open}   color="var(--primary)" sub={`across ${PROJECTS.length} projects`} />
          <StatCard label="Overdue"             value={overdue} color="var(--danger)"  sub="need attention" />
          <StatCard label="Completed this week" value={done}   color="var(--success)" sub="great progress!" />
          <StatCard label="Due today"           value={2}      color="var(--warn)"    sub="Apr 21" />
        </div>

        {/* Two-column grid */}
        <div className={styles.grid}>
          {/* My tasks table */}
          <div className={styles.card}>
            <div className={styles.cardHeader}>
              <span className={styles.cardTitle}>My tasks</span>
              <Link href="/my-tasks" className={styles.viewAll}>View all →</Link>
            </div>
            <table className={styles.table}>
              <thead>
                <tr className={styles.thead}>
                  {['Task', 'Project', 'Priority', 'Due', 'Status'].map((h) => (
                    <th key={h} className={styles.th}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {recent.map((task) => {
                  const proj = PROJECTS.find((p) => p.id === task.project);
                  return (
                    <tr key={task.id} className={styles.tr}>
                      <td className={styles.td}>
                        <div className={styles.taskCell}>
                          <div
                            className={styles.checkbox}
                            style={{
                              borderColor: task.status === 'done' ? 'var(--success)' : 'var(--border)',
                              background: task.status === 'done' ? 'var(--success)' : 'transparent',
                            }}
                          >
                            {task.status === 'done' && <Icon name="check" size={9} color="#fff" />}
                          </div>
                          <span
                            className={styles.taskTitle}
                            style={{
                              color: task.status === 'done' ? 'var(--text-muted)' : 'var(--text)',
                              textDecoration: task.status === 'done' ? 'line-through' : 'none',
                            }}
                          >
                            {task.title}
                          </span>
                        </div>
                      </td>
                      <td className={styles.td}>
                        <div className={styles.projectCell}>
                          {proj && <span className={styles.projectDot} style={{ background: proj.color }} />}
                          <span className={styles.projectName}>{proj?.name}</span>
                        </div>
                      </td>
                      <td className={styles.td}><PriorityBadge priority={task.priority} /></td>
                      <td className={`${styles.td} ${styles.dueDate}`} style={{ color: task.overdue ? 'var(--danger)' : 'var(--text-muted)' }}>
                        {task.dueDate}{task.overdue ? ' ⚠' : ''}
                      </td>
                      <td className={styles.td}><StatusBadge status={task.status} /></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Right column */}
          <div className={styles.rightCol}>
            {/* Projects card */}
            <div className={styles.card}>
              <div className={styles.cardHeader}>
                <span className={styles.cardTitle}>Projects</span>
                <Link href="/projects" className={styles.viewAll}>View all →</Link>
              </div>
              {PROJECTS.map((p) => {
                const pct = Math.round((p.doneCount / p.taskCount) * 100);
                return (
                  <Link key={p.id} href="/project-board" className={styles.projectRow}>
                    <div className={styles.projectIcon} style={{ background: p.color + '20' }}>
                      <div className={styles.projectIconDot} style={{ background: p.color }} />
                    </div>
                    <div className={styles.projectInfo}>
                      <div className={styles.projectRowName}>{p.name}</div>
                      <div className={styles.projectRowSub}>{p.doneCount}/{p.taskCount} tasks done</div>
                    </div>
                    <span className={styles.projectPct}>{pct}%</span>
                    <div className={styles.progressBarWrap}>
                      <div className={styles.progressBar} style={{ width: `${pct}%`, background: p.color }} />
                    </div>
                  </Link>
                );
              })}
            </div>

            {/* Recent activity card */}
            <div className={`${styles.card} ${styles.activityCard}`}>
              <div className={styles.cardTitle} style={{ marginBottom: 12 }}>Recent activity</div>
              {recentActivity.map((a, i) => {
                const user = USERS.find((u) => u.id === a.userId);
                return (
                  <div key={i} className={styles.activityRow}>
                    <Avatar userId={a.userId} size={22} />
                    <div className={styles.activityText}>
                      <span className={styles.activityName}>{user?.name} </span>
                      <span className={styles.activityAction}>{a.action}</span>
                      <div className={styles.activityTime}>{a.time}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
}

/* Single stat card */
function StatCard({ label, value, color, sub }: { label: string; value: number; color: string; sub: string }) {
  return (
    <div className={styles.statCard}>
      <div className={styles.statLabel}>{label}</div>
      <div className={styles.statValue} style={{ color }}>{value}</div>
      {sub && <div className={styles.statSub}>{sub}</div>}
    </div>
  );
}
