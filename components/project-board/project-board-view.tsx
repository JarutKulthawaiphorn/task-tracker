'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import TaskDetailPanel from '@/components/task-detail-panel';
import BoardToolbar, { type BoardFilterState, type ViewId } from './board-toolbar';
import BoardView, { type BoardColumn } from './board-view';
import ListView from './list-view';
import type { Task, Project, UserBasic } from '@/types';

export type ProjectBoardViewProps = {
  project: Project;
  tasks: Task[];
  users: UserBasic[];
  initialTaskId?: string | null;
};

/* Orchestrates view toggle, task selection, and data slicing for the board */
export default function ProjectBoardView({ project, tasks, users, initialTaskId = null }: ProjectBoardViewProps) {
  const router = useRouter();
  const [view, setView] = useState<ViewId>('board');
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(initialTaskId);
  const [trackedInitialTaskId, setTrackedInitialTaskId] = useState<string | null>(initialTaskId);

  if (initialTaskId !== trackedInitialTaskId) {
    setTrackedInitialTaskId(initialTaskId);
    if (initialTaskId) {
      setSelectedTaskId(initialTaskId);
    }
  }

  // Strip ?taskId= once we've consumed it so refresh/back doesn't reopen the panel.
  useEffect(() => {
    if (!initialTaskId) return;

    router.replace(`/project-board?id=${encodeURIComponent(project.id)}`, { scroll: false });
  }, [initialTaskId, project.id, router]);
  const [filters, setFilters] = useState<BoardFilterState>({
    priority: 'all',
    assigneeId: 'all',
    due: 'all',
  });
  const now = new Date();
  const todayInput = [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, '0'),
    String(now.getDate()).padStart(2, '0'),
  ].join('-');

  const projectTasks = tasks.filter((t) => {
    if (t.project !== project.id) return false;
    if (filters.priority !== 'all' && t.priority !== filters.priority) return false;
    if (filters.assigneeId !== 'all' && !t.assignees.some((user) => user.id === filters.assigneeId)) return false;
    if (filters.due === 'today' && t.dueDateInput !== todayInput) return false;
    if (filters.due === 'upcoming' && (!t.dueDateInput || t.overdue || t.dueDateInput === todayInput)) return false;
    if (filters.due === 'overdue' && !t.overdue) return false;
    if (filters.due === 'none' && t.dueDateInput) return false;
    return true;
  });
  const selectedTask = selectedTaskId ? tasks.find((task) => task.id === selectedTaskId) ?? null : null;

  const columns: BoardColumn[] = [
    { id: 'todo',        label: 'To Do',      color: 'var(--text-muted)', tasks: projectTasks.filter((t) => t.status === 'todo') },
    { id: 'in_progress', label: 'In Progress', color: 'var(--primary)',    tasks: projectTasks.filter((t) => t.status === 'in_progress') },
    { id: 'done',        label: 'Done',        color: 'var(--success)',    tasks: projectTasks.filter((t) => t.status === 'done') },
  ];

  return (
    <>
      <BoardToolbar
        projectName={project.name}
        view={view}
        filters={filters}
        users={users}
        onViewChange={setView}
        onFilterChange={(key, value) => setFilters((current) => ({ ...current, [key]: value }))}
        onClearFilters={() => setFilters({ priority: 'all', assigneeId: 'all', due: 'all' })}
      />

      {view === 'board' && (
        <BoardView project={project} columns={columns} onOpenTask={(task) => setSelectedTaskId(task.id)} />
      )}
      {view === 'list' && (
        <ListView tasks={projectTasks} onOpenTask={(task) => setSelectedTaskId(task.id)} />
      )}

      {selectedTask && (
        <TaskDetailPanel
          key={selectedTask.id}
          task={selectedTask}
          onClose={() => setSelectedTaskId(null)}
          projects={[project]}
          users={users}
        />
      )}
    </>
  );
}
