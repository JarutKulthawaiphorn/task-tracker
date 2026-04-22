'use client';

import { useState } from 'react';
import type { Task } from '@/types';
import { PROJECTS, USERS } from '@/lib/data';
import { PRIORITY_CFG } from './priority-badge';
import { STATUS_CFG } from './status-badge';
import Avatar from './avatar';
import Icon from './icon';
import Btn from './btn';
import styles from './task-detail-panel.module.css';

interface TaskDetailPanelProps {
  task: Task;
  onClose: () => void;
}

/* Slide-out right-side panel showing full task details, subtasks, comments, and activity */
export default function TaskDetailPanel({ task, onClose }: TaskDetailPanelProps) {
  const [comment, setComment] = useState('');
  const [subtasks, setSubtasks] = useState(task.subtasks ?? []);

  const proj = PROJECTS.find((p) => p.id === task.project);
  const pCfg = PRIORITY_CFG[task.priority];
  const sCfg = STATUS_CFG[task.status] ?? STATUS_CFG.todo;

  /* Toggle a single subtask's done state */
  const toggleSubtask = (index: number) => {
    setSubtasks((prev) =>
      prev.map((x, j) => (j === index ? { ...x, done: !x.done } : x))
    );
  };

  return (
    <div className={styles.overlay}>
      <div className={styles.backdrop} onClick={onClose} />
      <div className={styles.panel}>
        {/* Header */}
        <div className={styles.header}>
          <div className={styles.headerTitle}>{task.title}</div>
          <Btn variant="ghost" size="sm" icon="external">Open</Btn>
          <button className={styles.closeBtn} onClick={onClose}>
            <Icon name="x" size={18} />
          </button>
        </div>

        <div className={styles.body}>
          {/* Fields block */}
          <div className={styles.fields}>
            <FieldRow label="Status">
              <span className={styles.pill} style={{ background: sCfg.bg, color: sCfg.color }}>
                {sCfg.label} ▾
              </span>
            </FieldRow>
            <FieldRow label="Priority">
              <span className={styles.pill} style={{ background: pCfg.bg, color: pCfg.color }}>
                {pCfg.label} ▾
              </span>
            </FieldRow>
            <FieldRow label="Due date">
              <span className={styles.dueDate} style={{ color: task.overdue ? 'var(--danger)' : 'var(--text)' }}>
                <Icon name="calendar" size={13} color={task.overdue ? 'var(--danger)' : 'var(--text-muted)'} />
                {task.dueDate}{task.overdue ? ' — Overdue' : ''}
              </span>
            </FieldRow>
            <FieldRow label="Assignees">
              <div className={styles.assignees}>
                {task.assignees.map((uid) => (
                  <Avatar key={uid} userId={uid} size={24} />
                ))}
                <button className={styles.addAssignee}>
                  <Icon name="plus" size={12} />
                </button>
              </div>
            </FieldRow>
            <FieldRow label="Project">
              <div className={styles.projectRow}>
                {proj && <span className={styles.projectDot} style={{ background: proj.color }} />}
                <span className={styles.projectName}>{proj?.name ?? '—'}</span>
              </div>
            </FieldRow>
          </div>

          {/* Description */}
          <div className={styles.section}>
            <div className={styles.sectionTitle}>Description</div>
            <textarea
              defaultValue={task.description}
              placeholder="Add a description…"
              className={styles.description}
            />
          </div>

          {/* Subtasks */}
          {subtasks.length > 0 && (
            <div className={styles.section}>
              <div className={styles.sectionTitle}>
                Subtasks{' '}
                <span className={styles.subtaskCount}>
                  {subtasks.filter((s) => s.done).length}/{subtasks.length}
                </span>
              </div>
              {subtasks.map((s, i) => (
                <div key={i} className={styles.subtaskRow} onClick={() => toggleSubtask(i)}>
                  <div
                    className={styles.checkbox}
                    style={{
                      border: `1.5px solid ${s.done ? 'var(--success)' : 'var(--border)'}`,
                      background: s.done ? 'var(--success)' : 'transparent',
                    }}
                  >
                    {s.done && <Icon name="check" size={10} color="#fff" />}
                  </div>
                  <span
                    className={styles.subtaskText}
                    style={{
                      color: s.done ? 'var(--text-muted)' : 'var(--text)',
                      textDecoration: s.done ? 'line-through' : 'none',
                    }}
                  >
                    {s.text}
                  </span>
                </div>
              ))}
            </div>
          )}

          {/* Comments */}
          <div className={styles.section}>
            <div className={styles.sectionTitle}>Comments</div>
            {task.comments.map((c, i) => (
              <CommentItem key={i} userId={c.user} text={c.text} time={c.time} />
            ))}
            <div className={styles.commentComposer}>
              <Avatar userId="u1" size={26} />
              <div className={styles.composerWrap}>
                <textarea
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Add a comment… (@mention to notify)"
                  className={styles.composerInput}
                />
                <button className={styles.sendBtn}>
                  <Icon name="send" size={14} />
                </button>
              </div>
            </div>
          </div>

          {/* Activity log */}
          <div className={styles.section} style={{ paddingBottom: 24 }}>
            <div className={styles.sectionTitle}>Activity</div>
            {task.activity.length === 0 && (
              <p className={styles.emptyActivity}>No activity yet.</p>
            )}
            {task.activity.map((a, i) => (
              <div key={i} className={styles.activityRow}>
                <Avatar userId={a.user} size={20} />
                <span className={styles.activityText}>
                  <ActivityUser userId={a.user} /> {a.action}
                </span>
                <span className={styles.activityTime}>{a.time}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/* Label + value row inside the fields block */
function FieldRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className={styles.fieldRow}>
      <span className={styles.fieldLabel}>{label}</span>
      <div className={styles.fieldValue}>{children}</div>
    </div>
  );
}

/* Single comment bubble */
function CommentItem({ userId, text, time }: { userId: string; text: string; time: string }) {
  return (
    <div className={styles.comment}>
      <Avatar userId={userId} size={26} />
      <div>
        <div className={styles.commentMeta}>
          <ActivityUser userId={userId} />
          <span className={styles.commentTime}>{time}</span>
        </div>
        <div className={styles.commentBubble}>{text}</div>
      </div>
    </div>
  );
}

/* Resolves a user name from id for activity/comment display */
function ActivityUser({ userId }: { userId: string }) {
  const user = USERS.find((u) => u.id === userId);
  return <span style={{ fontWeight: 500, color: 'var(--text)' }}>{user?.name ?? 'Unknown'}</span>;
}
