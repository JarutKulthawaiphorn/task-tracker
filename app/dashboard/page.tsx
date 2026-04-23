import Link from "next/link";
import AppShell from "@/components/app-shell";
import Btn from "@/components/btn";
import RecentActivityCard, {
  type RecentActivityCardProp,
} from "@/components/dashboard/recent-activity-card";
import StatPanel from "@/components/dashboard/stat-panel";
import MyTasksTable, {
  type MyTasksTableProp,
} from "@/components/dashboard/my-tasks-table";
import ProjectStatus from "@/components/dashboard/project-status";
import { TASKS, PROJECTS, GetUserData, GetProjectData } from "@/lib/data";
import { RecentActivityData, StatCardData } from "@/lib/dashboard-data";
import styles from "./dashboard.module.css";

/* Dashboard page — stats, recent tasks, projects, activity */
export default function DashboardPage() {
  const recentTask = TASKS.slice(0, 5);
  const recentTaskProps: MyTasksTableProp[] = recentTask.map((task) => ({
    recentTask: task,
    project: GetProjectData(task.project) ?? null,
  }));

  const recentActivities = RecentActivityData.slice(0, 5);
  const recentActivityProps: RecentActivityCardProp[] = recentActivities.map(
    (recentActivity) => ({
      recentActivity,
      userName: GetUserData(recentActivity.userId)?.name,
    })
  );

  return (
    <AppShell
      title="Dashboard"
      subtitle="Mon, Apr 21, 2026"
      actions={
        <Link href="/my-tasks">
          {" "}
          <Btn icon="plus">New task</Btn>{" "}
        </Link>
      }
    >
      <div className={styles.content}>
        {/* Greeting */}
        <div className={styles.greeting}>
          <h2 className={styles.greetingTitle}>Good morning, Alex 👋</h2>
          <p className={styles.greetingSub}>
            Here&apos;s what needs your attention today.
          </p>
        </div>

        {/* Stats row */}
        <StatPanel statCardData={StatCardData} />

        {/* Two-column grid */}
        <div className={styles.grid}>
          <MyTasksTable myTasksTableProps={recentTaskProps} />

          {/* Right column */}
          <div className={styles.rightCol}>
            <ProjectStatus projects={PROJECTS} />
            <RecentActivityCard recentActivityProps={recentActivityProps} />
          </div>
        </div>
      </div>
    </AppShell>
  );
}
