'use client';

import { useState } from 'react';
import TaskDetailPanel from '@/components/task-detail-panel';
import BoardToolbar, { type ViewId } from './board-toolbar';
import BoardView, { type BoardColumn } from './board-view';
import ListView from './list-view';
import Icon from '@/components/icon';
import type { Task, Project, UserBasic } from '@/types';
import styles from './project-board-view.module.css';

export type ProjectBoardViewProps = {
  project: Project;
  tasks: Task[];
  users: UserBasic[];
};

/* Orchestrates view toggle, task selection, and data slicing for the board */
export default function ProjectBoardView({ project, tasks, users }: ProjectBoardViewProps) {
  const [view, setView] = useState<ViewId>('board');
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);

  const projectTasks = tasks.filter((t) => t.project === project.id);

  const columns: BoardColumn[] = [
    { id: 'todo',        label: 'To Do',      color: 'var(--text-muted)', tasks: projectTasks.filter((t) => t.status === 'todo') },
    { id: 'in_progress', label: 'In Progress', color: 'var(--primary)',    tasks: projectTasks.filter((t) => t.status === 'in_progress') },
    { id: 'done',        label: 'Done',        color: 'var(--success)',    tasks: projectTasks.filter((t) => t.status === 'done') },
  ];

  return (
    <>
      <BoardToolbar projectName={project.name} view={view} onViewChange={setView} />

      {view === 'board' && (
        <BoardView project={project} columns={columns} onOpenTask={setSelectedTask} />
      )}
      {view === 'list' && (
        <ListView tasks={projectTasks} onOpenTask={setSelectedTask} />
      )}
      {view === 'calendar' && (
        <div className={styles.calPlaceholder}>
          <Icon name="calendar" size={36} color="var(--text-xs)" />
          <p className={styles.calText}>Calendar view coming soon</p>
        </div>
      )}

      {selectedTask && (
        <TaskDetailPanel
          key={selectedTask.id}
          task={selectedTask}
          onClose={() => setSelectedTask(null)}
          projects={[project]}
          users={users}
        />
      )}
    </>
  );
}
