'use client';

import { useState } from 'react';
import Avatar from '@/components/avatar';
import PriorityBadge from '@/components/priority-badge';
import StatusBadge from '@/components/status-badge';
import Icon from '@/components/icon';
import Btn from '@/components/btn';
import type { Task, Project } from '@/types';
import styles from './task-table.module.css';

export type TaskTableProps = {
  open: Task[];
  done: Task[];
  projects: Project[];
  onOpenTask: (t: Task) => void;
  newTaskText: string;
  onNewTaskTextChange: (text: string) => void;
};

/* Resolve project by id from the projects list */
function findProject(projects: Project[], id: string): Project | null {
  return projects.find((p) => p.id === id) ?? null;
}

/* Full task table with collapsible sections and quick-add row */
export default function TaskTable({
  open,
  done,
  projects,
  onOpenTask,
  newTaskText,
  onNewTaskTextChange,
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
          {open.map((task) => (
            <TaskRow
              key={task.id}
              task={task}
              project={findProject(projects, task.project)}
              onOpen={onOpenTask}
            />
          ))}

          {/* Quick-add row */}
          <tr>
            <td colSpan={8} className={styles.quickAddCell}>
              <div className={styles.quickAdd}>
                <Icon name="plus" size={14} />
                <input
                  placeholder="Add a task…"
                  value={newTaskText}
                  onChange={(e) => onNewTaskTextChange(e.target.value)}
                  className={styles.quickAddInput}
                />
              </div>
            </td>
          </tr>

          {done.length > 0 && (
            <>
              <SectionHeader label="Completed" count={done.length} defaultOpen={false} />
              {done.map((task) => (
                <TaskRow
                  key={task.id}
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

/* Table column header */
function ColHeader({ children, width }: { children: React.ReactNode; width?: string }) {
  return (
    <th className={styles.th} style={{ width }}>
      {children}
    </th>
  );
}

/* Collapsible section header row */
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

/* A single task row — receives resolved project as prop */
function TaskRow({ task, project, onOpen }: { task: Task; project: Project | null; onOpen: (t: Task) => void }) {
  const [hovered, setHovered] = useState(false);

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
        <div
          className={styles.checkbox}
          style={{
            borderColor: task.status === 'done' ? 'var(--success)' : 'var(--border)',
            background: task.status === 'done' ? 'var(--success)' : 'transparent',
          }}
          onClick={(e) => e.stopPropagation()}
        >
          {task.status === 'done' && <Icon name="check" size={10} color="#fff" />}
        </div>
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
            <div key={u.id} style={{ marginLeft: i === 0 ? 0 : -5 }}>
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
