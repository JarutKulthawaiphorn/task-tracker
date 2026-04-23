import AppShell from '@/components/app-shell';
import Icon from '@/components/icon';
import Btn from '@/components/btn';
import MyTasksView from '@/components/my-tasks/my-tasks-view';
import { TASKS, PROJECTS } from '@/lib/data';
import styles from './my-tasks.module.css';

/* My Tasks page — resolves task and project data, passes to interactive view */
export default function MyTasksPage() {
  return (
    <AppShell
      title="My Tasks"
      actions={
        <>
          <button className={styles.groupByBtn}>
            <Icon name="gridDots" size={13} />Group by: Status ▾
          </button>
          <Btn icon="plus">New task</Btn>
        </>
      }
    >
      <MyTasksView tasks={TASKS} projects={PROJECTS} />
    </AppShell>
  );
}
