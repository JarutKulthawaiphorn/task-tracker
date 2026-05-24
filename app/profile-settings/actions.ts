'use server';

import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { auth, signOut } from '@/lib/auth';
import { deleteUserAccount } from '@/lib/account/delete-account';
import { setPassword, changePassword } from '@/lib/set-password';
import prisma from '@/lib/prisma';
import { logger } from '@/lib/logger';

export interface PasswordFormState {
  error: string;
  success: string;
}

export interface ProfileFormState {
  error: string;
  success: string;
}

export interface NotificationFormState {
  error: string;
  success: string;
}

export interface DeleteAccountFormState {
  error: string;
  success: string;
}

function normalizeAvatarUrl(value: string): string | null {
  const trimmed = value.trim();
  if (!trimmed) return null;

  try {
    const url = new URL(trimmed);
    if (url.protocol !== 'http:' && url.protocol !== 'https:') return '';
    return url.toString();
  } catch {
    return '';
  }
}

export async function updateProfileAction(
  _previousState: ProfileFormState,
  formData: FormData
): Promise<ProfileFormState> {
  const session = await auth();
  if (!session?.user?.id) {
    return { error: 'You must be logged in.', success: '' };
  }

  const name = String(formData.get('name') ?? '').trim();
  const avatarUrl = normalizeAvatarUrl(String(formData.get('avatarUrl') ?? ''));

  if (!name) {
    return { error: 'Name is required.', success: '' };
  }

  if (name.length > 80) {
    return { error: 'Name must be 80 characters or fewer.', success: '' };
  }

  if (avatarUrl === '') {
    return { error: 'Avatar URL must start with http:// or https://.', success: '' };
  }

  try {
    await prisma.user.update({
      where: { id: session.user.id },
      data: { name, avatarUrl },
    });
  } catch (error) {
    logger.error(`[profile] update failed: ${error instanceof Error ? error.message : 'unknown error'}`);
    return { error: 'Could not update your profile.', success: '' };
  }

  revalidatePath('/profile-settings');
  revalidatePath('/dashboard');
  revalidatePath('/my-tasks');
  revalidatePath('/project-board');
  return { error: '', success: 'Profile updated successfully.' };
}

export async function updateNotificationSettingsAction(
  _previousState: NotificationFormState,
  formData: FormData
): Promise<NotificationFormState> {
  const session = await auth();
  if (!session?.user?.id) {
    return { error: 'You must be logged in.', success: '' };
  }

  const emailTaskDueSoon = formData.get('emailTaskDueSoon') === 'on';

  try {
    await prisma.user.update({
      where: { id: session.user.id },
      data: { emailTaskDueSoon },
    });
  } catch (error) {
    logger.error(`[profile] notification update failed: ${error instanceof Error ? error.message : 'unknown error'}`);
    return { error: 'Could not update notification settings.', success: '' };
  }

  revalidatePath('/profile-settings');
  return { error: '', success: 'Notification settings saved.' };
}

export async function deleteAccountAction(
  _previousState: DeleteAccountFormState,
  _formData: FormData
): Promise<DeleteAccountFormState> {
  void _previousState;
  void _formData;

  const session = await auth();
  if (!session?.user?.id) {
    return { error: 'You must be logged in.', success: '' };
  }

  try {
    await deleteUserAccount(session.user.id);
  } catch (error) {
    logger.error(`[profile] account delete failed: ${error instanceof Error ? error.message : 'unknown error'}`);
    return { error: 'Could not delete your account. Please try again.', success: '' };
  }

  // Sign out and redirect immediately. Without this, the JWT cookie still
  // exists in the browser and the user can navigate to authenticated pages
  // until the stale-session check in the `jwt` callback invalidates them.
  // `signOut` throws a redirect, so the return below is unreachable but
  // kept to satisfy the function's return type.
  await signOut({ redirectTo: '/login?accountDeleted=1' });
  return { error: '', success: 'Account deleted.' };
}

export async function setPasswordAction(
  _previousState: PasswordFormState,
  formData: FormData
): Promise<PasswordFormState> {
  const session = await auth();
  if (!session?.user?.id) {
    return { error: 'You must be logged in.', success: '' };
  }

  const newPassword = String(formData.get('newPassword') ?? '');
  const confirmPassword = String(formData.get('confirmPassword') ?? '');

  if (!newPassword || !confirmPassword) {
    return { error: 'New password and confirmation are required.', success: '' };
  }

  const result = await setPassword({
    userId: session.user.id,
    newPassword,
    confirmPassword,
  });

  if (!result.ok) {
    return { error: result.error, success: '' };
  }

  revalidatePath('/profile-settings');
  redirect('/profile-settings?passwordSet=1');
}

export async function changePasswordAction(
  _previousState: PasswordFormState,
  formData: FormData
): Promise<PasswordFormState> {
  const session = await auth();
  if (!session?.user?.id) {
    return { error: 'You must be logged in.', success: '' };
  }

  const currentPassword = String(formData.get('currentPassword') ?? '');
  const newPassword = String(formData.get('newPassword') ?? '');
  const confirmPassword = String(formData.get('confirmPassword') ?? '');

  if (!currentPassword || !newPassword || !confirmPassword) {
    return { error: 'All fields are required.', success: '' };
  }

  const result = await changePassword({
    userId: session.user.id,
    currentPassword,
    newPassword,
    confirmPassword,
  });

  if (!result.ok) {
    return { error: result.error, success: '' };
  }

  revalidatePath('/profile-settings');
  return { error: '', success: 'Password updated successfully.' };
}
