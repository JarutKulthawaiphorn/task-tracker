'use server';

import { consumePasswordResetToken } from '@/lib/email/password-reset';
import { logger } from '@/lib/logger';

export interface ResetPasswordFormState {
  error: string;
  success: string;
}

export async function resetPasswordAction(
  _previousState: ResetPasswordFormState,
  formData: FormData,
): Promise<ResetPasswordFormState> {
  try {
    const token = String(formData.get('token') ?? '');
    const newPassword = String(formData.get('newPassword') ?? '');
    const confirmPassword = String(formData.get('confirmPassword') ?? '');

    if (!token) {
      return { error: 'This reset link is missing a token.', success: '' };
    }

    if (!newPassword || !confirmPassword) {
      return { error: 'New password and confirmation are required.', success: '' };
    }

    if (newPassword !== confirmPassword) {
      return { error: 'New password and confirmation do not match.', success: '' };
    }

    const result = await consumePasswordResetToken(token, newPassword);
    if (!result.ok) {
      return { error: result.error, success: '' };
    }

    return { error: '', success: 'Your password has been reset. You can now sign in.' };
  } catch (error) {
    logger.error(
      `[reset-password] unexpected reset failure: ${error instanceof Error ? error.message : 'unknown error'}`,
    );
    return { error: 'Something went wrong. Please try again.', success: '' };
  }
}
