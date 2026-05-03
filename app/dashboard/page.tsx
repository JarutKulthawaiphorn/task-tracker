import AppShell from "@/components/app-shell";
import RecentActivityCard, { type RecentActivityCardProp } from "@/components/dashboard/recent-activity-card";
import StatPanel from "@/components/dashboard/stat-panel";
import MyTasksTable, { type MyTasksTableProp } from "@/components/dashboard/my-tasks-table";
import ProjectStatus from "@/components/dashboard/project-status";
import NewTaskButton from "@/components/tasks/new-task-button";
import { requireAuth, getMyTasks, getProjects, getDashboardStats, getRecentActivity, getSidebarData } from "@/lib/queries";
import prisma from "@/lib/prisma";
import styles from "./dashboard.module.css";

/* Dashboard page — stats, recent tasks, projects, activity */
export default async function DashboardPage() {
  const userId = await requireAuth();

  const [shellData, tasks, projects, stats, activity, currentUser] = await Promise.all([
    getSidebarData(userId),
    getMyTasks(userId),
    getProjects(userId),
    getDashboardStats(userId),
    getRecentActivity(userId),
    prisma.user.findUnique({ where: { id: userId }, select: { name: true } }),
  ]);

  const recentTaskProps: MyTasksTableProp[] = tasks.slice(0, 5).map((task) => ({
    recentTask: task,
    project: projects.find((p) => p.id === task.project) ?? null,
  }));

  const recentActivityProps: RecentActivityCardProp[] = activity.map((a) => ({
    recentActivity: a,
    userName: a.userName,
    userAvatarUrl: a.userAvatarUrl,
  }));

  const firstName = currentUser?.name?.split(" ")[0] ?? "there";
  const todayLabel = new Date().toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", year: "numeric" });

  return (
    <AppShell
      title="Dashboard"
      subtitle={todayLabel}
      shellData={shellData}
      actions={
        <NewTaskButton projects={projects} />
      }
    >
      <div className={styles.content}>
        <div className={styles.greeting}>
          <h2 className={styles.greetingTitle}>Good morning, {firstName} 👋</h2>
          <p className={styles.greetingSub}>Here&apos;s what needs your attention today.</p>
        </div>

        <StatPanel statCardData={stats} />

        <div className={styles.grid}>
          <MyTasksTable myTasksTableProps={recentTaskProps} />
          <div className={styles.rightCol}>
            <ProjectStatus projects={projects} />
            <RecentActivityCard recentActivityProps={recentActivityProps} />
          </div>
        </div>
      </div>
    </AppShell>
  );
}
