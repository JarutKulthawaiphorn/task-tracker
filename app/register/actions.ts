'use server';

import { redirect } from 'next/navigation';
import { sendVerificationEmail } from '@/lib/email/verification';
import { registerUser } from '@/lib/register-user';
import { validatePassword } from '@/lib/validate-password';
import { checkRateLimit, formatRetryAfter, getClientIp } from '@/lib/rate-limit';
import { logger } from '@/lib/logger';

export interface RegisterFormState {
  error: string;
}

// Handles register form data on the server and sends the verification email.
export async function registerAction(
  _previousState: RegisterFormState,
  formData: FormData
): Promise<RegisterFormState> {
  const firstName = String(formData.get('firstName') ?? '').trim();
  const lastName = String(formData.get('lastName') ?? '').trim();
  const email = String(formData.get('email') ?? '').trim();
  const password = String(formData.get('password') ?? '');

  if (!firstName || !email || !password) {
    return { error: 'First name, email and password are required.' };
  }

  // Rate-limit by IP to prevent signup abuse / spam-account farms.
  // 5 per hour is fine for genuine users (failed validation, retries) but
  // makes mass automated signups impractical.
  const ip = await getClientIp();
  const limit = await checkRateLimit('register', `ip:${ip}`);
  if (!limit.ok) {
    return { error: `Too many signup attempts. Try again in ${formatRetryAfter(limit.retryAfterSeconds)}.` };
  }

  const passwordCheck = validatePassword(password);
  if (!passwordCheck.ok) {
    return { error: passwordCheck.error };
  }

  const result = await registerUser({
    name: `${firstName} ${lastName}`.trim(),
    email,
    password,
  });

  if (!result.ok) {
    return { error: result.error };
  }

  const emailResult = await sendVerificationEmail(result.user.id, result.user.email, result.user.name);
  if (!emailResult.ok) {
    logger.error(`[register] verification email failed: ${emailResult.error}`);
    return { error: 'Account created, but we could not send the verification email. Please use resend.' };
  }

  redirect('/verify-email');
}
