import AppShell from '@/components/app-shell';
import WorkspaceSettingsView from '@/components/workspace-settings/workspace-settings-view';
import { requireAuth, getWorkspaceUsers } from '@/lib/queries';

/* Workspace settings page - fetches the current solo workspace user from DB. */
export default async function WorkspaceSettingsPage() {
  const userId = await requireAuth();
  const users = await getWorkspaceUsers(userId);

  return (
    <AppShell title="Workspace settings">
      <WorkspaceSettingsView users={users} />
    </AppShell>
  );
}
