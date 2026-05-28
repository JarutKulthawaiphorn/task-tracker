import Link from "next/link";
import styles from "./my-tasks-table.module.css";
import { Project, Task, TaskPriority, TaskStatus } from "@/types";
import PriorityBadge from "../priority-badge";
import StatusBadge from "../status-badge";

export type MyTasksTableProp = {
  recentTask: Task;
  project: Project | null;
};

export default function MyTasksTable({myTasksTableProps}: {myTasksTableProps: MyTasksTableProp[]}) {
  const tableHeaders = ["Task", "Project", "Priority", "Due", "Status"];

  return (
    <>
      {/* My tasks table */}
      <div className="card">
        <div className="cardHeader">
          <span className="cardTitle">My tasks</span>
          <Link href="/my-tasks" className="viewAll">
            View all →
          </Link>
        </div>
        <table className={styles.table}>
          <thead>
            <tr className={styles.thead}>
              {tableHeaders.map((h, i) => (
                <th key={i} className={styles.th}>
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {myTasksTableProps.map((prop) => {
              return (
                <tr key={prop.recentTask.id} className={styles.tr}>
                  <TaskCell task={prop.recentTask} />
                  <ProjectCell project={prop.project} />
                  <PriorityCell priority={prop.recentTask.priority} />
                  <DueCell overdue={prop.recentTask.overdue} dueDate={prop.recentTask.dueDate} />
                  <StatusCell status={prop.recentTask.status} />
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </>
  );
}

function TaskCell({ task }: { task: Task }) {
  return (
    <td className={styles.td}>
      <div className={styles.taskCell}>
        <Link
          // taskId query opens the detail panel directly on the project board.
          href={`/project-board?id=${task.project}&taskId=${task.id}`}
          className={styles.taskTitle}
          style={{
            color: task.status === "done" ? "var(--text-muted)" : "var(--text)",
            textDecoration: task.status === "done" ? "line-through" : "none",
          }}
        >
          {task.title}
        </Link>
      </div>
    </td>
  );
}

function ProjectCell({ project }: { project: Project | null }) {
  return (
    <td className={styles.td}>
      <div className={styles.projectCell}>
        {project && (
          <span
            className={styles.projectDot}
            style={{ background: project.color }}
          />
        )}
        <span className={styles.projectName}>{project?.name}</span>
      </div>
    </td>
  );
}

function PriorityCell({ priority }: { priority: TaskPriority }) {
  return (
    <td className={styles.td}>
      <PriorityBadge priority={priority} />
    </td>
  );
}

function DueCell({ overdue, dueDate }: { overdue: boolean; dueDate: string }) {
  return (
    <td
      className={`${styles.td} ${styles.dueDate}`}
      style={{
        color: overdue ? "var(--danger)" : "var(--text-muted)",
      }}
    >
      {dueDate}
      {overdue ? " ⚠" : ""}
    </td>
  );
}

function StatusCell({ status }: { status: TaskStatus }) {
  return (
    <td className={styles.td}>
      <StatusBadge status={status} />
    </td>
  );
}
