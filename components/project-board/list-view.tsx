'use client';

import { useActionState, useState } from 'react';
import { useRouter } from 'next/navigation';
import Avatar from '@/components/avatar';
import Btn from '@/components/btn';
import PriorityBadge from '@/components/priority-badge';
import StatusBadge from '@/components/status-badge';
import Icon from '@/components/icon';
import { deleteTasksAction, type TaskFormState } from '@/app/tasks/actions';
import type { Task } from '@/types';
import styles from './list-view.module.css';

export type ListViewProps = {
  tasks: Task[];
  onOpenTask: (t: Task) => void;
};

const initialDeleteState: TaskFormState = { error: '', success: '' };

export default function ListView({ tasks, onOpenTask }: ListViewProps) {
  const router = useRouter();
  const [selectedTaskIds, setSelectedTaskIds] = useState<string[]>([]);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const visibleTaskIds = tasks.map((task) => task.id);
  const selectedTaskIdSet = new Set(selectedTaskIds);
  const selectedVisibleCount = visibleTaskIds.filter((taskId) => selectedTaskIdSet.has(taskId)).length;
  const allVisibleSelected = visibleTaskIds.length > 0 && selectedVisibleCount === visibleTaskIds.length;
  const someVisibleSelected = selectedVisibleCount > 0 && !allVisibleSelected;

  async function deleteSelectedTasks(previousState: TaskFormState, formData: FormData): Promise<TaskFormState> {
    const result = await deleteTasksAction(previousState, formData);
    if (!result.error) {
      setSelectedTaskIds([]);
      setShowDeleteConfirm(false);
      router.refresh();
    }
    return result;
  }

  const [deleteState, deleteAction, deletePending] = useActionState(deleteSelectedTasks, initialDeleteState);

  function toggleSelected(taskId: string) {
    setSelectedTaskIds((current) =>
      current.includes(taskId) ? current.filter((id) => id !== taskId) : [...current, taskId]
    );
  }

  function clearSelected() {
    setSelectedTaskIds([]);
    setShowDeleteConfirm(false);
  }

  function toggleAllVisible() {
    const visibleTaskIdSet = new Set(visibleTaskIds);

    if (allVisibleSelected) {
      setSelectedTaskIds((current) => current.filter((taskId) => !visibleTaskIdSet.has(taskId)));
      return;
    }

    setSelectedTaskIds((current) => {
      const currentTaskIdSet = new Set(current);
      return [
        ...current,
        ...visibleTaskIds.filter((taskId) => !currentTaskIdSet.has(taskId)),
      ];
    });
  }

  return (
    <div className={styles.listWrap}>
      {selectedTaskIds.length > 0 && (
        <div className={styles.selectionBar}>
          <span className={styles.selectionText}>{selectedTaskIds.length} selected</span>
          <Btn
            type="button"
            variant="danger"
            size="sm"
            icon="trash"
            onClick={() => setShowDeleteConfirm(true)}
            disabled={deletePending}
          >
            Delete
          </Btn>
          <Btn type="button" variant="ghost" size="sm" onClick={clearSelected} disabled={deletePending}>
            Clear
          </Btn>
          {deleteState.error && <span className={styles.deleteError}>{deleteState.error}</span>}
        </div>
      )}

      <table className={styles.listTable}>
        <thead>
          <tr>
            <th className={styles.listTh}>
              <SelectAllCheckbox
                selected={allVisibleSelected}
                partial={someVisibleSelected}
                disabled={visibleTaskIds.length === 0}
                onToggle={toggleAllVisible}
              />
            </th>
            {['Task', 'Assignees', 'Priority', 'Due date', 'Status'].map((h, i) => (
              <th key={i} className={styles.listTh}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {tasks.map((task) => (
            <ListRow
              key={task.id}
              task={task}
              selected={selectedTaskIds.includes(task.id)}
              onToggleSelected={toggleSelected}
              onOpen={onOpenTask}
            />
          ))}
        </tbody>
      </table>

      {showDeleteConfirm && (
        <div
          className={styles.confirmLayer}
          role="dialog"
          aria-modal="true"
          aria-label="Confirm delete selected tasks"
          onClick={() => setShowDeleteConfirm(false)}
        >
          <div className={styles.confirmDialog} onClick={(event) => event.stopPropagation()}>
            <div className={styles.confirmIcon}>
              <Icon name="trash" size={18} />
            </div>
            <h3 className={styles.confirmTitle}>Delete selected tasks?</h3>
            <p className={styles.confirmText}>
              This permanently deletes {selectedTaskIds.length} selected task
              {selectedTaskIds.length === 1 ? '' : 's'} plus related comments and activity.
            </p>
            {deleteState.error && <p className={styles.deleteError}>{deleteState.error}</p>}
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
                {deletePending ? 'Deleting...' : 'Delete'}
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
      {selected && <Icon name="check" size={9} color="#fff" />}
    </button>
  );
}

function ListRow({
  task,
  selected,
  onToggleSelected,
  onOpen,
}: {
  task: Task;
  selected: boolean;
  onToggleSelected: (taskId: string) => void;
  onOpen: (t: Task) => void;
}) {
  return (
    <tr className={`${styles.listTr} ${selected ? styles.listTrSelected : ''}`} onClick={() => onOpen(task)}>
      <td className={styles.listTdCheck}>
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
          {selected && <Icon name="check" size={9} color="#fff" />}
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
