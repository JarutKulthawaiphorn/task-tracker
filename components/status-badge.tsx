import type { TaskStatus } from '@/types';
import styles from './status-badge.module.css';

export const STATUS_CFG: Record<string, { label: string; color: string; bg: string }> = {
  todo:        { label: 'To Do',       color: '#71717A', bg: '#F4F4F5' },
  in_progress: { label: 'In Progress', color: '#5B5BD6', bg: '#EEEEFF' },
  done:        { label: 'Done',        color: '#16A34A', bg: '#DCFCE7' },
};

interface StatusBadgeProps {
  status: TaskStatus;
}

/* Renders a colored status badge pill */
export default function StatusBadge({ status }: StatusBadgeProps) {
  const cfg = STATUS_CFG[status] ?? STATUS_CFG.todo;

  return (
    <span
      className={styles.badge}
      style={{ background: cfg.bg, color: cfg.color }}
    >
      {cfg.label}
    </span>
  );
}
