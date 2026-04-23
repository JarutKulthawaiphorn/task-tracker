import Link from 'next/link';
import Avatar from '@/components/avatar';
import Icon from '@/components/icon';
import type { Project } from '@/types';
import styles from './project-grid.module.css';

export type ProjectGridProps = {
  projects: Project[];
};

/* Grid of project cards plus a new-project placeholder */
export default function ProjectGrid({ projects }: ProjectGridProps) {
  return (
    <div className={styles.content}>
      <div className={styles.grid}>
        {projects.map((p) => (
          <ProjectCard key={p.id} project={p} />
        ))}

        {/* New project card */}
        <div className={styles.newCard}>
          <div className={styles.newCardIcon}>
            <Icon name="plus" size={18} />
          </div>
          <span className={styles.newCardLabel}>New project</span>
        </div>
      </div>
    </div>
  );
}

/* Single project card */
function ProjectCard({ project: p }: { project: Project }) {
  const pct = Math.round((p.doneCount / p.taskCount) * 100);

  return (
    <Link href="/project-board" className={styles.card}>
      <div className={styles.cardTop}>
        <div className={styles.projectIcon} style={{ background: p.color + '18' }}>
          <div className={styles.projectIconDot} style={{ background: p.color }} />
        </div>
        <div className={styles.projectMeta}>
          <div className={styles.projectName}>{p.name}</div>
          <div className={styles.projectDesc}>{p.description}</div>
        </div>
      </div>

      <div className={styles.progress}>
        <div className={styles.progressRow}>
          <span className={styles.progressLabel}>{p.doneCount} of {p.taskCount} tasks done</span>
          <span className={styles.progressPct} style={{ color: p.color }}>{pct}%</span>
        </div>
        <div className={styles.progressBar}>
          <div className={styles.progressFill} style={{ width: `${pct}%`, background: p.color }} />
        </div>
      </div>

      <div className={styles.cardFooter}>
        <div className={styles.members}>
          {p.members.map((uid, i) => (
            <div key={uid} style={{ marginLeft: i === 0 ? 0 : -6 }}>
              <Avatar userId={uid} size={24} />
            </div>
          ))}
        </div>
        <span className={styles.taskCount}>
          <Icon name="checkSquare" size={12} color="var(--text-xs)" />
          {p.taskCount} tasks
        </span>
      </div>
    </Link>
  );
}
