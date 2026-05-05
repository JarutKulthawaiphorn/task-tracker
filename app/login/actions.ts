'use server';

import { AuthError } from 'next-auth';
import { CredentialsSignin } from 'next-auth';
import { redirect } from 'next/navigation';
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

  let redirectToResendVerification = false;

  try {
    await signIn('credentials', {
      email,
      password,
      redirectTo: '/dashboard',
    });
  } catch (error) {
    if (error instanceof CredentialsSignin && error.code === 'email_not_verified') {
      redirectToResendVerification = true;
    } else if (error instanceof AuthError) {
      return { error: 'Invalid email or password.' };
    } else {
      throw error;
    }
  }

  if (redirectToResendVerification) {
    redirect(`/verify-email/resend?email=${encodeURIComponent(email)}`);
  }

  return { error: '' };
}
