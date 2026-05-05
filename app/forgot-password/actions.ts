'use server';

import { sendPasswordResetEmail } from '@/lib/email/password-reset';
import { isConsoleEmailMode } from '@/lib/email/send-email';

export interface ForgotPasswordFormState {
  error: string;
  success: string;
}

// Worded as a conditional so it stays honest when the email has no account on file.
// We don't want to leak existence, but we also don't want to assert "we sent" when we may not have.
const GENERIC_SUCCESS =
  "If an account exists with this email, we've sent a password reset link.";
const GENERIC_CONSOLE_SUCCESS =
  'If an account exists with this email, a reset link was written to the dev server console.';
const MIN_RESPONSE_MS = 500;

export async function requestPasswordResetAction(
  _previousState: ForgotPasswordFormState,
  formData: FormData,
): Promise<ForgotPasswordFormState> {
  const start = Date.now();

  try {
    const email = String(formData.get('email') ?? '').trim();

    if (!email) {
      return { error: 'Email is required.', success: '' };
    }

    if (!isValidEmailShape(email)) {
      return { error: 'Enter a valid email address.', success: '' };
    }

    const result = await sendPasswordResetEmail(email);
    if (!result.ok) {
      console.error(`[forgot-password] reset email failed: ${result.error}`);
    }

    return { error: '', success: isConsoleEmailMode() ? GENERIC_CONSOLE_SUCCESS : GENERIC_SUCCESS };
  } catch (error) {
    console.error(
      `[forgot-password] unexpected request failure: ${error instanceof Error ? error.message : 'unknown error'}`,
    );
    return { error: 'Something went wrong. Please try again.', success: '' };
  } finally {
    const elapsed = Date.now() - start;
    if (elapsed < MIN_RESPONSE_MS) {
      await new Promise((resolve) => setTimeout(resolve, MIN_RESPONSE_MS - elapsed));
    }
  }
}

function isValidEmailShape(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}
