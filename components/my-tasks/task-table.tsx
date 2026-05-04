'use client';

import { useActionState, useState } from 'react';
import { useRouter } from 'next/navigation';
import Avatar from '@/components/avatar';
import NewTaskButton from '@/components/tasks/new-task-button';
import PriorityBadge from '@/components/priority-badge';
import StatusBadge from '@/components/status-badge';
import Icon from '@/components/icon';
import Btn from '@/components/btn';
import { deleteTasksAction, type TaskFormState } from '@/app/tasks/actions';
import type { Task, Project } from '@/types';
import styles from './task-table.module.css';

export type TaskTableProps = {
  open: Task[];
  done: Task[];
  projects: Project[];
  selectedTaskIds: string[];
  onSelectionChange: (taskIds: string[]) => void;
  onToggleSelected: (taskId: string) => void;
  onClearSelected: () => void;
  onOpenTask: (t: Task) => void;
};

const initialDeleteState: TaskFormState = { error: '', success: '' };

function findProject(projects: Project[], id: string): Project | null {
  return projects.find((p) => p.id === id) ?? null;
}

export default function TaskTable({
  open,
  done,
  projects,
  selectedTaskIds,
  onSelectionChange,
  onToggleSelected,
  onClearSelected,
  onOpenTask,
}: TaskTableProps) {
  const router = useRouter();
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  // Wrap deleteTasksAction so cleanup runs the moment the action returns success —
  // doing this in the action wrapper instead of a useEffect avoids the
  // react-hooks/set-state-in-effect lint warning on React 19.
  async function deleteWithCleanup(previousState: TaskFormState, formData: FormData): Promise<TaskFormState> {
    const result = await deleteTasksAction(previousState, formData);
    if (result.success) {
      setShowDeleteConfirm(false);
      onClearSelected();
      router.refresh();
    }
    return result;
  }

  const [deleteState, deleteAction, deletePending] = useActionState(deleteWithCleanup, initialDeleteState);
  const visibleTaskIds = [...open, ...done].map((task) => task.id);
  const selectedTaskIdSet = new Set(selectedTaskIds);
  const selectedVisibleCount = visibleTaskIds.filter((taskId) => selectedTaskIdSet.has(taskId)).length;
  const allVisibleSelected = visibleTaskIds.length > 0 && selectedVisibleCount === visibleTaskIds.length;
  const someVisibleSelected = selectedVisibleCount > 0 && !allVisibleSelected;

  function toggleAllVisible() {
    const visibleTaskIdSet = new Set(visibleTaskIds);

    if (allVisibleSelected) {
      onSelectionChange(selectedTaskIds.filter((taskId) => !visibleTaskIdSet.has(taskId)));
      return;
    }

    const nextSelection = [
      ...selectedTaskIds,
      ...visibleTaskIds.filter((taskId) => !selectedTaskIdSet.has(taskId)),
    ];
    onSelectionChange(nextSelection);
  }

  return (
    <div className={styles.tableWrap}>
      {selectedTaskIds.length > 0 && (
        <div className={styles.selectionBar}>
          <span className={styles.selectionText}>
            {selectedTaskIds.length} selected
          </span>
          <Btn
            type="button"
            variant="danger"
            size="sm"
            icon="trash"
            onClick={() => setShowDeleteConfirm(true)}
            disabled={deletePending}
          >
            {deletePending ? 'Deleting...' : 'Delete'}
          </Btn>
          <Btn type="button" variant="ghost" size="sm" onClick={onClearSelected} disabled={deletePending}>
            Clear
          </Btn>
          {deleteState.error && !showDeleteConfirm && (
            <span className={styles.deleteError}>{deleteState.error}</span>
          )}
        </div>
      )}

      <table className={styles.table}>
        <thead>
          <tr className={styles.thead}>
            <ColHeader width="36px">
              <SelectAllCheckbox
                selected={allVisibleSelected}
                partial={someVisibleSelected}
                disabled={visibleTaskIds.length === 0}
                onToggle={toggleAllVisible}
              />
            </ColHeader>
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
          <SectionHeader label="Open" count={open.length} />
          {open.map((task) => (
            <TaskRow
              key={task.id}
              task={task}
              project={findProject(projects, task.project)}
              selected={selectedTaskIds.includes(task.id)}
              onToggleSelected={onToggleSelected}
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
              <SectionHeader label="Completed" count={done.length} />
              {done.map((task) => (
                <TaskRow
                  key={task.id}
                  task={task}
                  project={findProject(projects, task.project)}
                  selected={selectedTaskIds.includes(task.id)}
                  onToggleSelected={onToggleSelected}
                  onOpen={onOpenTask}
                />
              ))}
            </>
          )}
        </tbody>
      </table>

      {showDeleteConfirm && (
        <div
          className={styles.confirmLayer}
          role="dialog"
          aria-modal="true"
          aria-label="Confirm delete tasks"
          onClick={() => !deletePending && setShowDeleteConfirm(false)}
        >
          <div className={styles.confirmDialog} onClick={(event) => event.stopPropagation()}>
            <div className={styles.confirmIcon}>
              <Icon name="trash" size={18} />
            </div>
            <h3 className={styles.confirmTitle}>
              {selectedTaskIds.length === 1 ? 'Delete task?' : `Delete ${selectedTaskIds.length} tasks?`}
            </h3>
            <p className={styles.confirmText}>
              Are you sure? This permanently deletes the selected {selectedTaskIds.length === 1 ? 'task' : 'tasks'}
              along with all comments, activity, labels, and assignees. This cannot be undone.
            </p>
            {deleteState.error && <p className={styles.confirmError}>{deleteState.error}</p>}
            <form action={deleteAction} className={styles.confirmActions}>
              {selectedTaskIds.map((taskId) => (
                <input key={taskId} type="hidden" name="taskIds" value={taskId} />
              ))}
              <Btn
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => setShowDeleteConfirm(false)}
                disabled={deletePending}
              >
                Cancel
              </Btn>
              <Btn type="submit" variant="danger" size="sm" icon="trash" disabled={deletePending}>
                {deletePending
                  ? 'Deleting...'
                  : selectedTaskIds.length === 1 ? 'Delete task' : `Delete ${selectedTaskIds.length} tasks`}
              </Btn>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function SelectAllCheckbox({
  selected,
  partial,
  disabled,
  onToggle,
}: {
  selected: boolean;
  partial: boolean;
  disabled: boolean;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      className={styles.checkbox}
      data-selected={selected}
      data-partial={partial}
      disabled={disabled}
      onClick={onToggle}
      aria-label={selected ? 'Unselect all visible tasks' : 'Select all visible tasks'}
      aria-pressed={selected}
    >
      {selected && <Icon name="check" size={10} color="#fff" />}
    </button>
  );
}

function ColHeader({ children, width }: { children: React.ReactNode; width?: string }) {
  return (
    <th className={styles.th} style={{ width }}>
      {children}
    </th>
  );
}

function SectionHeader({ label, count }: { label: string; count: number }) {
  return (
    <tr>
      <td colSpan={8} className={styles.sectionHeaderCell}>
        <div className={styles.sectionHeader}>
          <span className={styles.sectionLabel}>{label}</span>
          <span className={styles.sectionCount}>{count}</span>
        </div>
      </td>
    </tr>
  );
}

function TaskRow({
  task,
  project,
  selected,
  onToggleSelected,
  onOpen,
}: {
  task: Task;
  project: Project | null;
  selected: boolean;
  onToggleSelected: (taskId: string) => void;
  onOpen: (t: Task) => void;
}) {
  return (
    <tr
      className={`${styles.tr} ${task.overdue ? styles.trOverdue : ''} ${selected ? styles.trSelected : ''}`}
      onClick={() => onOpen(task)}
    >
      <td className={styles.tdCheck}>
        <button
          type="button"
          className={styles.checkbox}
          data-selected={selected}
          onClick={(event) => {
            event.stopPropagation();
            onToggleSelected(task.id);
          }}
          aria-label={selected ? 'Unselect task' : 'Select task for delete'}
        >
          {selected && <Icon name="check" size={10} color="#fff" />}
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
          {task.subtaskTotal > 0 && (
            <span className={styles.subtaskPill}>
              {task.subtaskDone}/{task.subtaskTotal}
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
      <td className={styles.td}>
        <span className={styles.editHint}>Edit</span>
      </td>
    </tr>
  );
}
