'use server';

import { sendPasswordResetEmail } from '@/lib/email/password-reset';
import { checkRateLimit } from '@/lib/rate-limit';
import { logger } from '@/lib/logger';

export interface ForgotPasswordFormState {
  error: string;
  success: string;
}

const GENERIC_SUCCESS =
  'We sent a password reset link.';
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

    // Rate-limit per email so attackers can't spam someone's inbox with
    // reset links by rotating IPs. 3 per hour per email. Returns the
    // generic success on limit hit to keep enumeration protection.
    const emailKey = email.toLowerCase();
    const limit = await checkRateLimit('forgotPassword', `email:${emailKey}`);
    if (!limit.ok) {
      return { error: '', success: GENERIC_SUCCESS };
    }

    const result = await sendPasswordResetEmail(email);
    if (!result.ok) {
      logger.error(`[forgot-password] reset email failed: ${result.error}`);
    }

    return { error: '', success: GENERIC_SUCCESS };
  } catch (error) {
    logger.error(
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
