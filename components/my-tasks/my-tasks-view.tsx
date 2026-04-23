'use client';

import { useState } from 'react';
import TaskDetailPanel from '@/components/task-detail-panel';
import TaskTabs, { type TabId } from './task-tabs';
import TaskFilters from './task-filters';
import TaskTable from './task-table';
import type { Task, Project } from '@/types';

export type MyTasksViewProps = {
  tasks: Task[];
  projects: Project[];
};

/* Orchestrates tab state, filtering, and task selection for the My Tasks page */
export default function MyTasksView({ tasks, projects }: MyTasksViewProps) {
  const [activeTab, setActiveTab] = useState<TabId>('all');
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [newTaskText, setNewTaskText] = useState('');

  const overdueCount = tasks.filter((t) => t.overdue).length;

  /* Filter tasks based on active tab */
  const filtered = tasks.filter((t) => {
    if (activeTab === 'overdue')  return t.overdue && t.status !== 'done';
    if (activeTab === 'today')    return t.dueDate === 'Apr 21';
    if (activeTab === 'upcoming') return !t.overdue && t.status !== 'done' && t.dueDate !== 'Apr 21';
    return true;
  });

  const open = filtered.filter((t) => t.status !== 'done');
  const done = filtered.filter((t) => t.status === 'done');

  return (
    <>
      <TaskTabs
        activeTab={activeTab}
        overdueCount={overdueCount}
        onTabChange={setActiveTab}
      />
      <TaskFilters />
      <TaskTable
        open={open}
        done={done}
        projects={projects}
        onOpenTask={setSelectedTask}
        newTaskText={newTaskText}
        onNewTaskTextChange={setNewTaskText}
      />
      {selectedTask && (
        <TaskDetailPanel task={selectedTask} onClose={() => setSelectedTask(null)} />
      )}
    </>
  );
}
