'use client';

import { useActionState, useEffect, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import type { Subtask, Task, TaskDetail, Project, TaskPriority, TaskStatus, UserBasic } from '@/types';
import {
  addTaskCommentAction,
  deleteTasksAction,
  loadTaskDetailAction,
  updateTaskDescriptionAction,
  updateTaskDueDateAction,
  updateTaskPriorityAction,
  updateTaskStatusAction,
  type CommentFormState,
  type TaskFormState,
} from '@/app/tasks/actions';
import { PRIORITY_CFG } from './priority-badge';
import { STATUS_CFG } from './status-badge';
import Avatar from './avatar';
import Icon from './icon';
import Btn from './btn';
import styles from './task-detail-panel.module.css';

interface TaskDetailPanelProps {
  task: Task;
  onClose: () => void;
  projects?: Project[];
  users?: UserBasic[];
}

const initialDescriptionState: TaskFormState = { error: '', success: '' };
const initialCommentState: CommentFormState = { error: '', comment: null };
const initialDeleteState: TaskFormState = { error: '', success: '' };

export default function TaskDetailPanel({ task, onClose, projects = [], users = [] }: TaskDetailPanelProps) {
  const router = useRouter();
  const [status, setStatus] = useState(task.status);
  const [priority, setPriority] = useState(task.priority);
  const [dueDateValue, setDueDateValue] = useState(task.dueDateInput);
  const [fieldError, setFieldError] = useState('');
  const [description, setDescription] = useState(task.description);
  const [subtasks, setSubtasks] = useState<Subtask[]>([]);
  const [detail, setDetail] = useState<TaskDetail | null>(null);
  const [detailLoading, setDetailLoading] = useState(true);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [isFieldPending, startFieldTransition] = useTransition();

  // Fetch heavy fields (full subtasks, comments, activity) when the panel opens
  // and whenever something inside the panel mutates the task (status, priority,
  // due date, description, comments). detailVersion is bumped after each save so
  // the activity log and comment list stay in sync without needing close+reopen.
  const [detailVersion, setDetailVersion] = useState(0);
  useEffect(() => {
    let cancelled = false;
    loadTaskDetailAction(task.id)
      .then((result) => {
        if (cancelled) return;
        if (result.taskDetail) {
          setDetail(result.taskDetail);
          setSubtasks(result.taskDetail.subtasks);
        }
        setDetailLoading(false);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        // Network errors or auth failures shouldn't leave the panel stuck on
        // "Loading..." — clear the spinner and surface a hint in the console.
        console.error('[task-detail-panel] failed to load detail:', err);
        setDetailLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [task.id, detailVersion]);

  function bumpDetail() {
    setDetailVersion((n) => n + 1);
  }

  async function deleteCurrentTask(previousState: TaskFormState, formData: FormData): Promise<TaskFormState> {
    const result = await deleteTasksAction(previousState, formData);
    if (!result.error) {
      router.refresh();
      onClose();
    }
    return result;
  }

  // Wrap action results so the activity log refreshes the moment a save succeeds —
  // doing this here (after the action returns) instead of in a useEffect avoids the
  // react-hooks/set-state-in-effect lint warning on React 19.
  async function descriptionWithRefresh(previousState: TaskFormState, formData: FormData): Promise<TaskFormState> {
    const result = await updateTaskDescriptionAction(previousState, formData);
    if (result.success) {
      bumpDetail();
      router.refresh();
    }
    return result;
  }

  async function commentWithRefresh(previousState: CommentFormState, formData: FormData): Promise<CommentFormState> {
    const result = await addTaskCommentAction(previousState, formData);
    if (result.comment) {
      bumpDetail();
      router.refresh();
    }
    return result;
  }

  const [descriptionState, descriptionAction, descriptionPending] = useActionState(
    descriptionWithRefresh,
    initialDescriptionState
  );
  const [commentState, commentAction, commentPending] = useActionState(
    commentWithRefresh,
    initialCommentState
  );
  const [deleteState, deleteAction, deletePending] = useActionState(deleteCurrentTask, initialDeleteState);

  const proj = projects.find((p) => p.id === task.project);
  const pCfg = PRIORITY_CFG[priority];
  const sCfg = STATUS_CFG[status] ?? STATUS_CFG.todo;
  const baseComments = detail?.comments ?? [];
  const activity = detail?.activity ?? [];
  const displayedComments =
    commentState.comment && !baseComments.some((item) => item.id === commentState.comment?.id)
      ? [...baseComments, commentState.comment]
      : baseComments;

  function resolveUser(id: string): UserBasic {
    return users.find((u) => u.id === id) ?? { id, name: id, avatarUrl: null };
  }

  function handleStatusChange(nextStatus: TaskStatus) {
    const previousStatus = status;
    setStatus(nextStatus);
    setFieldError('');

    startFieldTransition(async () => {
      const result = await updateTaskStatusAction(task.id, nextStatus);
      if (result.error) {
        setStatus(previousStatus);
        setFieldError(result.error);
        return;
      }
      bumpDetail();
      router.refresh();
    });
  }

  function handlePriorityChange(nextPriority: TaskPriority) {
    const previousPriority = priority;
    setPriority(nextPriority);
    setFieldError('');

    startFieldTransition(async () => {
      const result = await updateTaskPriorityAction(task.id, nextPriority);
      if (result.error) {
        setPriority(previousPriority);
        setFieldError(result.error);
        return;
      }
      bumpDetail();
      router.refresh();
    });
  }

  function handleDueDateChange(nextDueDate: string) {
    const previousDueDate = dueDateValue;
    setDueDateValue(nextDueDate);
    setFieldError('');

    startFieldTransition(async () => {
      const result = await updateTaskDueDateAction(task.id, nextDueDate);
      if (result.error) {
        setDueDateValue(previousDueDate);
        setFieldError(result.error);
        return;
      }
      bumpDetail();
      router.refresh();
    });
  }

  function toggleSubtask(subtaskId: string, done: boolean) {
    setSubtasks((current) =>
      current.map((subtask) => (subtask.id === subtaskId ? { ...subtask, done: !done } : subtask))
    );

    startFieldTransition(async () => {
      const result = await updateTaskStatusAction(subtaskId, done ? 'todo' : 'done');
      if (!result.error) {
        bumpDetail();
        router.refresh();
      }
    });
  }

  return (
    <div className={styles.overlay}>
      <div className={styles.backdrop} onClick={onClose} />
      <div className={styles.panel}>
        <div className={styles.header}>
          <div className={styles.headerTitle}>{task.title}</div>
          <div className={styles.headerActions}>
            <button
              type="button"
              className={styles.deleteBtn}
              onClick={() => setShowDeleteConfirm(true)}
              aria-label="Delete task"
            >
              <Icon name="trash" size={15} />
              <span>Delete</span>
            </button>
            <button type="button" className={styles.closeBtn} onClick={onClose} aria-label="Close">
              <Icon name="x" size={18} />
            </button>
          </div>
        </div>

        <div className={styles.body}>
          <div className={styles.fields}>
            {fieldError && <p className={styles.fieldError}>{fieldError}</p>}
            <FieldRow label="Status">
              <select
                className={styles.selectPill}
                value={status}
                onChange={(event) => handleStatusChange(event.target.value as TaskStatus)}
                disabled={isFieldPending}
                style={{ background: sCfg.bg, color: sCfg.color }}
              >
                <option value="todo">To Do</option>
                <option value="in_progress">In Progress</option>
                <option value="done">Done</option>
                <option value="archived">Archived</option>
              </select>
            </FieldRow>
            <FieldRow label="Priority">
              <select
                className={styles.selectPill}
                value={priority}
                onChange={(event) => handlePriorityChange(event.target.value as TaskPriority)}
                disabled={isFieldPending}
                style={{ background: pCfg.bg, color: pCfg.color }}
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="urgent">Urgent</option>
              </select>
            </FieldRow>
            <FieldRow label="Due date">
              <div className={styles.dueDateEdit}>
                <Icon name="calendar" size={13} color={task.overdue ? 'var(--danger)' : 'var(--text-muted)'} />
                <input
                  className={styles.dateInput}
                  type="date"
                  // lang="en-GB" forces Chrome to render the placeholder/visual text as DD/MM/YYYY
                  // regardless of the browser's locale. The submitted value stays YYYY-MM-DD per spec.
                  lang="en-GB"
                  value={dueDateValue}
                  onChange={(event) => handleDueDateChange(event.target.value)}
                  disabled={isFieldPending}
                />
                {task.overdue && <span className={styles.overdueText}>Overdue</span>}
              </div>
            </FieldRow>
            <FieldRow label="Assignees">
              <div className={styles.assignees}>
                {task.assignees.map((u) => (
                  <div key={u.id} className={styles.assigneePill}>
                    <Avatar name={u.name} avatarUrl={u.avatarUrl} size={24} />
                    <span>{u.name}</span>
                  </div>
                ))}
              </div>
            </FieldRow>
            <FieldRow label="Project">
              <div className={styles.projectRow}>
                {proj && <span className={styles.projectDot} style={{ background: proj.color }} />}
                <span className={styles.projectName}>{proj?.name ?? '-'}</span>
              </div>
            </FieldRow>
          </div>

          <div className={styles.section}>
            <div className={styles.sectionTitle}>Description</div>
            {descriptionState.error && <p className={styles.error}>{descriptionState.error}</p>}
            {descriptionState.success && <p className={styles.success}>{descriptionState.success}</p>}
            <form action={descriptionAction}>
              <input type="hidden" name="taskId" value={task.id} />
              <textarea
                name="description"
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                placeholder="Add a description..."
                className={styles.description}
                maxLength={1000}
              />
              <div className={styles.sectionActions}>
                <Btn type="submit" size="sm" variant="secondary" disabled={descriptionPending}>
                  {descriptionPending ? 'Saving...' : 'Save description'}
                </Btn>
              </div>
            </form>
          </div>

          {subtasks.length > 0 && (
            <div className={styles.section}>
              <div className={styles.sectionTitle}>
                Subtasks{' '}
                <span className={styles.subtaskCount}>
                  {subtasks.filter((s) => s.done).length}/{subtasks.length}
                </span>
              </div>
              {subtasks.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  className={styles.subtaskRow}
                  onClick={() => toggleSubtask(s.id, s.done)}
                  disabled={isFieldPending}
                >
                  <span
                    className={styles.checkbox}
                    style={{
                      border: `1.5px solid ${s.done ? 'var(--success)' : 'var(--border)'}`,
                      background: s.done ? 'var(--success)' : 'transparent',
                    }}
                  >
                    {s.done && <Icon name="check" size={10} color="#fff" />}
                  </span>
                  <span
                    className={styles.subtaskText}
                    style={{
                      color: s.done ? 'var(--text-muted)' : 'var(--text)',
                      textDecoration: s.done ? 'line-through' : 'none',
                    }}
                  >
                    {s.text}
                  </span>
                </button>
              ))}
            </div>
          )}

          <div className={styles.section}>
            <div className={styles.sectionTitle}>Comments</div>
            {detailLoading && <p className={styles.emptyActivity}>Loading comments...</p>}
            {displayedComments.map((c) => {
              const author = resolveUser(c.user);
              return (
                <CommentItem key={c.id} user={author} text={c.text} time={c.time} />
              );
            })}
            {commentState.error && <p className={styles.error}>{commentState.error}</p>}
            <form action={commentAction} className={styles.commentComposer}>
              <input type="hidden" name="taskId" value={task.id} />
              <div className={styles.composerWrap}>
                <textarea
                  key={commentState.comment?.id ?? task.id}
                  name="body"
                  placeholder="Add a comment... (Enter to send, Shift+Enter for newline)"
                  className={styles.composerInput}
                  maxLength={1000}
                  onKeyDown={(event) => {
                    if (event.key !== 'Enter' || event.shiftKey || event.nativeEvent.isComposing) return;
                    event.preventDefault();
                    if (commentPending) return;
                    if (!event.currentTarget.value.trim()) return;
                    event.currentTarget.form?.requestSubmit();
                  }}
                />
                <button className={styles.sendBtn} disabled={commentPending} aria-label="Send comment">
                  <Icon name="send" size={14} />
                </button>
              </div>
            </form>
          </div>

          <div className={styles.section} style={{ paddingBottom: 24 }}>
            <div className={styles.sectionTitle}>Activity</div>
            {detailLoading && <p className={styles.emptyActivity}>Loading activity...</p>}
            {!detailLoading && activity.length === 0 && (
              <p className={styles.emptyActivity}>No activity yet.</p>
            )}
            {/* Activity log is append-only and never reorders, so the index
                is a stable key here. The `ActivityEntry` type intentionally
                omits `id` to keep the wire payload small. */}
            {activity.map((a, i) => {
              const actor = resolveUser(a.user);
              return (
                <div key={i} className={styles.activityRow}>
                  <Avatar name={actor.name} avatarUrl={actor.avatarUrl} size={20} />
                  <span className={styles.activityText}>
                    <span style={{ fontWeight: 500, color: 'var(--text)' }}>{actor.name}</span>{' '}
                    {a.action}
                  </span>
                  <span className={styles.activityTime}>{a.time}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {showDeleteConfirm && (
        <div
          className={styles.confirmLayer}
          role="dialog"
          aria-modal="true"
          aria-label="Confirm delete task"
          onClick={() => setShowDeleteConfirm(false)}
        >
          <div className={styles.confirmDialog} onClick={(event) => event.stopPropagation()}>
            <div className={styles.confirmIcon}>
              <Icon name="trash" size={18} />
            </div>
            <h3 className={styles.confirmTitle}>Delete task?</h3>
            <p className={styles.confirmText}>
              This permanently deletes <strong>{task.title}</strong> plus its comments, activity, labels, and assignees.
            </p>
            {deleteState.error && <p className={styles.error}>{deleteState.error}</p>}
            <form action={deleteAction} className={styles.confirmActions}>
              <input type="hidden" name="taskIds" value={task.id} />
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
                {deletePending ? 'Deleting...' : 'Delete task'}
              </Btn>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function FieldRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className={styles.fieldRow}>
      <span className={styles.fieldLabel}>{label}</span>
      <div className={styles.fieldValue}>{children}</div>
    </div>
  );
}

function CommentItem({ user, text, time }: { user: UserBasic; text: string; time: string }) {
  return (
    <div className={styles.comment}>
      <Avatar name={user.name} avatarUrl={user.avatarUrl} size={26} />
      <div>
        <div className={styles.commentMeta}>
          <span style={{ fontWeight: 500, color: 'var(--text)' }}>{user.name}</span>
          <span className={styles.commentTime}>{time}</span>
        </div>
        <div className={styles.commentBubble}>{text}</div>
      </div>
    </div>
  );
}
