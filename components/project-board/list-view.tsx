'use client';

import Avatar from '@/components/avatar';
import PriorityBadge from '@/components/priority-badge';
import StatusBadge from '@/components/status-badge';
import Icon from '@/components/icon';
import type { Task } from '@/types';
import styles from './list-view.module.css';

export type ListViewProps = {
  tasks: Task[];
  onOpenTask: (t: Task) => void;
};

/* Flat task table for the list view of the project board */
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
          {tasks.map((task) => (
            <ListRow key={task.id} task={task} onOpen={onOpenTask} />
          ))}
        </tbody>
      </table>
    </div>
  );
}

/* Single list view row */
function ListRow({ task, onOpen }: { task: Task; onOpen: (t: Task) => void }) {
  return (
    <tr className={styles.listTr} onClick={() => onOpen(task)}>
      <td className={styles.listTdCheck}>
        <div
          className={styles.checkbox}
          style={{
            borderColor: task.status === 'done' ? 'var(--success)' : 'var(--border)',
            background: task.status === 'done' ? 'var(--success)' : 'transparent',
          }}
          onClick={(e) => e.stopPropagation()}
        >
          {task.status === 'done' && <Icon name="check" size={9} color="#fff" />}
        </div>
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
            <div key={u.id} style={{ marginLeft: i === 0 ? 0 : -5 }}>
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
        {task.dueDate}{task.overdue ? ' ⚠' : ''}
      </td>
      <td className={styles.listTd}><StatusBadge status={task.status} /></td>
    </tr>
  );
}
