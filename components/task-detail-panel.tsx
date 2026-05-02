'use client';

import { useActionState, useEffect, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import type { Task, Project, TaskPriority, TaskStatus, UserBasic } from '@/types';
import {
  addTaskCommentAction,
  updateTaskDescriptionAction,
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

export default function TaskDetailPanel({ task, onClose, projects = [], users = [] }: TaskDetailPanelProps) {
  const router = useRouter();
  const [description, setDescription] = useState(task.description);
  const [subtasks, setSubtasks] = useState(task.subtasks ?? []);
  const [isFieldPending, startFieldTransition] = useTransition();
  const [descriptionState, descriptionAction, descriptionPending] = useActionState(
    updateTaskDescriptionAction,
    initialDescriptionState
  );
  const [commentState, commentAction, commentPending] = useActionState(
    addTaskCommentAction,
    initialCommentState
  );

  const proj = projects.find((p) => p.id === task.project);
  const pCfg = PRIORITY_CFG[task.priority];
  const sCfg = STATUS_CFG[task.status] ?? STATUS_CFG.todo;
  const displayedComments =
    commentState.comment && !task.comments.some((item) => item.id === commentState.comment?.id)
      ? [...task.comments, commentState.comment]
      : task.comments;

  useEffect(() => {
    if (!descriptionState.success) return;
    router.refresh();
  }, [descriptionState.success, router]);

  useEffect(() => {
    if (!commentState.comment) return;
    router.refresh();
  }, [commentState.comment, router]);

  function resolveUser(id: string): UserBasic {
    return users.find((u) => u.id === id) ?? { id, name: id, avatarUrl: null };
  }

  function handleStatusChange(status: TaskStatus) {
    startFieldTransition(async () => {
      const result = await updateTaskStatusAction(task.id, status);
      if (!result.error) router.refresh();
    });
  }

  function handlePriorityChange(priority: TaskPriority) {
    startFieldTransition(async () => {
      const result = await updateTaskPriorityAction(task.id, priority);
      if (!result.error) router.refresh();
    });
  }

  function toggleSubtask(subtaskId: string, done: boolean) {
    setSubtasks((current) =>
      current.map((subtask) => (subtask.id === subtaskId ? { ...subtask, done: !done } : subtask))
    );

    startFieldTransition(async () => {
      const result = await updateTaskStatusAction(subtaskId, done ? 'todo' : 'done');
      if (!result.error) router.refresh();
    });
  }

  return (
    <div className={styles.overlay}>
      <div className={styles.backdrop} onClick={onClose} />
      <div className={styles.panel}>
        <div className={styles.header}>
          <div className={styles.headerTitle}>{task.title}</div>
          <button className={styles.closeBtn} onClick={onClose} aria-label="Close">
            <Icon name="x" size={18} />
          </button>
        </div>

        <div className={styles.body}>
          <div className={styles.fields}>
            <FieldRow label="Status">
              <select
                className={styles.selectPill}
                value={task.status}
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
                value={task.priority}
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
              <span className={styles.dueDate} style={{ color: task.overdue ? 'var(--danger)' : 'var(--text)' }}>
                <Icon name="calendar" size={13} color={task.overdue ? 'var(--danger)' : 'var(--text-muted)'} />
                {task.dueDate}{task.overdue ? ' - Overdue' : ''}
              </span>
            </FieldRow>
            <FieldRow label="Assignees">
              <div className={styles.assignees}>
                {task.assignees.map((u, i) => (
                  <Avatar key={i} name={u.name} avatarUrl={u.avatarUrl} size={24} />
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
              {subtasks.map((s, i) => (
                <button
                  key={i}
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
            {displayedComments.map((c, i) => {
              const author = resolveUser(c.user);
              return (
                <CommentItem key={i} user={author} text={c.text} time={c.time} />
              );
            })}
            {commentState.error && <p className={styles.error}>{commentState.error}</p>}
            <form action={commentAction} className={styles.commentComposer}>
              <input type="hidden" name="taskId" value={task.id} />
              <div className={styles.composerWrap}>
                <textarea
                  key={commentState.comment?.id ?? task.id}
                  name="body"
                  placeholder="Add a comment..."
                  className={styles.composerInput}
                  maxLength={1000}
                />
                <button className={styles.sendBtn} disabled={commentPending} aria-label="Send comment">
                  <Icon name="send" size={14} />
                </button>
              </div>
            </form>
          </div>

          <div className={styles.section} style={{ paddingBottom: 24 }}>
            <div className={styles.sectionTitle}>Activity</div>
            {task.activity.length === 0 && (
              <p className={styles.emptyActivity}>No activity yet.</p>
            )}
            {task.activity.map((a, i) => {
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
