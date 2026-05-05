'use server';

import prisma from '@/lib/prisma';
import { isEmailVerificationRequired } from '@/lib/auth-policy';
import { sendVerificationEmail } from '@/lib/email/verification';

export interface ResendVerificationFormState {
  error: string;
  success: string;
}

const GENERIC_SUCCESS = 'If that account needs verification, we sent a new link.';
const MIN_RESPONSE_MS = 500;

export async function resendVerificationAction(
  _previousState: ResendVerificationFormState,
  formData: FormData,
): Promise<ResendVerificationFormState> {
  const start = Date.now();

  try {
    if (!isEmailVerificationRequired()) {
      return { error: '', success: 'Email verification is not required for this app. Please sign in.' };
    }

    const email = String(formData.get('email') ?? '').trim();

    if (!email) {
      return { error: 'Email is required.', success: '' };
    }

    if (!isValidEmailShape(email)) {
      return { error: 'Enter a valid email address.', success: '' };
    }

    const user = await prisma.user.findUnique({
      where: { email },
      select: { id: true, email: true, name: true, emailVerified: true, passwordHash: true },
    });

    if (user && !user.emailVerified && user.passwordHash) {
      const result = await sendVerificationEmail(user.id, user.email, user.name);
      if (!result.ok) {
        console.error(`[verify-email] resend failed: ${result.error}`);
      }
    }

    return { error: '', success: GENERIC_SUCCESS };
  } catch (error) {
    console.error(
      `[verify-email] unexpected resend failure: ${error instanceof Error ? error.message : 'unknown error'}`,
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
