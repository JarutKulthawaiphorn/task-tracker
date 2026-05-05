'use server';

import { AuthError } from 'next-auth';
import { CredentialsSignin } from 'next-auth';
import { signIn } from '@/lib/auth';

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

  try {
    await signIn('credentials', {
      email,
      password,
      redirectTo: '/dashboard',
    });
  } catch (error) {
    if (error instanceof CredentialsSignin && error.code === 'email_not_verified') {
      return { error: 'Email verification is required before signing in.' };
    }

    if (error instanceof AuthError) {
      return { error: 'Invalid email or password.' };
    }

    throw error;
  }

  return { error: '' };
}
