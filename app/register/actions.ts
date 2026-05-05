'use server';

import { AuthError } from 'next-auth';
import { redirect } from 'next/navigation';
import { sendVerificationEmail } from '@/lib/email/verification';
import { signIn } from '@/lib/auth';
import { isEmailVerificationRequired } from '@/lib/auth-policy';
import { registerUser } from '@/lib/register-user';
import { validatePassword } from '@/lib/validate-password';

export interface RegisterFormState {
  error: string;
}

// Handles register form data on the server.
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

  if (isEmailVerificationRequired()) {
    const emailResult = await sendVerificationEmail(result.user.id, result.user.email, result.user.name);
    if (!emailResult.ok) {
      console.error(`[register] verification email failed: ${emailResult.error}`);
      return { error: 'Account created, but we could not send the verification email. Please use resend.' };
    }

    redirect('/verify-email');
  }

  try {
    await signIn('credentials', {
      email,
      password,
      redirectTo: '/dashboard',
    });
  } catch (error) {
    if (error instanceof AuthError) {
      return { error: 'Account created, but we could not sign you in. Please sign in manually.' };
    }

    throw error;
  }

  return { error: '' };
}
