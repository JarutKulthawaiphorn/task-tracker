'use client';

import Avatar from '@/components/avatar';
import PriorityBadge from '@/components/priority-badge';
import Icon from '@/components/icon';
import type { Task } from '@/types';
import styles from './board-view.module.css';

export type BoardColumn = {
  id: string;
  label: string;
  color: string;
  tasks: Task[];
};

export type BoardViewProps = {
  columns: BoardColumn[];
  onOpenTask: (t: Task) => void;
};

/* Kanban board with columns and task cards */
export default function BoardView({ columns, onOpenTask }: BoardViewProps) {
  return (
    <div className={styles.board}>
      {columns.map((col) => (
        <div key={col.id} className={styles.column}>
          <div className={styles.colHeader}>
            <span className={styles.colDot} style={{ background: col.color }} />
            <span className={styles.colLabel}>{col.label}</span>
            <span className={styles.colCount}>{col.tasks.length}</span>
            <div className={styles.colSpacer} />
            <button className={styles.colAddBtn}>
              <Icon name="plus" size={14} />
            </button>
          </div>

          <div className={styles.cards}>
            {col.tasks.map((task) => (
              <KanbanCard key={task.id} task={task} onOpen={onOpenTask} />
            ))}
            <button className={styles.addCard}>
              <Icon name="plus" size={13} />
              Add task
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}

/* Single Kanban task card */
function KanbanCard({ task, onOpen }: { task: Task; onOpen: (t: Task) => void }) {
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
