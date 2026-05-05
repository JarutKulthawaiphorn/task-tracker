'use client';

import Link from 'next/link';
import { useActionState, useState } from 'react';
import { useRouter } from 'next/navigation';
import Avatar from '@/components/avatar';
import Btn from '@/components/btn';
import Icon from '@/components/icon';
import { deleteProjectAction, type DeleteProjectFormState } from '@/app/projects/actions';
import NewProjectButton from './new-project-button';
import type { Project } from '@/types';
import styles from './project-grid.module.css';

export type ProjectGridProps = {
  projects: Project[];
};

const initialDeleteState: DeleteProjectFormState = { error: '', success: '' };

/* Grid of project cards plus a new-project placeholder */
export default function ProjectGrid({ projects }: ProjectGridProps) {
  return (
    <div className={styles.content}>
      <div className={styles.grid}>
        {projects.map((p) => (
          <ProjectCard key={p.id} project={p} />
        ))}

        <NewProjectButton trigger="card" />
      </div>
    </div>
  );
}

/* Single project card */
function ProjectCard({ project: p }: { project: Project }) {
  const router = useRouter();
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const pct = p.taskCount === 0 ? 0 : Math.round((p.doneCount / p.taskCount) * 100);

  async function deleteWithCleanup(
    previousState: DeleteProjectFormState,
    formData: FormData,
  ): Promise<DeleteProjectFormState> {
    const result = await deleteProjectAction(previousState, formData);
    if (result.success) {
      setShowDeleteConfirm(false);
      router.refresh();
    }
    return result;
  }

  const [deleteState, deleteAction, deletePending] = useActionState(deleteWithCleanup, initialDeleteState);

  return (
    <article className={styles.card}>
      <Link href={`/project-board?id=${p.id}`} className={styles.cardLink}>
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
              <div key={i} style={{ marginLeft: i === 0 ? 0 : -6 }}>
                <Avatar name={uid} size={24} />
              </div>
            ))}
          </div>
          <span className={styles.taskCount}>
            <Icon name="checkSquare" size={12} color="var(--text-xs)" />
            {p.taskCount} tasks
          </span>
        </div>
      </Link>

      <button
        type="button"
        className={styles.deleteButton}
        title={`Delete ${p.name}`}
        aria-label={`Delete ${p.name}`}
        aria-haspopup="dialog"
        onClick={() => setShowDeleteConfirm(true)}
        disabled={deletePending}
      >
        <Icon name="trash" size={15} />
      </button>

      {deleteState.error && !showDeleteConfirm && (
        <p className={styles.cardError}>{deleteState.error}</p>
      )}

      {showDeleteConfirm && (
        <div
          className={styles.confirmLayer}
          role="dialog"
          aria-modal="true"
          aria-label={`Delete ${p.name}`}
          onClick={() => !deletePending && setShowDeleteConfirm(false)}
        >
          <div className={styles.confirmDialog} onClick={(event) => event.stopPropagation()}>
            <div className={styles.confirmIcon}>
              <Icon name="trash" size={18} />
            </div>
            <h3 className={styles.confirmTitle}>Delete project?</h3>
            <p className={styles.confirmText}>
              Are you sure? This permanently deletes {p.name} and all of its tasks, comments,
              labels, assignees, activity, and due-today email history. This cannot be undone.
            </p>
            {deleteState.error && <p className={styles.confirmError}>{deleteState.error}</p>}
            <form action={deleteAction} className={styles.confirmActions}>
              <input type="hidden" name="projectId" value={p.id} />
              <Btn
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => setShowDeleteConfirm(false)}
                disabled={deletePending}
              >
                Cancel
              </Btn>
              <Btn type="submit" variant="danger" size="sm" icon="trash" disabled={deletePending}>
                {deletePending ? 'Deleting...' : 'Delete project'}
              </Btn>
            </form>
          </div>
        </div>
      )}
    </article>
  );
}
