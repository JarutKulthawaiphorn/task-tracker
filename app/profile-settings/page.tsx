import AppShell from '@/components/app-shell';
import ProfileSettingsView from './profile-settings-view';
import { requireAuth } from '@/lib/queries';
import prisma from '@/lib/prisma';

/* Profile settings page — fetches current user, passes to client view */
export default async function ProfileSettingsPage() {
  const userId = await requireAuth();

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { name: true, email: true, avatarUrl: true },
  });

  return (
    <AppShell title="Profile settings">
      <ProfileSettingsView
        user={user ?? { name: 'User', email: '', avatarUrl: null }}
      />
    </AppShell>
  );
}
