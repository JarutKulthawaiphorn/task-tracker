'use client';

import { useActionState, useEffect, useId, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import Btn from '@/components/btn';
import Icon from '@/components/icon';
import { createTaskAction, type TaskFormState } from '@/app/tasks/actions';
import type { Project, TaskPriority, TaskStatus } from '@/types';
import buttonStyles from '@/components/btn.module.css';
import styles from './new-task-button.module.css';

const initialState: TaskFormState = { error: '', success: '' };

const PRIORITY_OPTIONS: { value: TaskPriority; label: string }[] = [
  { value: 'low', label: 'Low' },
  { value: 'medium', label: 'Medium' },
  { value: 'high', label: 'High' },
  { value: 'urgent', label: 'Urgent' },
];

interface NewTaskButtonProps {
  projects: Project[];
  defaultProjectId?: string;
  defaultStatus?: TaskStatus;
  label?: string;
  size?: 'sm' | 'md';
  trigger?: 'button' | 'inline';
}

export default function NewTaskButton({
  projects,
  defaultProjectId,
  defaultStatus = 'todo',
  label = 'New task',
  size = 'md',
  trigger = 'button',
}: NewTaskButtonProps) {
  const [isOpen, setIsOpen] = useState(false);
  const disabled = projects.length === 0;
  const emptyProjectLabel = 'Create New Project';

  if (disabled) {
    return trigger === 'inline' ? (
      <Link href="/projects" className={styles.inlineButton}>
        <Icon name="plus" size={13} />
        {emptyProjectLabel}
      </Link>
    ) : (
      <Link
        href="/projects"
        className={`${buttonStyles.btn} ${buttonStyles.primary} ${buttonStyles[size]} ${styles.emptyProjectLink}`}
      >
        <Icon name="plus" size={14} />
        {emptyProjectLabel}
      </Link>
    );
  }

  return (
    <>
      {trigger === 'inline' ? (
        <button
          type="button"
          className={styles.inlineButton}
          onClick={() => setIsOpen(true)}
        >
          <Icon name="plus" size={13} />
          {label}
        </button>
      ) : (
        <Btn icon="plus" size={size} onClick={() => setIsOpen(true)}>
          {label}
        </Btn>
      )}

      {isOpen && (
        <NewTaskDialog
          projects={projects}
          defaultProjectId={defaultProjectId}
          defaultStatus={defaultStatus}
          onClose={() => setIsOpen(false)}
        />
      )}
    </>
  );
}

function NewTaskDialog({
  projects,
  defaultProjectId,
  defaultStatus,
  onClose,
}: {
  projects: Project[];
  defaultProjectId?: string;
  defaultStatus: TaskStatus;
  onClose: () => void;
}) {
  const router = useRouter();
  const titleId = useId();
  const taskTitleId = useId();
  const descriptionId = useId();
  const dueDateId = useId();
  const [state, formAction, pending] = useActionState(createTaskAction, initialState);
  const selectedProjectId = defaultProjectId ?? projects[0]?.id ?? '';

  useEffect(() => {
    if (!state.success) return;
    router.refresh();
    onClose();
  }, [onClose, router, state.success]);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') onClose();
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  return (
    <div className={styles.backdrop} onMouseDown={onClose}>
      <div
        className={styles.dialog}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className={styles.header}>
          <div>
            <h2 id={titleId} className={styles.title}>New task</h2>
            <p className={styles.subtitle}>Create a task and assign it to yourself.</p>
          </div>
          <button type="button" className={styles.closeButton} onClick={onClose} aria-label="Close">
            <Icon name="x" size={16} />
          </button>
        </div>

        {state.error && <p className={styles.error} role="alert">{state.error}</p>}

        <form action={formAction} className={styles.form}>
          <input type="hidden" name="status" value={defaultStatus} />

          <div className={styles.field}>
            <label className={styles.label} htmlFor={taskTitleId}>Title</label>
            <input
              id={taskTitleId}
              name="title"
              className={styles.input}
              placeholder="Write release notes"
              maxLength={160}
              autoComplete="off"
              autoFocus
              required
            />
          </div>

          <div className={styles.field}>
            <label className={styles.label} htmlFor={descriptionId}>Description</label>
            <textarea
              id={descriptionId}
              name="description"
              className={styles.textarea}
              placeholder="Optional task details"
              maxLength={1000}
              rows={3}
            />
          </div>

          <div className={styles.twoCol}>
            <div className={styles.field}>
              <label className={styles.label} htmlFor="task-project">Project</label>
              {defaultProjectId ? (
                <>
                  <input type="hidden" name="projectId" value={selectedProjectId} />
                  <div className={styles.lockedValue}>
                    {projects.find((project) => project.id === selectedProjectId)?.name ?? 'Project'}
                  </div>
                </>
              ) : (
                <select
                  id="task-project"
                  name="projectId"
                  className={styles.select}
                  defaultValue={selectedProjectId}
                  required
                >
                  {projects.map((project) => (
                    <option key={project.id} value={project.id}>{project.name}</option>
                  ))}
                </select>
              )}
            </div>

            <div className={styles.field}>
              <label className={styles.label} htmlFor="task-priority">Priority</label>
              <select id="task-priority" name="priority" className={styles.select} defaultValue="medium">
                {PRIORITY_OPTIONS.map((priority) => (
                  <option key={priority.value} value={priority.value}>{priority.label}</option>
                ))}
              </select>
            </div>
          </div>

          <div className={styles.field}>
            <label className={styles.label} htmlFor={dueDateId}>Due date</label>
            <input
              id={dueDateId}
              name="dueDate"
              type="date"
              lang="en-GB"
              className={styles.input}
            />
          </div>

          <div className={styles.actions}>
            <Btn type="button" variant="secondary" onClick={onClose} disabled={pending}>
              Cancel
            </Btn>
            <Btn type="submit" disabled={pending}>
              {pending ? 'Creating...' : 'Create task'}
            </Btn>
          </div>
        </form>
      </div>
    </div>
  );
}
