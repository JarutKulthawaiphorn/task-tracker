import AppShell from '@/components/app-shell';
import WorkspaceSettingsView from '@/components/workspace-settings/workspace-settings-view';
import { requireAuth, getWorkspaceUsers, getSidebarData } from '@/lib/queries';

/* Workspace settings page - fetches the current solo workspace user from DB. */
export default async function WorkspaceSettingsPage() {
  const userId = await requireAuth();
  const [shellData, users] = await Promise.all([
    getSidebarData(userId),
    getWorkspaceUsers(userId),
  ]);

  return (
    <AppShell title="Workspace settings" shellData={shellData}>
      <WorkspaceSettingsView users={users} />
    </AppShell>
  );
}
