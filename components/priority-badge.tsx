import type { TaskPriority } from '@/types';
import styles from './priority-badge.module.css';

export const PRIORITY_CFG: Record<TaskPriority, { label: string; color: string; bg: string }> = {
  urgent: { label: 'Urgent', color: '#DC2626', bg: '#FEE2E2' },
  high:   { label: 'High',   color: '#D97706', bg: '#FEF3C7' },
  medium: { label: 'Medium', color: '#2563EB', bg: '#DBEAFE' },
  low:    { label: 'Low',    color: '#A1A1AA', bg: '#F8F8F8' },
};

interface PriorityBadgeProps {
  priority: TaskPriority;
  dot?: boolean;
}

/* Renders a priority label badge or a small dot indicator */
export default function PriorityBadge({ priority, dot = false }: PriorityBadgeProps) {
  const cfg = PRIORITY_CFG[priority] ?? PRIORITY_CFG.low;

  if (dot) {
    return (
      <span
        title={cfg.label}
        className={styles.dot}
        style={{ background: cfg.color }}
      />
    );
  }

  return (
    <span
      className={styles.badge}
      style={{ background: cfg.bg, color: cfg.color }}
    >
      {cfg.label}
    </span>
  );
}
