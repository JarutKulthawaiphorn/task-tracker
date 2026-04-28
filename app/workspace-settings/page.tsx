import AppShell from '@/components/app-shell';
import WorkspaceSettingsView from '@/components/workspace-settings/workspace-settings-view';
import { requireAuth, getAllUsers } from '@/lib/queries';

/* Workspace settings page — fetches real users from DB */
export default async function WorkspaceSettingsPage() {
  await requireAuth();
  const users = await getAllUsers();

  return (
    <AppShell title="Workspace settings">
      <WorkspaceSettingsView users={users} />
    </AppShell>
  );
}
