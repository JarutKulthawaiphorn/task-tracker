'use client';

import { useTransition } from 'react';
import { useRouter } from 'next/navigation';
import Avatar from '@/components/avatar';
import PriorityBadge from '@/components/priority-badge';
import StatusBadge from '@/components/status-badge';
import Icon from '@/components/icon';
import { updateTaskStatusAction } from '@/app/tasks/actions';
import type { Task, TaskStatus } from '@/types';
import styles from './list-view.module.css';

export type ListViewProps = {
  tasks: Task[];
  onOpenTask: (t: Task) => void;
};

export default function ListView({ tasks, onOpenTask }: ListViewProps) {
  return (
    <div className={styles.listWrap}>
      <table className={styles.listTable}>
        <thead>
          <tr className={styles.listThead}>
            {['', 'Task', 'Assignees', 'Priority', 'Due date', 'Status'].map((h, i) => (
              <th key={i} className={styles.listTh}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {tasks.map((task, i) => (
            <ListRow key={i} task={task} onOpen={onOpenTask} />
          ))}
        </tbody>
      </table>
    </div>
  );
}

function ListRow({ task, onOpen }: { task: Task; onOpen: (t: Task) => void }) {
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  function toggleDone(event: React.MouseEvent<HTMLButtonElement>) {
    event.stopPropagation();
    const nextStatus: TaskStatus = task.status === 'done' ? 'todo' : 'done';

    startTransition(async () => {
      const result = await updateTaskStatusAction(task.id, nextStatus);
      if (!result.error) router.refresh();
    });
  }

  return (
    <tr className={styles.listTr} onClick={() => onOpen(task)}>
      <td className={styles.listTdCheck}>
        <button
          type="button"
          className={styles.checkbox}
          style={{
            borderColor: task.status === 'done' ? 'var(--success)' : 'var(--border)',
            background: task.status === 'done' ? 'var(--success)' : 'transparent',
            opacity: isPending ? 0.5 : 1,
          }}
          onClick={toggleDone}
          disabled={isPending}
          aria-label={task.status === 'done' ? 'Mark task open' : 'Mark task done'}
        >
          {task.status === 'done' && <Icon name="check" size={9} color="#fff" />}
        </button>
      </td>
      <td
        className={styles.listTd}
        style={{
          color: task.status === 'done' ? 'var(--text-muted)' : 'var(--text)',
          textDecoration: task.status === 'done' ? 'line-through' : 'none',
        }}
      >
        {task.title}
      </td>
      <td className={styles.listTd}>
        <div className={styles.assignees}>
          {task.assignees.map((u, i) => (
            <div key={i} style={{ marginLeft: i === 0 ? 0 : -5 }}>
              <Avatar name={u.name} avatarUrl={u.avatarUrl} size={22} />
            </div>
          ))}
        </div>
      </td>
      <td className={styles.listTd}><PriorityBadge priority={task.priority} /></td>
      <td
        className={styles.listTd}
        style={{ fontSize: 'var(--font-sm)', color: task.overdue ? 'var(--danger)' : 'var(--text-muted)' }}
      >
        {task.dueDate}{task.overdue ? ' !' : ''}
      </td>
      <td className={styles.listTd}><StatusBadge status={task.status} /></td>
    </tr>
  );
}
