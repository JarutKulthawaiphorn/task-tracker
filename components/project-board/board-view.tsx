'use client';

import { useTransition } from 'react';
import { useRouter } from 'next/navigation';
import Avatar from '@/components/avatar';
import NewTaskButton from '@/components/tasks/new-task-button';
import PriorityBadge from '@/components/priority-badge';
import Icon from '@/components/icon';
import { updateTaskStatusAction } from '@/app/tasks/actions';
import type { Project, Task, TaskStatus } from '@/types';
import styles from './board-view.module.css';

export type BoardColumn = {
  id: TaskStatus;
  label: string;
  color: string;
  tasks: Task[];
};

export type BoardViewProps = {
  project: Project;
  columns: BoardColumn[];
  onOpenTask: (t: Task) => void;
};

export default function BoardView({ project, columns, onOpenTask }: BoardViewProps) {
  return (
    <div className={styles.board}>
      {columns.map((col, i) => (
        <div key={i} className={styles.column}>
          <div className={styles.colHeader}>
            <span className={styles.colDot} style={{ background: col.color }} />
            <span className={styles.colLabel}>{col.label}</span>
            <span className={styles.colCount}>{col.tasks.length}</span>
          </div>

          <div className={styles.cards}>
            {col.tasks.map((task, taskIndex) => (
              <KanbanCard key={taskIndex} task={task} onOpen={onOpenTask} />
            ))}
            <NewTaskButton
              projects={[project]}
              defaultProjectId={project.id}
              defaultStatus={col.id}
              trigger="inline"
              label="Add task"
            />
          </div>
        </div>
      ))}
    </div>
  );
}

function KanbanCard({ task, onOpen }: { task: Task; onOpen: (t: Task) => void }) {
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  function moveTask(event: React.MouseEvent<HTMLButtonElement>, status: TaskStatus) {
    event.stopPropagation();

    startTransition(async () => {
      const result = await updateTaskStatusAction(task.id, status);
      if (!result.error) router.refresh();
    });
  }

  return (
    <div className={styles.card} onClick={() => onOpen(task)}>
      <div className={styles.cardTop}>
        <PriorityBadge priority={task.priority} dot />
        <span
          className={styles.cardTitle}
          style={{
            color: task.status === 'done' ? 'var(--text-muted)' : 'var(--text)',
            textDecoration: task.status === 'done' ? 'line-through' : 'none',
          }}
        >
          {task.title}
        </span>
      </div>
      <div className={styles.cardBottom}>
        <div className={styles.cardAssignees}>
          {task.assignees.map((u, i) => (
            <div key={i} style={{ marginLeft: i === 0 ? 0 : -6 }}>
              <Avatar name={u.name} avatarUrl={u.avatarUrl} size={20} />
            </div>
          ))}
        </div>
        <span
          className={styles.cardDue}
          style={{ color: task.overdue ? 'var(--danger)' : 'var(--text-xs)' }}
        >
          <Icon name="calendar" size={11} color={task.overdue ? 'var(--danger)' : 'var(--text-xs)'} />
          {task.dueDate}
        </span>
      </div>
      <div className={styles.statusActions}>
        <button
          type="button"
          className={styles.statusButton}
          onClick={(event) => moveTask(event, 'todo')}
          disabled={isPending || task.status === 'todo'}
        >
          To Do
        </button>
        <button
          type="button"
          className={styles.statusButton}
          onClick={(event) => moveTask(event, 'in_progress')}
          disabled={isPending || task.status === 'in_progress'}
        >
          Doing
        </button>
        <button
          type="button"
          className={styles.statusButton}
          onClick={(event) => moveTask(event, 'done')}
          disabled={isPending || task.status === 'done'}
        >
          Done
        </button>
      </div>
    </div>
  );
}
