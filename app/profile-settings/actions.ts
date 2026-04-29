'use server';

import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { auth } from '@/lib/auth';
import { setPassword, changePassword } from '@/lib/set-password';

export interface PasswordFormState {
  error: string;
  success: string;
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
