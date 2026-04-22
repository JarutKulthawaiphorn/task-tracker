'use client';

import { useState } from 'react';
import AppShell from '@/components/app-shell';
import Avatar from '@/components/avatar';
import PriorityBadge from '@/components/priority-badge';
import StatusBadge from '@/components/status-badge';
import Icon from '@/components/icon';
import Btn from '@/components/btn';
import TaskDetailPanel from '@/components/task-detail-panel';
import { TASKS, PROJECTS } from '@/lib/data';
import type { Task } from '@/types';
import styles from './my-tasks.module.css';

type TabId = 'all' | 'today' | 'upcoming' | 'overdue';

/* My Tasks page — tabbed task table with collapsible sections */
export default function MyTasksPage() {
  const [activeTab, setActiveTab] = useState<TabId>('all');
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [newTaskText, setNewTaskText] = useState('');

  const overdueCount = TASKS.filter((t) => t.overdue).length;

  const tabs: { id: TabId; label: string; count?: number }[] = [
    { id: 'all',      label: 'All' },
    { id: 'today',    label: 'Today' },
    { id: 'upcoming', label: 'Upcoming' },
    { id: 'overdue',  label: 'Overdue', count: overdueCount },
  ];

  /* Filter tasks based on active tab */
  const filtered = TASKS.filter((t) => {
    if (activeTab === 'overdue')  return t.overdue && t.status !== 'done';
    if (activeTab === 'today')    return t.dueDate === 'Apr 21';
    if (activeTab === 'upcoming') return !t.overdue && t.status !== 'done' && t.dueDate !== 'Apr 21';
    return true;
  });

  const open = filtered.filter((t) => t.status !== 'done');
  const done = filtered.filter((t) => t.status === 'done');

  return (
    <AppShell
      title="My Tasks"
      actions={
        <>
          <button className={styles.groupByBtn}>
            <Icon name="gridDots" size={13} />Group by: Status ▾
          </button>
          <Btn icon="plus">New task</Btn>
        </>
      }
    >
      {/* Tabs + filter row */}
      <div className={styles.tabBar}>
        <div className={styles.tabs}>
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`${styles.tab} ${activeTab === tab.id ? styles.tabActive : ''}`}
            >
              {tab.label}
              {tab.count && tab.count > 0 ? (
                <span className={styles.overdueBadge}>{tab.count}</span>
              ) : null}
            </button>
          ))}
        </div>
        <div className={styles.filters}>
          {['Status ▾', 'Priority ▾', 'Due date ▾', 'Project ▾', 'Assignee ▾'].map((f) => (
            <button key={f} className={styles.filterBtn}>{f}</button>
          ))}
        </div>
      </div>

      {/* Table */}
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
              <TaskRow key={task.id} task={task} onOpen={setSelectedTask} />
            ))}

            {/* Quick-add row */}
            <tr>
              <td colSpan={8} className={styles.quickAddCell}>
                <div className={styles.quickAdd}>
                  <Icon name="plus" size={14} />
                  <input
                    placeholder="Add a task…"
                    value={newTaskText}
                    onChange={(e) => setNewTaskText(e.target.value)}
                    className={styles.quickAddInput}
                  />
                </div>
              </td>
            </tr>

            {done.length > 0 && (
              <>
                <SectionHeader label="Completed" count={done.length} defaultOpen={false} />
                {done.map((task) => (
                  <TaskRow key={task.id} task={task} onOpen={setSelectedTask} />
                ))}
              </>
            )}
          </tbody>
        </table>
      </div>

      {selectedTask && (
        <TaskDetailPanel task={selectedTask} onClose={() => setSelectedTask(null)} />
      )}
    </AppShell>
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

/* A single task row in the table */
function TaskRow({ task, onOpen }: { task: Task; onOpen: (t: Task) => void }) {
  const [hovered, setHovered] = useState(false);
  const proj = PROJECTS.find((p) => p.id === task.project);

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
        {proj && (
          <div className={styles.projectCell}>
            <span className={styles.projectDot} style={{ background: proj.color }} />
            <span className={styles.projectName}>{proj.name}</span>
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
          {task.assignees.map((uid, i) => (
            <div key={uid} style={{ marginLeft: i === 0 ? 0 : -5 }}>
              <Avatar userId={uid} size={22} />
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
