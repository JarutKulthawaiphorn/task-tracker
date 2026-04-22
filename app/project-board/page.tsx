'use client';

import { useState } from 'react';
import Link from 'next/link';
import AppShell from '@/components/app-shell';
import Avatar from '@/components/avatar';
import PriorityBadge from '@/components/priority-badge';
import StatusBadge from '@/components/status-badge';
import Icon from '@/components/icon';
import Btn from '@/components/btn';
import TaskDetailPanel from '@/components/task-detail-panel';
import { TASKS, PROJECTS } from '@/lib/data';
import type { Task } from '@/types';
import styles from './project-board.module.css';

type ViewId = 'list' | 'board' | 'calendar';

/* Project Board page — Kanban board + list view toggle */
export default function ProjectBoardPage() {
  const [view, setView] = useState<ViewId>('board');
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);

  const project = PROJECTS[0];

  const cols = [
    { id: 'todo',        label: 'To Do',       color: 'var(--text-muted)', tasks: TASKS.filter((t) => t.project === project.id && t.status === 'todo') },
    { id: 'in_progress', label: 'In Progress',  color: 'var(--primary)',    tasks: TASKS.filter((t) => t.project === project.id && t.status === 'in_progress') },
    { id: 'done',        label: 'Done',         color: 'var(--success)',    tasks: TASKS.filter((t) => t.project === project.id && t.status === 'done') },
  ];

  const viewOptions: { id: ViewId; icon: string; label: string }[] = [
    { id: 'list',     icon: 'list',     label: 'List' },
    { id: 'board',    icon: 'columns',  label: 'Board' },
    { id: 'calendar', icon: 'calendar', label: 'Cal' },
  ];

  return (
    <AppShell
      title={project.name}
      subtitle={project.description}
      actions={
        <>
          <Btn variant="secondary" size="sm">Invite</Btn>
          <Btn icon="plus" size="sm">Add task</Btn>
        </>
      }
    >
      {/* Sub-toolbar */}
      <div className={styles.toolbar}>
        {/* Breadcrumb */}
        <Link href="/projects" className={styles.breadcrumbLink}>Projects</Link>
        <span className={styles.breadcrumbSep}>
          <Icon name="chevRight" size={12} color="var(--text-xs)" />
        </span>
        <span className={styles.breadcrumbCurrent}>{project.name}</span>

        <div className={styles.toolbarSpacer} />

        {/* Filter buttons */}
        {['Priority ▾', 'Assignee ▾', 'Due date ▾'].map((f) => (
          <button key={f} className={styles.filterBtn}>{f}</button>
        ))}

        <div className={styles.divider} />

        {/* View toggle */}
        {viewOptions.map((v) => (
          <button
            key={v.id}
            onClick={() => setView(v.id)}
            className={`${styles.viewBtn} ${view === v.id ? styles.viewBtnActive : ''}`}
          >
            <Icon name={v.icon} size={13} />
            {v.label}
          </button>
        ))}
      </div>

      {/* Board view */}
      {view === 'board' && (
        <div className={styles.board}>
          {cols.map((col) => (
            <div key={col.id} className={styles.column}>
              {/* Column header */}
              <div className={styles.colHeader}>
                <span className={styles.colDot} style={{ background: col.color }} />
                <span className={styles.colLabel}>{col.label}</span>
                <span className={styles.colCount}>{col.tasks.length}</span>
                <div className={styles.colSpacer} />
                <button className={styles.colAddBtn}>
                  <Icon name="plus" size={14} />
                </button>
              </div>

              {/* Task cards */}
              <div className={styles.cards}>
                {col.tasks.map((task) => (
                  <KanbanCard key={task.id} task={task} onOpen={setSelectedTask} />
                ))}

                {/* Add task button */}
                <button className={styles.addCard}>
                  <Icon name="plus" size={13} />
                  Add task
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* List view */}
      {view === 'list' && (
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
              {TASKS.filter((t) => t.project === project.id).map((task) => (
                <ListRow key={task.id} task={task} onOpen={setSelectedTask} />
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Calendar view placeholder */}
      {view === 'calendar' && (
        <div className={styles.calPlaceholder}>
          <Icon name="calendar" size={36} color="var(--text-xs)" />
          <p className={styles.calText}>Calendar view coming soon</p>
        </div>
      )}

      {selectedTask && (
        <TaskDetailPanel task={selectedTask} onClose={() => setSelectedTask(null)} />
      )}
    </AppShell>
  );
}

/* Single Kanban card */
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
          {task.assignees.map((uid, i) => (
            <div key={uid} style={{ marginLeft: i === 0 ? 0 : -6 }}>
              <Avatar userId={uid} size={20} />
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
      <td className={styles.listTd} style={{ color: task.status === 'done' ? 'var(--text-muted)' : 'var(--text)', textDecoration: task.status === 'done' ? 'line-through' : 'none' }}>
        {task.title}
      </td>
      <td className={styles.listTd}>
        <div className={styles.assignees}>
          {task.assignees.map((uid, i) => (
            <div key={uid} style={{ marginLeft: i === 0 ? 0 : -5 }}>
              <Avatar userId={uid} size={22} />
            </div>
          ))}
        </div>
      </td>
      <td className={styles.listTd}><PriorityBadge priority={task.priority} /></td>
      <td className={styles.listTd} style={{ fontSize: 'var(--font-sm)', color: task.overdue ? 'var(--danger)' : 'var(--text-muted)' }}>
        {task.dueDate}{task.overdue ? ' ⚠' : ''}
      </td>
      <td className={styles.listTd}><StatusBadge status={task.status} /></td>
    </tr>
  );
}
