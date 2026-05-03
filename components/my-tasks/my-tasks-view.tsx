'use client';

import { useCallback, useState } from 'react';
import TaskDetailPanel from '@/components/task-detail-panel';
import TaskTabs, { type TabId } from './task-tabs';
import TaskFilters, { type TaskFilterState } from './task-filters';
import TaskTable from './task-table';
import type { Task, Project, UserBasic } from '@/types';

export type MyTasksViewProps = {
  tasks: Task[];
  projects: Project[];
  users: UserBasic[];
};

/* Orchestrates tab state, filtering, and task selection for the My Tasks page */
export default function MyTasksView({ tasks, projects, users }: MyTasksViewProps) {
  const [activeTab, setActiveTab] = useState<TabId>('all');
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [selectedTaskIds, setSelectedTaskIds] = useState<string[]>([]);
  const [filters, setFilters] = useState<TaskFilterState>({
    status: 'all',
    priority: 'all',
    due: 'all',
    projectId: 'all',
    assigneeId: 'all',
  });

  const overdueCount = tasks.filter((t) => t.overdue).length;

  const now = new Date();
  const todayInput = [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, '0'),
    String(now.getDate()).padStart(2, '0'),
  ].join('-');

  const filtered = tasks.filter((t) => {
    if (activeTab === 'overdue')  return t.overdue && t.status !== 'done';
    if (activeTab === 'today')    return t.dueDateInput === todayInput;
    if (activeTab === 'upcoming') return !t.overdue && t.status !== 'done' && t.dueDateInput !== todayInput;
    return true;
  }).filter((t) => {
    if (filters.status !== 'all' && t.status !== filters.status) return false;
    if (filters.priority !== 'all' && t.priority !== filters.priority) return false;
    if (filters.projectId !== 'all' && t.project !== filters.projectId) return false;
    if (filters.assigneeId !== 'all' && !t.assignees.some((user) => user.id === filters.assigneeId)) return false;
    if (filters.due === 'today' && t.dueDateInput !== todayInput) return false;
    if (filters.due === 'upcoming' && (!t.dueDateInput || t.overdue || t.dueDateInput === todayInput)) return false;
    if (filters.due === 'overdue' && !t.overdue) return false;
    if (filters.due === 'none' && t.dueDateInput) return false;
    return true;
  });

  const open = filtered.filter((t) => t.status !== 'done');
  const done = filtered.filter((t) => t.status === 'done');
  const handleClearSelected = useCallback(() => setSelectedTaskIds([]), []);
  const handleSelectionChange = useCallback((taskIds: string[]) => setSelectedTaskIds(taskIds), []);

  return (
    <>
      <TaskTabs
        activeTab={activeTab}
        overdueCount={overdueCount}
        onTabChange={setActiveTab}
      />
      <TaskFilters
        filters={filters}
        projects={projects}
        users={users}
        onFilterChange={(key, value) => setFilters((current) => ({ ...current, [key]: value }))}
        onClearFilters={() => setFilters({
          status: 'all',
          priority: 'all',
          due: 'all',
          projectId: 'all',
          assigneeId: 'all',
        })}
      />
      <TaskTable
        open={open}
        done={done}
        projects={projects}
        selectedTaskIds={selectedTaskIds}
        onSelectionChange={handleSelectionChange}
        onToggleSelected={(taskId) => {
          setSelectedTaskIds((current) =>
            current.includes(taskId)
              ? current.filter((id) => id !== taskId)
              : [...current, taskId]
          );
        }}
        onClearSelected={handleClearSelected}
        onOpenTask={setSelectedTask}
      />
      {selectedTask && (
        <TaskDetailPanel
          key={selectedTask.id}
          task={selectedTask}
          onClose={() => setSelectedTask(null)}
          projects={projects}
          users={users}
        />
      )}
    </>
  );
}
