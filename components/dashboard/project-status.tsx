import { Project } from "@/types";
import Link from "next/link";
import styles from "./project-status.module.css";

export default function ProjectStatus({ projects }: { projects: Project[] }) {
  return (
    <div className="card">
      <div className="cardHeader">
        <span className="cardTitle">Projects</span>
        <Link href="/projects" className="viewAll">
          View all →
        </Link>
      </div>
      <div className="p-4.5">
        {projects.length === 0 && (
          <p className={styles.emptyState}>No projects yet.</p>
        )}
      </div>
      {projects.map((p, i) => {
        const pct =
          p.taskCount === 0 ? 0 : Math.round((p.doneCount / p.taskCount) * 100);
        return (
          <Link
            key={i}
            href={`/project-board?id=${p.id}`}
            className={styles.projectRow}
          >
            <div
              className={styles.projectIcon}
              style={{ background: p.color + "20" }}
            >
              <div
                className={styles.projectIconDot}
                style={{ background: p.color }}
              />
            </div>
            <div className={styles.projectInfo}>
              <div className={styles.projectRowName}>{p.name}</div>
              <div className={styles.projectRowSub}>
                {p.doneCount}/{p.taskCount} tasks done
              </div>
            </div>
            <span className={styles.projectPct}>{pct}%</span>
            <div className={styles.progressBarWrap}>
              <div
                className={styles.progressBar}
                style={{ width: `${pct}%`, background: p.color }}
              />
            </div>
          </Link>
        );
      })}
    </div>
  );
}
