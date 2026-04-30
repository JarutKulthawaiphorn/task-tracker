'use client';

import { useActionState } from 'react';
import Link from 'next/link';
import Btn from '@/components/btn';
import InputField from '@/components/input-field';
import { PASSWORD_MIN_LENGTH } from '@/lib/validate-password';
import { resetPasswordAction } from './actions';
import type { ResetPasswordFormState } from './actions';
import styles from './reset-password.module.css';

const initialState: ResetPasswordFormState = { error: '', success: '' };

interface ResetPasswordFormProps {
  token: string;
}

export default function ResetPasswordForm({ token }: ResetPasswordFormProps) {
  const [state, formAction, pending] = useActionState(resetPasswordAction, initialState);
  const isDone = Boolean(state.success);

  if (isDone) {
    return (
      <div className={styles.success}>
        <p className={styles.successText}>{state.success}</p>
        <Link href="/login" className={styles.secondaryLink}>Sign in</Link>
      </div>
    );
  }

  return (
    <form action={formAction}>
      <input type="hidden" name="token" value={token} />

      {state.error && <p className={styles.error}>{state.error}</p>}

      <div className={styles.field}>
        <label className={styles.label} htmlFor="reset-new-password">New password</label>
        <InputField
          id="reset-new-password"
          name="newPassword"
          type="password"
          placeholder={`Min. ${PASSWORD_MIN_LENGTH} characters`}
          autoComplete="new-password"
          minLength={PASSWORD_MIN_LENGTH}
          required
          showPeek
        />
        <p className={styles.hint}>Use at least {PASSWORD_MIN_LENGTH} characters.</p>
      </div>

      <div className={styles.field}>
        <label className={styles.label} htmlFor="reset-confirm-password">Confirm new password</label>
        <InputField
          id="reset-confirm-password"
          name="confirmPassword"
          type="password"
          placeholder="Repeat new password"
          autoComplete="new-password"
          minLength={PASSWORD_MIN_LENGTH}
          required
          showPeek
        />
      </div>

      <Btn type="submit" disabled={pending} className={styles.submitBtn}>
        {pending ? 'Saving...' : 'Reset password'}
      </Btn>
    </form>
  );
}
