import AppShell from '@/components/app-shell';
import WorkspaceSettingsView from '@/components/workspace-settings/workspace-settings-view';
import { USERS } from '@/lib/data';

/* Workspace settings page — resolves user data, passes to settings view */
export default function WorkspaceSettingsPage() {
  return (
    <AppShell title="Workspace settings">
      <WorkspaceSettingsView users={USERS} />
    </AppShell>
  );
}
