import AppShell from '@/components/app-shell';
import ProfileSettingsView from './profile-settings-view';
import { requireAuth, getSidebarData } from '@/lib/queries';
import prisma from '@/lib/prisma';

interface ProfileSettingsPageProps {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

/* Profile settings page — fetches current user, passes to client view */
export default async function ProfileSettingsPage({ searchParams }: ProfileSettingsPageProps) {
  const userId = await requireAuth();
  const params = await searchParams;
  const showPasswordSetBanner = params.passwordSet === '1';

  const [shellData, user] = await Promise.all([
    getSidebarData(userId),
    prisma.user.findUnique({
      where: { id: userId },
      select: { name: true, email: true, avatarUrl: true, passwordHash: true, emailTaskDueSoon: true },
    }),
  ]);

  const hasPassword = Boolean(user?.passwordHash);

  return (
    <AppShell title="Profile settings" shellData={shellData}>
      <ProfileSettingsView
        user={user ? { name: user.name, email: user.email, avatarUrl: user.avatarUrl } : { name: 'User', email: '', avatarUrl: null }}
        hasPassword={hasPassword}
        emailTaskDueSoon={user?.emailTaskDueSoon ?? true}
        showPasswordSetBanner={showPasswordSetBanner}
      />
    </AppShell>
  );
}
