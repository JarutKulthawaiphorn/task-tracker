'use server';

import { AuthError } from 'next-auth';
import { signIn } from '@/lib/auth';
import { registerUser } from '@/lib/register-user';
import { validatePassword } from '@/lib/validate-password';

export interface RegisterFormState {
  error: string;
}

// Handles register form data on the server and signs in on success.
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
