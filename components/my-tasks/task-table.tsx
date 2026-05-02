'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import Avatar from '@/components/avatar';
import NewTaskButton from '@/components/tasks/new-task-button';
import PriorityBadge from '@/components/priority-badge';
import StatusBadge from '@/components/status-badge';
import Icon from '@/components/icon';
import Btn from '@/components/btn';
import { updateTaskStatusAction } from '@/app/tasks/actions';
import type { Task, Project, TaskStatus } from '@/types';
import styles from './task-table.module.css';

export type TaskTableProps = {
  open: Task[];
  done: Task[];
  projects: Project[];
  onOpenTask: (t: Task) => void;
};

function findProject(projects: Project[], id: string): Project | null {
  return projects.find((p) => p.id === id) ?? null;
}

export default function TaskTable({
  open,
  done,
  projects,
  onOpenTask,
}: TaskTableProps) {
  return (
    <div className={styles.tableWrap}>
      <table className={styles.table}>
        <thead>
          <tr className={styles.thead}>
            <ColHeader width="20px">{''}</ColHeader>
            <ColHeader>Task</ColHeader>
            <ColHeader width="130px">Project</ColHeader>
            <ColHeader width="90px">Priority</ColHeader>
            <ColHeader width="100px">Due date</ColHeader>
            <ColHeader width="90px">Assignees</ColHeader>
            <ColHeader width="100px">Status</ColHeader>
            <ColHeader width="60px">{''}</ColHeader>
          </tr>
        </thead>
        <tbody>
          <SectionHeader label="Open" count={open.length} defaultOpen />
          {open.map((task, i) => (
            <TaskRow
              key={i}
              task={task}
              project={findProject(projects, task.project)}
              onOpen={onOpenTask}
            />
          ))}

          <tr>
            <td colSpan={8} className={styles.quickAddCell}>
              <NewTaskButton projects={projects} trigger="inline" label="Add a task" />
            </td>
          </tr>

          {done.length > 0 && (
            <>
              <SectionHeader label="Completed" count={done.length} defaultOpen={false} />
              {done.map((task, i) => (
                <TaskRow
                  key={i}
                  task={task}
                  project={findProject(projects, task.project)}
                  onOpen={onOpenTask}
                />
              ))}
            </>
          )}
        </tbody>
      </table>
    </div>
  );
}

function ColHeader({ children, width }: { children: React.ReactNode; width?: string }) {
  return (
    <th className={styles.th} style={{ width }}>
      {children}
    </th>
  );
}

function SectionHeader({ label, count, defaultOpen }: { label: string; count: number; defaultOpen: boolean }) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <tr>
      <td colSpan={8} className={styles.sectionHeaderCell}>
        <button className={styles.sectionHeader} onClick={() => setOpen((o) => !o)}>
          <span
            className={styles.chevron}
            style={{ transform: open ? 'rotate(90deg)' : 'rotate(0deg)' }}
          >
            <Icon name="chevRight" size={13} />
          </span>
          <span className={styles.sectionLabel}>{label}</span>
          <span className={styles.sectionCount}>{count}</span>
        </button>
      </td>
    </tr>
  );
}

function TaskRow({ task, project, onOpen }: { task: Task; project: Project | null; onOpen: (t: Task) => void }) {
  const [hovered, setHovered] = useState(false);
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
    <tr
      className={styles.tr}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onClick={() => onOpen(task)}
      style={{
        background: hovered ? 'var(--bg)' : task.overdue ? '#FFF7F7' : '',
      }}
    >
      <td className={styles.tdCheck}>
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
          {task.status === 'done' && <Icon name="check" size={10} color="#fff" />}
        </button>
      </td>
      <td className={styles.tdTask}>
        <div className={styles.taskCell}>
          <span
            className={styles.taskTitle}
            style={{
              color: task.status === 'done' ? 'var(--text-muted)' : 'var(--text)',
              textDecoration: task.status === 'done' ? 'line-through' : 'none',
            }}
          >
            {task.title}
          </span>
          {task.subtasks.length > 0 && (
            <span className={styles.subtaskPill}>
              {task.subtasks.filter((s) => s.done).length}/{task.subtasks.length}
            </span>
          )}
        </div>
      </td>
      <td className={styles.td}>
        {project && (
          <div className={styles.projectCell}>
            <span className={styles.projectDot} style={{ background: project.color }} />
            <span className={styles.projectName}>{project.name}</span>
          </div>
        )}
      </td>
      <td className={styles.td}><PriorityBadge priority={task.priority} /></td>
      <td className={styles.td}>
        <div className={styles.dueCell}>
          {task.overdue && <Icon name="alert" size={12} color="var(--danger)" />}
          <span style={{ color: task.overdue ? 'var(--danger)' : 'var(--text-muted)', fontSize: 'var(--font-sm)' }}>
            {task.dueDate}
          </span>
        </div>
      </td>
      <td className={styles.td}>
        <div className={styles.assignees}>
          {task.assignees.map((u, i) => (
            <div key={i} style={{ marginLeft: i === 0 ? 0 : -5 }}>
              <Avatar name={u.name} avatarUrl={u.avatarUrl} size={22} />
            </div>
          ))}
        </div>
      </td>
      <td className={styles.td}><StatusBadge status={task.status} /></td>
      <td className={styles.td} style={{ opacity: hovered ? 1 : 0, transition: 'opacity 0.12s' }}>
        <Btn variant="ghost" size="sm" style={{ padding: '3px 8px', fontSize: 'var(--font-xs)' }}>Edit</Btn>
      </td>
    </tr>
  );
}
