'use server';

import { AuthError } from 'next-auth';
import { signIn } from '@/lib/auth';
import { RegisterUser } from '@/lib/register-user';

export interface RegisterFormState {
  error: string;
}

// Handles register form data on the server and signs in on success.
export async function RegisterAction(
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

  if (password.length < 8) {
    return { error: 'Password must be at least 8 characters.' };
  }

  const result = await RegisterUser({
    name: `${firstName} ${lastName}`.trim(),
    email,
    password,
  });

  if (!result.ok) {
    return { error: result.error };
  }

  try {
    await signIn('credentials', {
      email,
      password,
      redirectTo: '/dashboard',
    });
  } catch (error) {
    if (error instanceof AuthError) {
      return { error: 'Account created but sign-in failed. Please go to login.' };
    }

    throw error;
  }

  return { error: '' };
}
