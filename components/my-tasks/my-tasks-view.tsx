'use client';

import { useState } from 'react';
import TaskDetailPanel from '@/components/task-detail-panel';
import TaskTabs, { type TabId } from './task-tabs';
import TaskFilters from './task-filters';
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
  const [newTaskText, setNewTaskText] = useState('');

  const overdueCount = tasks.filter((t) => t.overdue).length;

  // Today's formatted date (e.g. "Apr 27") for the "Today" tab filter
  const todayStr = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

  const filtered = tasks.filter((t) => {
    if (activeTab === 'overdue')  return t.overdue && t.status !== 'done';
    if (activeTab === 'today')    return t.dueDate === todayStr;
    if (activeTab === 'upcoming') return !t.overdue && t.status !== 'done' && t.dueDate !== todayStr;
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
        <TaskDetailPanel
          task={selectedTask}
          onClose={() => setSelectedTask(null)}
          projects={projects}
          users={users}
        />
      )}
    </>
  );
}
