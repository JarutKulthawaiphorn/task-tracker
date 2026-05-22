'use server';

import { AuthError } from 'next-auth';
import { CredentialsSignin } from 'next-auth';
import { signIn } from '@/lib/auth';
import { checkRateLimit, formatRetryAfter, getClientIp } from '@/lib/rate-limit';

export interface LoginFormState {
  error: string;
}

// Handles credentials login form data on the server.
export async function loginAction(
  _previousState: LoginFormState,
  formData: FormData
): Promise<LoginFormState> {
  const email = String(formData.get('email') ?? '').trim();
  const password = String(formData.get('password') ?? '');

  if (!email || !password) {
    return { error: 'Email and password are required.' };
  }

  // Rate-limit by IP to slow credential stuffing. The bucket allows 5
  // attempts per 15 minutes — generous enough for a fumbling user but
  // hostile to brute force.
  const ip = await getClientIp();
  const limit = await checkRateLimit('login', `ip:${ip}`);
  if (!limit.ok) {
    return { error: `Too many attempts. Try again in ${formatRetryAfter(limit.retryAfterSeconds)}.` };
  }

  try {
    await signIn('credentials', {
      email,
      password,
      redirectTo: '/dashboard',
    });
  } catch (error) {
    if (error instanceof CredentialsSignin && error.code === 'email_not_verified') {
      return { error: 'Please verify your email before signing in.' };
    }

    if (error instanceof AuthError) {
      return { error: 'Invalid email or password.' };
    }

    throw error;
  }

  return { error: '' };
}
