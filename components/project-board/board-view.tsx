'use client';

import { useState, useTransition } from 'react';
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
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [draggedTaskId, setDraggedTaskId] = useState<string | null>(null);
  const [dragOverColumn, setDragOverColumn] = useState<TaskStatus | null>(null);

  const taskById = new Map<string, Task>(
    columns.flatMap((column) => column.tasks.map((task) => [task.id, task] as const))
  );

  function moveTask(taskId: string, status: TaskStatus) {
    const task = taskById.get(taskId);
    if (!task || task.status === status) return;

    startTransition(async () => {
      const result = await updateTaskStatusAction(taskId, status);
      if (!result.error) router.refresh();
    });
  }

  return (
    <div className={styles.board} aria-busy={isPending}>
      {columns.map((col) => (
        <div
          key={col.id}
          className={`${styles.column} ${dragOverColumn === col.id ? styles.columnDropTarget : ''}`}
          onDragOver={(event) => {
            event.preventDefault();
            setDragOverColumn(col.id);
          }}
          onDragLeave={() => setDragOverColumn((current) => (current === col.id ? null : current))}
          onDrop={(event) => {
            event.preventDefault();
            const taskId = event.dataTransfer.getData('text/plain') || draggedTaskId;
            setDragOverColumn(null);
            setDraggedTaskId(null);
            if (taskId) moveTask(taskId, col.id);
          }}
        >
          <div className={styles.colHeader}>
            <span className={styles.colDot} style={{ background: col.color }} />
            <span className={styles.colLabel}>{col.label}</span>
            <span className={styles.colCount}>{col.tasks.length}</span>
          </div>

          <div className={styles.cards}>
            {col.tasks.map((task) => (
              <KanbanCard
                key={task.id}
                task={task}
                isDragging={draggedTaskId === task.id}
                onOpen={onOpenTask}
                onDragStart={() => setDraggedTaskId(task.id)}
                onDragEnd={() => {
                  setDraggedTaskId(null);
                  setDragOverColumn(null);
                }}
              />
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

function KanbanCard({
  task,
  isDragging,
  onOpen,
  onDragStart,
  onDragEnd,
}: {
  task: Task;
  isDragging: boolean;
  onOpen: (t: Task) => void;
  onDragStart: () => void;
  onDragEnd: () => void;
}) {
  return (
    <div
      className={`${styles.card} ${isDragging ? styles.cardDragging : ''}`}
      draggable
      onClick={() => onOpen(task)}
      onDragStart={(event) => {
        event.dataTransfer.effectAllowed = 'move';
        event.dataTransfer.setData('text/plain', task.id);
        onDragStart();
      }}
      onDragEnd={onDragEnd}
    >
      <div className={styles.cardTop}>
        <PriorityBadge priority={task.priority} />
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
            <div key={u.id} style={{ marginLeft: i === 0 ? 0 : -6 }}>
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
    </div>
  );
}
